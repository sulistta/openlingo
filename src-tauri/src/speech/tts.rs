use super::catalog::{find_model_spec, is_model_dir_populated, normalize_tts_model_id};
use base64::{engine::general_purpose::STANDARD as B64, Engine as _};
use hound::{SampleFormat, WavSpec, WavWriter};
use serde::Serialize;
use sha2::{Digest, Sha256};
use sherpa_onnx::{
    GenerationConfig, OfflineTts, OfflineTtsConfig, OfflineTtsModelConfig,
    OfflineTtsSupertonicModelConfig,
};
use std::collections::HashMap;
use std::fs;
use std::io::{Cursor, Write};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::Instant;

#[derive(Debug, Clone, Serialize)]
pub struct TtsSynthesisResult {
    pub wav_base64: String,
    pub sample_rate: i32,
    pub duration_ms: u64,
    pub synthesis_ms: u64,
    pub rtf: f32,
    pub cached: bool,
    pub model_id: String,
    pub voice_id: i32,
}

#[derive(Debug, Clone, Serialize)]
pub struct AudioCacheStats {
    pub file_count: usize,
    pub total_bytes: u64,
}

pub struct TtsManager {
    models_dir: PathBuf,
    cache_dir: PathBuf,
    engines: Mutex<HashMap<String, Arc<OfflineTts>>>,
    cache_write: Mutex<()>,
}

impl TtsManager {
    pub fn new(models_dir: PathBuf, cache_dir: PathBuf) -> Self {
        let _ = fs::create_dir_all(&cache_dir);
        Self {
            models_dir,
            cache_dir,
            engines: Mutex::new(HashMap::new()),
            cache_write: Mutex::new(()),
        }
    }

    pub fn invalidate_model(&self, model_id: &str) {
        if let Ok(mut map) = self.engines.lock() {
            map.remove(model_id);
        }
    }

    fn find_file(dir: &Path, candidates: &[&str]) -> Option<String> {
        for c in candidates {
            let p = dir.join(c);
            if fs::symlink_metadata(&p).is_ok_and(|metadata| metadata.is_file()) {
                return Some(p.to_string_lossy().into_owned());
            }
        }
        None
    }

    fn load_engine(&self, model_id: &str) -> Result<Arc<OfflineTts>, String> {
        let mut map = self.engines.lock().map_err(|_| "TTS mutex poisoned")?;
        if let Some(engine) = map.get(model_id) {
            return Ok(Arc::clone(engine));
        }

        let spec =
            find_model_spec(model_id).ok_or_else(|| format!("Unknown TTS model id: {model_id}"))?;
        let model_dir = self.models_dir.join(model_id);
        if !is_model_dir_populated(&model_dir) {
            return Err(format!("MODEL_NOT_INSTALLED:{model_id}"));
        }

        let mut model_cfg = OfflineTtsModelConfig {
            num_threads: 4,
            debug: false,
            provider: Some("cpu".into()),
            ..Default::default()
        };

        match spec.family.as_str() {
            "supertonic" => {
                model_cfg.supertonic = OfflineTtsSupertonicModelConfig {
                    duration_predictor: Self::find_file(
                        &model_dir,
                        &["duration_predictor.int8.onnx", "duration_predictor.onnx"],
                    ),
                    text_encoder: Self::find_file(
                        &model_dir,
                        &["text_encoder.int8.onnx", "text_encoder.onnx"],
                    ),
                    vector_estimator: Self::find_file(
                        &model_dir,
                        &["vector_estimator.int8.onnx", "vector_estimator.onnx"],
                    ),
                    vocoder: Self::find_file(&model_dir, &["vocoder.int8.onnx", "vocoder.onnx"]),
                    tts_json: Self::find_file(&model_dir, &["tts.json"]),
                    unicode_indexer: Self::find_file(&model_dir, &["unicode_indexer.bin"]),
                    voice_style: Self::find_file(&model_dir, &["voice.bin"]),
                };
            }
            other => return Err(format!("Unsupported TTS family: {other}")),
        }

        let cfg = OfflineTtsConfig {
            model: model_cfg,
            ..Default::default()
        };

        let engine = OfflineTts::create(&cfg)
            .ok_or_else(|| format!("Failed initializing Sherpa-ONNX TTS engine for {model_id}"))?;
        let arc = Arc::new(engine);

        map.insert(model_id.to_string(), Arc::clone(&arc));
        Ok(arc)
    }

