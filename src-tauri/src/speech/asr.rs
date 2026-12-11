use super::catalog::{find_model_spec, is_model_dir_populated, normalize_asr_model_id};
use serde::Serialize;
use sherpa_onnx::{
    LinearResampler, OfflineRecognizer, OfflineRecognizerConfig, OfflineWhisperModelConfig,
};
use std::collections::VecDeque;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::Instant;

#[derive(Debug, Clone, Serialize)]
pub struct TranscriptionResult {
    pub text: String,
    pub detected_lang: String,
    pub inference_ms: u64,
    pub audio_duration_sec: f32,
    pub model_id: String,
}

type RecognizerCache = VecDeque<((String, String), Arc<OfflineRecognizer>)>;

pub struct AsrManager {
    models_dir: PathBuf,
    recognizers: Mutex<RecognizerCache>,
}

impl AsrManager {
    pub fn new(models_dir: PathBuf) -> Self {
        Self {
            models_dir,
            recognizers: Mutex::new(VecDeque::new()),
        }
    }

    pub fn invalidate_model(&self, model_id: &str) {
        if let Ok(mut map) = self.recognizers.lock() {
            map.retain(|((mid, _), _)| mid != model_id);
        }
    }

    fn find_matching(dir: &Path, contains: &[&str], not_contains: &[&str]) -> Option<String> {
        let mut candidates = Vec::new();
        if let Ok(entries) = fs::read_dir(dir) {
            for e in entries.flatten() {
                if !e.file_type().is_ok_and(|kind| kind.is_file()) {
                    continue;
                }
                if let Some(name) = e.file_name().to_str() {
                    if contains.iter().all(|c| name.contains(c))
                        && !not_contains.iter().any(|nc| name.contains(nc))
                    {
                        candidates.push(e.path().to_string_lossy().into_owned());
                    }
                }
            }
        }
        // Prefer int8 if available
        candidates.sort_by_key(|p| {
            let name = Path::new(p)
                .file_name()
                .unwrap_or_default()
                .to_string_lossy();
            (!name.contains("int8"), name.into_owned())
        });
        candidates.into_iter().next()
    }

    fn load_recognizer(
        &self,
        model_id: &str,
        lang: &str,
    ) -> Result<Arc<OfflineRecognizer>, String> {
        let cache_key = (model_id.to_string(), lang.to_string());
        let mut cache = self.recognizers.lock().map_err(|_| "ASR mutex poisoned")?;
        if let Some(index) = cache.iter().position(|(key, _)| key == &cache_key) {
            if let Some(entry) = cache.remove(index) {
                let recognizer = Arc::clone(&entry.1);
                cache.push_back(entry);
                return Ok(recognizer);
            }
        }

        let spec =
            find_model_spec(model_id).ok_or_else(|| format!("Unknown ASR model id: {model_id}"))?;
        let model_dir = self.models_dir.join(model_id);
        if !is_model_dir_populated(&model_dir) {
            return Err(format!("MODEL_NOT_INSTALLED:{model_id}"));
        }

        let mut config = OfflineRecognizerConfig::default();
        config.model_config.num_threads = 2;
        config.model_config.provider = Some("cpu".into());
        config.model_config.tokens = Self::find_matching(&model_dir, &["tokens.txt"], &[]);

        match spec.family.as_str() {
            "whisper" => {
                let encoder = Self::find_matching(&model_dir, &["encoder", ".onnx"], &[]);
                let decoder = Self::find_matching(&model_dir, &["decoder", ".onnx"], &[]);
                config.model_config.whisper = OfflineWhisperModelConfig {
                    encoder,
                    decoder,
                    language: Some(lang.to_string()),
                    task: Some("transcribe".into()),
                    tail_paddings: 0,
                    enable_token_timestamps: false,
                    enable_segment_timestamps: false,
                };
            }
            other => return Err(format!("Unsupported ASR family: {other}")),
        }

        let rec = OfflineRecognizer::create(&config)
            .ok_or_else(|| format!("Failed creating Sherpa-ONNX ASR recognizer for {model_id}"))?;
        let arc = Arc::new(rec);

        if cache.len() >= 2 {
            cache.pop_front();
        }
        cache.push_back((cache_key, Arc::clone(&arc)));
        Ok(arc)
    }

    fn trim_silence(samples: &[f32], sample_rate: usize) -> Vec<f32> {
        if samples.is_empty() {
            return vec![];
        }
        let threshold = 0.012f32;
        let pad = (sample_rate / 6).min(samples.len());
        let Some(first) = samples.iter().position(|s| s.abs() > threshold) else {
            return Vec::new();
        };
        let last = samples
            .iter()
            .rposition(|s| s.abs() > threshold)
            .unwrap_or(first);
        samples[first.saturating_sub(pad)..(last + pad + 1).min(samples.len())].to_vec()
    }

    pub fn transcribe(
        &self,
        pcm_samples: &[f32],
        sample_rate: u32,
        lang: &str,
        model_id: &str,
    ) -> Result<TranscriptionResult, String> {
        if !(8000..=192_000).contains(&sample_rate)
            || pcm_samples.len() > sample_rate as usize * 60
            || pcm_samples
                .iter()
                .any(|sample| !sample.is_finite() || sample.abs() > 1.0)
        {
            return Err("Invalid sample rate, duration, or PCM data".into());
        }
        if pcm_samples.is_empty() {
            return Err("Empty audio recording".into());
        }
        let lang = super::catalog::language_code(lang)?;

        let normalized_id = normalize_asr_model_id(model_id);
        let active_model = if is_model_dir_populated(&self.models_dir.join(&normalized_id)) {
            normalized_id
        } else {
            super::catalog::get_model_catalog()
                .into_iter()
                .find(|m| m.kind == "asr" && is_model_dir_populated(&self.models_dir.join(&m.id)))
                .map(|m| m.id)
                .ok_or_else(|| format!("MODEL_NOT_INSTALLED:{normalized_id}"))?
        };

        let samples_16k = if sample_rate != 16000 {
            let resampler = LinearResampler::create(sample_rate as i32, 16000)
                .ok_or_else(|| "Failed creating LinearResampler".to_string())?;
            resampler.resample(pcm_samples, true)
        } else {
            pcm_samples.to_vec()
        };

        let trimmed = Self::trim_silence(&samples_16k, 16000);
        let duration_sec = trimmed.len() as f32 / 16000.0;
        if trimmed.is_empty() {
            return Ok(TranscriptionResult {
                text: String::new(),
                detected_lang: lang,
                inference_ms: 0,
                audio_duration_sec: 0.0,
                model_id: active_model,
            });
        }

        let recognizer = self.load_recognizer(&active_model, &lang)?;
        let start = Instant::now();
        let stream = recognizer.create_stream();
        stream.accept_waveform(16000, &trimmed);
        recognizer.decode(&stream);
        let res = stream
            .get_result()
            .ok_or_else(|| "ASR produced no result".to_string())?;
        let inference_ms = start.elapsed().as_millis() as u64;

        Ok(TranscriptionResult {
            text: res.text.trim().to_string(),
            detected_lang: if res.lang.is_empty() {
                lang.to_string()
            } else {
                res.lang
            },
            inference_ms,
            audio_duration_sec: duration_sec,
            model_id: active_model,
        })
    }
}
