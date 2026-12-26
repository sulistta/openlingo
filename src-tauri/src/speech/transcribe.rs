use crate::google;
use serde::Serialize;
use std::time::Instant;

const MODEL: &str = "gemini-transcribe-1";

#[derive(Debug, Clone, Serialize)]
pub struct TranscriptionResult {
    pub text: String,
    pub response_ms: u64,
    pub audio_duration_sec: f32,
}

/// Seconds between the first and last audible samples, or `None` for silence.
fn spoken_seconds(samples: &[f32], sample_rate: u32) -> Option<f32> {
    let audible = |sample: &f32| sample.abs() > 0.012;
    let first = samples.iter().position(audible)?;
    let last = samples.iter().rposition(audible)?;
    Some((last - first + 1) as f32 / sample_rate as f32)
}

fn encode_wav(samples: &[f32], sample_rate: u32) -> Result<Vec<u8>, String> {
    let spec = hound::WavSpec {
        channels: 1,
        sample_rate,
        bits_per_sample: 16,
        sample_format: hound::SampleFormat::Int,
    };
    let mut wav = std::io::Cursor::new(Vec::new());
    let mut writer = hound::WavWriter::new(&mut wav, spec).map_err(|e| e.to_string())?;
    for sample in samples {
        writer
            .write_sample((sample * f32::from(i16::MAX)) as i16)
            .map_err(|e| e.to_string())?;
    }
    writer.finalize().map_err(|e| e.to_string())?;
    Ok(wav.into_inner())
}

fn transcript(response: &serde_json::Value) -> Result<String, String> {
    if response["status"] != "completed" {
        return Err("google_service".into());
    }
    // The API omits `steps` when it hears no speech.
    let parts: Vec<_> = response["steps"]
        .as_array()
        .into_iter()
        .flatten()
        .filter(|step| step["type"] == "model_output")
        .filter_map(|step| step["content"].as_array())
        .flatten()
        .filter_map(|content| content["text"].as_str())
        .collect();
    Ok(parts.join(" ").trim().to_string())
}

pub async fn transcribe(
    samples: &[f32],
    sample_rate: u32,
    lang: &str,
    key: &str,
) -> Result<TranscriptionResult, String> {
    use base64::Engine;
    if !(8000..=192_000).contains(&sample_rate)
        || samples.len() > sample_rate as usize * 60
        || samples
            .iter()
            .any(|sample| !sample.is_finite() || sample.abs() > 1.0)
    {
        return Err("Invalid sample rate, duration, or PCM data".into());
    }
    if samples.is_empty() {
        return Err("Empty audio recording".into());
    }
    let lang = super::catalog::language_code(lang)?;
    let Some(audio_duration_sec) = spoken_seconds(samples, sample_rate) else {
        return Ok(TranscriptionResult {
            text: String::new(),
            response_ms: 0,
            audio_duration_sec: 0.0,
        });
    };
    let audio = base64::engine::general_purpose::STANDARD.encode(encode_wav(samples, sample_rate)?);
    let body = serde_json::json!({
        "model": MODEL,
        "input": [{ "type": "audio", "data": audio, "mime_type": "audio/wav" }],
        "generation_config": {
            "transcription_config": { "language_codes": [lang], "mode": "verbatim" }
        }
    });
    let start = Instant::now();
    let request = google::client(30)?
        .post(format!("{}/interactions", google::API))
        .header("x-goog-api-key", key)
        .header("content-type", "application/json")
        .body(body.to_string());
    let text = transcript(&google::send(request).await?)?;
    Ok(TranscriptionResult {
        text,
        response_ms: start.elapsed().as_millis() as u64,
        audio_duration_sec,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_transcripts_and_treats_missing_steps_as_silence() {
        let spoken = serde_json::json!({ "status": "completed", "steps": [
            { "type": "model_output", "content": [{ "type": "text", "text": "She works in a hospital." }] }
        ]});
        assert_eq!(transcript(&spoken).unwrap(), "She works in a hospital.");
        let silent = serde_json::json!({ "status": "completed" });
        assert_eq!(transcript(&silent).unwrap(), "");
        assert!(transcript(&serde_json::json!({ "status": "failed" })).is_err());
    }

    #[test]
    fn audio_is_encoded_as_mono_wav_and_measured_without_silence() {
        let mut samples = vec![0.0f32; 16_000];
        samples.extend(vec![0.5f32; 8_000]);
        samples.extend(vec![0.0f32; 16_000]);
        assert_eq!(spoken_seconds(&samples, 16_000), Some(0.5));
        assert_eq!(spoken_seconds(&[0.0; 100], 16_000), None);
        let wav = encode_wav(&samples, 16_000).unwrap();
        let reader = hound::WavReader::new(std::io::Cursor::new(wav)).unwrap();
        assert_eq!(reader.spec().channels, 1);
        assert_eq!(reader.spec().sample_rate, 16_000);
        assert_eq!(reader.len(), 40_000);
    }

    #[tokio::test]
    async fn silence_and_invalid_audio_never_reach_the_service() {
        let silent = transcribe(&[0.0; 1600], 16_000, "en", "").await.unwrap();
        assert_eq!(silent.text, "");
        assert!(transcribe(&[], 16_000, "en", "").await.is_err());
        assert!(transcribe(&[f32::NAN], 16_000, "en", "").await.is_err());
    }
}