    fn cache_key(
        model_id: &str,
        lang: &str,
        voice_id: i32,
        speed: f32,
        steps: i32,
        text: &str,
    ) -> String {
        let mut hasher = Sha256::new();
        hasher.update(format!("{model_id}|{lang}|{voice_id}|{speed:.2}|{steps}|{text}").as_bytes());
        hex::encode(hasher.finalize())
    }

    fn encode_wav_bytes(samples: &[f32], sample_rate: u32) -> Result<Vec<u8>, String> {
        let mut cursor = Cursor::new(Vec::new());
        let spec = WavSpec {
            channels: 1,
            sample_rate,
            bits_per_sample: 16,
            sample_format: SampleFormat::Int,
        };
        let mut writer = WavWriter::new(&mut cursor, spec).map_err(|e| e.to_string())?;
        for &s in samples {
            let clamped = (s.clamp(-1.0, 1.0) * 32767.0) as i16;
            writer.write_sample(clamped).map_err(|e| e.to_string())?;
        }
        writer.finalize().map_err(|e| e.to_string())?;
        Ok(cursor.into_inner())
    }

    pub fn synthesize(
        &self,
        text: &str,
        lang: &str,
        model_id: &str,
        voice_id: i32,
        speed: f32,
        num_steps: i32,
    ) -> Result<TtsSynthesisResult, String> {
        let clean_text = text.trim();
        if clean_text.is_empty()
            || clean_text.len() > 2048
            || clean_text.contains('\0')
            || !speed.is_finite()
        {
            return Err("Invalid speech text or playback speed".into());
        }
        let code = super::catalog::language_code(lang)?;
        let lang = match code.as_str() {
            "pt" | "es" | "fr" | "ja" | "de" | "it" | "ko" | "zh" | "en" => code.as_str(),
            _ => "en",
        };
        let speed = speed.clamp(0.5, 1.6);
        let num_steps = num_steps.clamp(3, 12);

        // Always resolve to the official catalog TTS model (auto-migrating any legacy model id)
        let normalized_id = normalize_tts_model_id(model_id);
        let active_model = if is_model_dir_populated(&self.models_dir.join(&normalized_id)) {
            normalized_id
        } else {
            return Err(format!("MODEL_NOT_INSTALLED:{normalized_id}"));
        };

        let key = Self::cache_key(&active_model, lang, voice_id, speed, num_steps, clean_text);
        let cache_file = self.cache_dir.join(format!("{key}.wav"));

        if cache_file.exists() {
            if let Ok(bytes) = fs::read(&cache_file) {
                let sr = if bytes.len() >= 28 {
                    u32::from_le_bytes([bytes[24], bytes[25], bytes[26], bytes[27]]).max(8000)
                } else {
                    44100
                };
                let dur_ms =
                    (bytes.len().saturating_sub(44) as f64 / (sr as f64 * 2.0) * 1000.0) as u64;
                return Ok(TtsSynthesisResult {
                    wav_base64: B64.encode(&bytes),
                    sample_rate: sr as i32,
                    duration_ms: dur_ms,
                    synthesis_ms: 1,
                    rtf: 0.0,
                    cached: true,
                    model_id: active_model,
                    voice_id,
                });
            }
        }

        let spec = find_model_spec(&active_model).ok_or("Missing spec")?;
        let engine = self.load_engine(&active_model)?;
        let num_speakers = engine.num_speakers().max(1);
        let safe_sid = voice_id.rem_euclid(num_speakers);

        let mut extra = HashMap::new();
        if spec.family == "supertonic" {
            extra.insert("lang".to_string(), serde_json::json!(lang));
        }

        let gen_cfg = GenerationConfig {
            sid: safe_sid,
            speed,
            num_steps,
            extra: (!extra.is_empty()).then_some(extra),
            ..Default::default()
        };

        let start = Instant::now();
        let generated = engine
            .generate_with_config(clean_text, &gen_cfg, None::<fn(&[f32], f32) -> bool>)
            .ok_or_else(|| "Sherpa-ONNX returned no audio samples".to_string())?;
        let synthesis_ms = start.elapsed().as_millis() as u64;

        let sr = generated.sample_rate().max(16000);
        let samples = generated.samples();
        let duration_secs = samples.len() as f32 / sr as f32;
        let duration_ms = (duration_secs * 1000.0) as u64;
        let rtf = if duration_secs > 0.0 {
            (synthesis_ms as f32 / 1000.0) / duration_secs
        } else {
            0.0
        };

        let wav_bytes = Self::encode_wav_bytes(samples, sr as u32)?;
        self.cache_audio(&cache_file, &wav_bytes);

        Ok(TtsSynthesisResult {
            wav_base64: B64.encode(&wav_bytes),
            sample_rate: sr,
            duration_ms,
            synthesis_ms,
            rtf,
            cached: false,
            model_id: active_model,
            voice_id: safe_sid,
        })
    }

