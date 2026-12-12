use serde::Serialize;

#[cfg(not(windows))]
mod process;
#[cfg(not(windows))]
pub use process::NativeRecorder;
#[cfg(windows)]
mod wasapi;
#[cfg(windows)]
pub use wasapi::NativeRecorder;

const SAMPLE_RATE: u32 = 16000;

#[derive(Debug, Clone, Serialize)]
pub struct NativeRecordingResult {
    pub samples: Vec<f32>,
    pub sample_rate: u32,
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
