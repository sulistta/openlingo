use serde::Serialize;
use std::io::Read;
use std::process::{Child, Command, Stdio};
use std::sync::mpsc;
use std::sync::{Arc, Mutex};
use std::thread::{self, JoinHandle};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter};

const SAMPLE_RATE: u32 = 16000;
const MAX_SAMPLES: usize = 16000 * 60; // 60 seconds safety cap

#[derive(Debug, Clone, Serialize)]
pub struct NativeRecordingResult {
    pub samples: Vec<f32>,
    pub sample_rate: u32,
}

#[derive(Clone, Copy)]
enum PcmFormat {
    F32Le,
    S16Le,
}

struct ActiveCapture {
    child: Arc<Mutex<Child>>,
    samples: Arc<Mutex<Vec<f32>>>,
    reader: Option<JoinHandle<()>>,
    watchdog: Option<JoinHandle<()>>,
    finished: mpsc::Sender<()>,
}

fn terminate(child: &Mutex<Child>) {
    if let Ok(mut child) = child.lock() {
        let _ = child.kill();
        let _ = child.wait();
    }
}

impl Drop for ActiveCapture {
    fn drop(&mut self) {
        let _ = self.finished.send(());
        terminate(&self.child);
        for handle in [self.reader.take(), self.watchdog.take()]
            .into_iter()
            .flatten()
        {
            let _ = handle.join();
        }
    }
}

pub struct NativeRecorder {
    active: Mutex<Option<ActiveCapture>>,
}

impl NativeRecorder {
    pub fn new() -> Self {
        Self {
            active: Mutex::new(None),
        }
    }

    pub fn start(&self, app: AppHandle) -> Result<(), String> {
        if !cfg!(target_os = "linux") {
            return Err("Native recorder fallback is only available on Linux".into());
        }
        let mut active = self
            .active
            .lock()
            .map_err(|_| "NativeRecorder mutex poisoned")?;
        if active.is_some() {
            return Err("A microphone recording is already active".into());
        }

        let (mut child, format) = spawn_linux_recorder()?;
        let Some(mut stdout) = child.stdout.take() else {
            let _ = child.kill();
            let _ = child.wait();
            return Err("Failed capturing audio recorder stdout".into());
        };
        let child = Arc::new(Mutex::new(child));
        let samples = Arc::new(Mutex::new(Vec::<f32>::with_capacity(
            SAMPLE_RATE as usize * 5,
        )));
        let (finished, wait_for_finish) = mpsc::channel();

        let reader_child = Arc::clone(&child);
        let reader_samples = Arc::clone(&samples);
        let reader_finished = finished.clone();
        let reader = thread::spawn(move || {
            let mut raw = [0u8; 2048];
            let mut remainder = Vec::new();
            let mut last_emit = Instant::now();
            let frame_bytes = match format {
                PcmFormat::F32Le => 4,
                PcmFormat::S16Le => 2,
            };

            loop {
                let count = match stdout.read(&mut raw) {
                    Ok(0) | Err(_) => break,
                    Ok(count) => count,
                };
                remainder.extend_from_slice(&raw[..count]);
                let usable = remainder.len() / frame_bytes * frame_bytes;
                if usable == 0 {
                    continue;
                }
                let chunk = match format {
                    PcmFormat::F32Le => f32le_bytes_to_f32(&remainder[..usable]),
                    PcmFormat::S16Le => s16le_bytes_to_f32(&remainder[..usable]),
                };
                remainder.drain(..usable);

                let Ok(mut buffer) = reader_samples.lock() else {
                    break;
                };
                let take = chunk.len().min(MAX_SAMPLES - buffer.len());
                buffer.extend_from_slice(&chunk[..take]);
                if last_emit.elapsed() >= Duration::from_millis(50) {
                    let _ = app.emit("mic-level", compute_level_bars(&buffer));
                    last_emit = Instant::now();
                }
                if buffer.len() == MAX_SAMPLES {
                    break;
                }
            }
            terminate(&reader_child);
            let _ = reader_finished.send(());
        });

        let watchdog_child = Arc::clone(&child);
        let watchdog = thread::spawn(move || {
            if wait_for_finish
                .recv_timeout(Duration::from_secs(60))
                .is_err()
            {
                terminate(&watchdog_child);
            }
        });
        *active = Some(ActiveCapture {
            child,
            samples,
            reader: Some(reader),
            watchdog: Some(watchdog),
            finished,
        });
        Ok(())
    }

