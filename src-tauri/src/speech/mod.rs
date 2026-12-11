pub mod asr;
pub mod catalog;
pub mod downloader;
pub mod recorder;
pub mod scoring;
pub mod tts;

use asr::AsrManager;
use recorder::NativeRecorder;
use std::path::PathBuf;
use tts::TtsManager;

pub struct SpeechManager {
    pub models_dir: PathBuf,
    pub audio_cache_dir: PathBuf,
    pub tts: TtsManager,
    pub asr: AsrManager,
    pub recorder: NativeRecorder,
}

impl SpeechManager {
    pub fn new(models_dir: PathBuf, audio_cache_dir: PathBuf) -> Self {
        Self {
            tts: TtsManager::new(models_dir.clone(), audio_cache_dir.clone()),
            asr: AsrManager::new(models_dir.clone()),
            recorder: NativeRecorder::new(),
            models_dir,
            audio_cache_dir,
        }
    }
}
