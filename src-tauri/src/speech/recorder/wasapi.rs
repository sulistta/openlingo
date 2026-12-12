use super::{compute_level_bars, NativeRecordingResult, SAMPLE_RATE};
use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
use cpal::{Device, FromSample, SampleFormat, SizedSample, Stream, StreamConfig};
use sherpa_onnx::LinearResampler;
use std::sync::{mpsc, Arc, Mutex};
use std::thread::{self, JoinHandle};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter};

const LIMIT: Duration = Duration::from_secs(60);

struct ActiveCapture {
    stop: mpsc::Sender<()>,
    worker: JoinHandle<Result<Vec<f32>, String>>,
}

#[derive(Default)]
pub struct NativeRecorder {
    active: Mutex<Option<ActiveCapture>>,
}

impl NativeRecorder {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn start(&self, app: AppHandle) -> Result<(), String> {
        let mut active = self.active.lock().map_err(|_| "Recorder lock poisoned")?;
        if active.is_some() {
            return Err("A microphone recording is already active".into());
        }
        // Keep the WASAPI stream on its owning thread for its entire lifetime.
        let (stop, stopped) = mpsc::channel();
        let (ready, started) = mpsc::channel();
        let worker = thread::spawn(move || {
            let device = cpal::default_host()
                .default_input_device()
                .ok_or("No default microphone")?;
            let input = device.default_input_config().map_err(|e| e.to_string())?;
            let config = input.config();
            let rate = config.sample_rate.0;
            if !(8000..=192000).contains(&rate) || config.channels == 0 {
                return Err("Invalid microphone configuration".into());
            }
            let samples = Arc::new(Mutex::new(Vec::with_capacity(rate as usize * 60)));
            let (errors, failed) = mpsc::channel();
            let stream = match input.sample_format() {
                SampleFormat::F32 => capture::<f32>,
                SampleFormat::I16 => capture::<i16>,
                SampleFormat::I32 => capture::<i32>,
                SampleFormat::I64 => capture::<i64>,
                SampleFormat::U8 => capture::<u8>,
                format => return Err(format!("Unsupported microphone format: {format}")),
            }(&device, &config, app, samples.clone(), errors)?;
            stream.play().map_err(|e| e.to_string())?;
            ready.send(()).map_err(|e| e.to_string())?;
            let start = Instant::now();
            while start.elapsed() < LIMIT {
                if let Ok(error) = failed.try_recv() {
                    return Err(error);
                }
                match stopped.recv_timeout(Duration::from_millis(50)) {
                    Err(mpsc::RecvTimeoutError::Timeout) => continue,
                    Err(mpsc::RecvTimeoutError::Disconnected) => return Ok(Vec::new()),
                    Ok(()) => break,
                }
            }
            drop(stream);
            let data = std::mem::take(&mut *samples.lock().map_err(|_| "Samples lock poisoned")?);
            normalize(data, rate)
        });
        if started.recv().is_err() {
            return Err(worker
                .join()
                .map_err(|_| "Microphone worker panicked")?
                .err()
                .unwrap_or_else(|| "Microphone failed to start".into()));
        }
        *active = Some(ActiveCapture { stop, worker });
        Ok(())
    }

    pub fn stop(&self, discard: bool) -> Result<NativeRecordingResult, String> {
        let mut active = self.active.lock().map_err(|_| "Recorder lock poisoned")?;
        let mut samples = Vec::new();
        if let Some(capture) = active.take() {
            let _ = capture.stop.send(());
            let result = capture
                .worker
                .join()
                .map_err(|_| "Microphone worker panicked")?;
            if !discard {
                samples = result?;
            }
        }
        Ok(NativeRecordingResult {
            samples,
            sample_rate: SAMPLE_RATE,
        })
    }
}

fn capture<T: SizedSample>(
    device: &Device,
    config: &StreamConfig,
    app: AppHandle,
    samples: Arc<Mutex<Vec<f32>>>,
    errors: mpsc::Sender<String>,
) -> Result<Stream, String>
where
    f32: FromSample<T>,
{
    let channels = config.channels as usize;
    let limit = config.sample_rate.0 as usize * LIMIT.as_secs() as usize;
    let mut last_emit = Instant::now();
    device
        .build_input_stream(
            config,
            move |data: &[T], _| {
                let Ok(mut buffer) = samples.lock() else {
                    return;
                };
                let remaining = limit - buffer.len();
                buffer.extend(data.chunks_exact(channels).take(remaining).map(|frame| {
                    frame.iter().map(|&s| s.to_sample::<f32>()).sum::<f32>() / channels as f32
                }));
                if last_emit.elapsed() >= Duration::from_millis(50) {
                    let bars = compute_level_bars(&buffer);
                    drop(buffer);
                    let _ = app.emit("mic-level", bars);
                    last_emit = Instant::now();
                }
            },
            move |e| {
                let _ = errors.send(e.to_string());
            },
            None,
        )
        .map_err(|e| e.to_string())
}

fn normalize(mut data: Vec<f32>, rate: u32) -> Result<Vec<f32>, String> {
    if rate != SAMPLE_RATE && !data.is_empty() {
        data = LinearResampler::create(rate as i32, SAMPLE_RATE as i32)
            .ok_or("Cannot resample microphone audio")?
            .resample(&data, true);
    }
    data.truncate(SAMPLE_RATE as usize * LIMIT.as_secs() as usize);
    for s in &mut data {
        *s = if s.is_finite() {
            s.clamp(-1.0, 1.0)
        } else {
            0.0
        };
    }
    Ok(data)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn converts_device_audio_to_recognizer_rate() {
        let samples = normalize(vec![0.25; 48000], 48000).unwrap();
        assert_eq!(samples.len(), 16000);
        assert!((samples[8000] - 0.25).abs() < 0.01);
        assert_eq!(
            normalize(vec![f32::NAN, 1.1, -1.1], 16000).unwrap(),
            [0., 1., -1.]
        );
    }
}