    fn cache_audio(&self, path: &Path, bytes: &[u8]) {
        const MAX_CACHE_BYTES: u64 = 256 * 1024 * 1024;
        let Ok(_guard) = self.cache_write.lock() else {
            return;
        };
        let Ok(entries) = fs::read_dir(&self.cache_dir) else {
            return;
        };
        let mut cached: Vec<_> = entries
            .flatten()
            .filter_map(|entry| {
                let path = entry.path();
                let metadata = fs::symlink_metadata(&path).ok()?;
                (metadata.is_file() && path.extension().is_some_and(|ext| ext == "wav"))
                    .then(|| (metadata.modified().ok(), metadata.len(), path))
            })
            .collect();
        let mut total = cached.iter().map(|(_, size, _)| *size).sum::<u64>();
        if total + bytes.len() as u64 > MAX_CACHE_BYTES {
            cached.sort_by_key(|entry| entry.0);
            for (_, size, path) in cached {
                if fs::remove_file(path).is_ok() {
                    total = total.saturating_sub(size);
                }
                if total + bytes.len() as u64 <= MAX_CACHE_BYTES {
                    break;
                }
            }
        }
        if total + bytes.len() as u64 <= MAX_CACHE_BYTES {
            if let Ok(mut temporary) = tempfile::NamedTempFile::new_in(&self.cache_dir) {
                if temporary.write_all(bytes).is_ok() {
                    let _ = temporary.persist(path);
                }
            }
        }
    }

    pub fn cache_stats(&self) -> AudioCacheStats {
        let mut count = 0usize;
        let mut bytes = 0u64;
        if let Ok(entries) = fs::read_dir(&self.cache_dir) {
            for e in entries.flatten() {
                if e.path().extension().and_then(|s| s.to_str()) == Some("wav") {
                    count += 1;
                    if let Ok(meta) = e.metadata() {
                        bytes += meta.len();
                    }
                }
            }
        }
        AudioCacheStats {
            file_count: count,
            total_bytes: bytes,
        }
    }

    pub fn clear_cache(&self) -> Result<(), String> {
        let _guard = self
            .cache_write
            .lock()
            .map_err(|_| "TTS cache mutex poisoned")?;
        if let Ok(entries) = fs::read_dir(&self.cache_dir) {
            for e in entries.flatten() {
                if e.path().extension().and_then(|s| s.to_str()) == Some("wav") {
                    let _ = fs::remove_file(e.path());
                }
            }
        }
        Ok(())
    }
}