    pub fn stop(&self, discard: bool) -> Result<NativeRecordingResult, String> {
        let mut active = self
            .active
            .lock()
            .map_err(|_| "NativeRecorder mutex poisoned")?;
        let mut samples = Vec::new();
        if let Some(capture) = active.take() {
            let recorded = Arc::clone(&capture.samples);
            drop(capture);
            if !discard {
                samples =
                    std::mem::take(&mut *recorded.lock().map_err(|_| "Samples lock poisoned")?);
            }
        }
        Ok(NativeRecordingResult {
            samples,
            sample_rate: SAMPLE_RATE,
        })
    }
}

impl Default for NativeRecorder {
    fn default() -> Self {
        Self::new()
    }
}

fn spawn_linux_recorder() -> Result<(Child, PcmFormat), String> {
    let commands = [
        (
            "pw-record",
            &["--raw", "--format=f32", "--rate=16000", "--channels=1", "-"][..],
            PcmFormat::F32Le,
        ),
        (
            "arecord",
            &[
                "-q", "-t", "raw", "-f", "S16_LE", "-r", "16000", "-c", "1", "-",
            ][..],
            PcmFormat::S16Le,
        ),
    ];
    for (program, args, format) in commands {
        let Ok(mut child) = Command::new(program)
            .args(args)
            .stdin(Stdio::null())
            .stdout(Stdio::piped())
            .stderr(Stdio::null())
            .spawn()
        else {
            continue;
        };
        // A binary may be installed even when its audio service is unavailable.
        thread::sleep(Duration::from_millis(180));
        if matches!(child.try_wait(), Ok(None)) {
            return Ok((child, format));
        }
        let _ = child.kill();
        let _ = child.wait();
    }
    Err("Could not start a Linux microphone recorder using pw-record or arecord".into())
}

pub fn f32le_bytes_to_f32(bytes: &[u8]) -> Vec<f32> {
    bytes
        .chunks_exact(4)
        .map(|c| {
            let v = f32::from_le_bytes([c[0], c[1], c[2], c[3]]);
            if v.is_finite() {
                v.clamp(-1.0, 1.0)
            } else {
                0.0
            }
        })
        .collect()
}

pub fn s16le_bytes_to_f32(bytes: &[u8]) -> Vec<f32> {
    bytes
        .chunks_exact(2)
        .map(|c| {
            let v = i16::from_le_bytes([c[0], c[1]]);
            (v as f32 / 32768.0).clamp(-1.0, 1.0)
        })
        .collect()
}

pub fn compute_level_bars(samples: &[f32]) -> Vec<f32> {
    const BAR_COUNT: usize = 16;
    let window = samples.len().min(1024);
    if window < BAR_COUNT {
        return vec![0.1; BAR_COUNT];
    }
    let slice = &samples[samples.len() - window..];
    let step = window / BAR_COUNT;
    (0..BAR_COUNT)
        .map(|i| {
            let start = i * step;
            let end = ((i + 1) * step).min(slice.len());
            let sum_sq: f32 = slice[start..end].iter().map(|s| s * s).sum();
            let rms = (sum_sq / (end - start).max(1) as f32).sqrt();
            (rms * 5.0).clamp(0.08, 1.0)
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn converts_s16le_and_f32le_samples() {
        let mut s16_bytes = Vec::new();
        s16_bytes.extend_from_slice(&0i16.to_le_bytes());
        s16_bytes.extend_from_slice(&16384i16.to_le_bytes());
        s16_bytes.extend_from_slice(&(-32768i16).to_le_bytes());
        let s16_out = s16le_bytes_to_f32(&s16_bytes);
        assert_eq!(s16_out.len(), 3);
        assert!((s16_out[0] - 0.0).abs() < 1e-5);
        assert!((s16_out[1] - 0.5).abs() < 1e-4);
        assert!((s16_out[2] + 1.0).abs() < 1e-5);

        let mut f32_bytes = Vec::new();
        f32_bytes.extend_from_slice(&0.25f32.to_le_bytes());
        f32_bytes.extend_from_slice(&(-0.75f32).to_le_bytes());
        let f32_out = f32le_bytes_to_f32(&f32_bytes);
        assert_eq!(f32_out, vec![0.25, -0.75]);
    }

    #[test]
    fn level_bars_are_bounded_and_16_length() {
        let silent = compute_level_bars(&[]);
        assert_eq!(silent.len(), 16);
        assert!(silent.iter().all(|&b| (0.08..=1.0).contains(&b)));

        let loud = vec![0.4f32; 1024];
        let bars = compute_level_bars(&loud);
        assert_eq!(bars.len(), 16);
        assert!(bars.iter().all(|&b| (b - 1.0).abs() < 1e-5));
    }
}
