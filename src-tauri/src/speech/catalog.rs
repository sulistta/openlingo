use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VoicePreset {
    pub id: i32,
    pub name: String,
    pub gender: String,
    pub tone_pt: String,
    pub tone_en: String,
    pub role_pt: String,
    pub role_en: String,
    pub avatar: Option<String>,
    pub featured_cast: bool,
}

impl VoicePreset {
    #[allow(clippy::too_many_arguments)]
    fn new(
        id: i32,
        name: &str,
        gender: &str,
        tone_pt: &str,
        tone_en: &str,
        role_pt: &str,
        role_en: &str,
        avatar: Option<&str>,
        featured_cast: bool,
    ) -> Self {
        Self {
            id,
            name: name.into(),
            gender: gender.into(),
            tone_pt: tone_pt.into(),
            tone_en: tone_en.into(),
            role_pt: role_pt.into(),
            role_en: role_en.into(),
            avatar: avatar.map(|s| s.into()),
            featured_cast,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SpeechModelSpec {
    pub id: String,
    pub kind: String,   // "tts" | "asr"
    pub family: String, // "supertonic" | "whisper"
    pub name: String,
    pub size_mb: u32,
    pub languages: Vec<String>,
    pub recommended: bool,
    pub description_pt: String,
    pub description_en: String,
    pub speed_badge: String,
    pub quality_badge: String,
    pub download_url: String,
    pub archive_filename: String,
    #[serde(skip)]
    pub archive_bytes: u64,
    #[serde(skip)]
    pub archive_sha256: &'static str,
    pub voices: Vec<VoicePreset>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SpeechModelStatus {
    #[serde(flatten)]
    pub spec: SpeechModelSpec,
    pub installed: bool,
    pub disk_bytes: u64,
    pub install_path: String,
}

/// Official Supertonic 3 `voice.bin` speaker mapping:
/// IDs 0..4 = F1..F5 (female), IDs 5..9 = M1..M5 (male).
/// Main OpenLingo cast is wired 1:1 to their 3D character avatars:
/// - Maya (`avatar_maya`) -> 1 (F2)
/// - Claire (`avatar_claire`) -> 2 (F3)
/// - Leo (`avatar_leo`) -> 5 (M1)
/// - Tom (`avatar_tom`) -> 7 (M3)
pub fn supertonic_voices() -> Vec<VoicePreset> {
    vec![
        VoicePreset::new(
            1,
            "Maya",
            "F",
            "Alegre e amigável",
            "Bright & friendly",
            "Elenco · Histórias e diálogos",
            "Main cast · Stories & dialogues",
            Some("avatar_maya"),
            true,
        ),
        VoicePreset::new(
            2,
            "Claire",
            "F",
            "Suave e expressiva",
            "Gentle & expressive",
            "Elenco · Café e cultura",
            "Main cast · Café & culture",
            Some("avatar_claire"),
            true,
        ),
        VoicePreset::new(
            5,
            "Leo",
            "M",
            "Calmo e articulado",
            "Calm & clear",
            "Elenco · Viagens e cotidiano",
            "Main cast · Travel & daily life",
            Some("avatar_leo"),
            true,
        ),
        VoicePreset::new(
            7,
            "Tom",
            "M",
            "Grave e acolhedor",
            "Warm baritone",
            "Elenco · Histórias e encontros",
            "Main cast · Stories & meetups",
            Some("avatar_tom"),
            true,
        ),
        VoicePreset::new(
            0,
            "F1 · Clara",
            "F",
            "Natural e equilibrada",
            "Natural & balanced",
            "Narradora padrão",
            "Default narrator",
            None,
            false,
        ),
        VoicePreset::new(
            3,
            "F4 · Elena",
            "F",
            "Elegante e pausada",
            "Poised & steady",
            "Instrutora formal",
            "Formal instructor",
            None,
            false,
        ),
        VoicePreset::new(
            4,
            "F5 · Hana",
            "F",
            "Leve e cotidiana",
            "Light & conversational",
            "Conversação rápida",
            "Everyday chat",
            None,
            false,
        ),
        VoicePreset::new(
            6,
            "M2 · Noah",
            "M",
            "Jovem e dinâmico",
            "Youthful & upbeat",
            "Diálogos casuais",
            "Casual dialogues",
            None,
            false,
        ),
        VoicePreset::new(
            8,
            "M4 · Ethan",
            "M",
            "Narrador natural",
            "Natural narrator",
            "Narração de histórias",
            "Story narration",
            None,
            false,
        ),
        VoicePreset::new(
            9,
            "M5 · Kenji",
            "M",
            "Articulado e sereno",
            "Crisp & serene",
            "Pronúncia pausada",
            "Measured pronunciation",
            None,
            false,
        ),
    ]
}

pub fn get_model_catalog() -> Vec<SpeechModelSpec> {
    vec![
        SpeechModelSpec {
            id: "supertonic-3-int8".into(),
            kind: "tts".into(),
            family: "supertonic".into(),
            name: "Supertonic 3 Multilingual (int8)".into(),
            size_mb: 123,
            languages: vec![
                "en".into(),
                "es".into(),
                "fr".into(),
                "pt".into(),
                "ja".into(),
                "de".into(),
                "it".into(),
                "ko".into(),
                "zh".into(),
                "31 langs".into(),
            ],
            recommended: true,
            description_pt: "Motor oficial de voz do OpenLingo: 31 idiomas e 10 personas neurais conectadas ao elenco (Maya, Claire, Leo e Tom), com prosódia humana e baixa latência em CPU.".into(),
            description_en: "Official OpenLingo neural voice engine: 31 languages and 10 voices wired to the cast (Maya, Claire, Leo & Tom) with natural prosody and fast CPU inference.".into(),
            speed_badge: "Ultra-Fast CPU (RTF < 0.25)".into(),
            quality_badge: "Studio Natural".into(),
            download_url: "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2".into(),
            archive_filename: "sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2".into(),
            archive_bytes: 128_774_318,
            archive_sha256: "82fa96f91c4ef8abaae3a14a3f4153facf88bed821d1f7331cec2700f432c427",
            voices: supertonic_voices(),
        },
        SpeechModelSpec {
            id: "whisper-tiny".into(),
            kind: "asr".into(),
            family: "whisper".into(),
            name: "Whisper Tiny Multilingual (int8)".into(),
            size_mb: 111,
            languages: vec![
                "en".into(),
                "es".into(),
                "fr".into(),
                "pt".into(),
                "ja".into(),
                "99 langs".into(),
            ],
            recommended: true,
            description_pt: "Reconhecimento de fala offline rápido e leve em 99 idiomas para avaliar sua pronúncia em tempo real.".into(),
            description_en: "Fast, lightweight offline speech recognition across 99 languages for real-time pronunciation scoring.".into(),
            speed_badge: "Fast CPU".into(),
            quality_badge: "99 Languages".into(),
            download_url: "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-tiny.tar.bz2".into(),
            archive_filename: "sherpa-onnx-whisper-tiny.tar.bz2".into(),
            archive_bytes: 116_204_861,
            archive_sha256: "c46116994e539aa165266d96b325252728429c12535eb9d8b6a2b10f129e66b1",
            voices: vec![],
        },
        SpeechModelSpec {
            id: "whisper-base".into(),
            kind: "asr".into(),
            family: "whisper".into(),
            name: "Whisper Base Multilingual (int8)".into(),
            size_mb: 198,
            languages: vec![
                "en".into(),
                "es".into(),
                "fr".into(),
                "pt".into(),
                "ja".into(),
                "99 langs".into(),
            ],
            recommended: false,
            description_pt: "Maior precisão para frases longas, sotaques variados e japonês/francês em 99 idiomas.".into(),
            description_en: "Higher recognition precision for longer phrases and diverse accents across 99 languages.".into(),
            speed_badge: "Balanced CPU".into(),
            quality_badge: "High Precision".into(),
            download_url: "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-base.tar.bz2".into(),
            archive_filename: "sherpa-onnx-whisper-base.tar.bz2".into(),
            archive_bytes: 207_557_382,
            archive_sha256: "911b2083efd7c0dca2ac3b358b75222660dc09fb716d64fbfc417ba6c99ff3de",
            voices: vec![],
        },
    ]
}

pub fn language_code(tag: &str) -> Result<String, String> {
    let code = tag
        .split(['-', '_'])
        .next()
        .unwrap_or_default()
        .to_ascii_lowercase();
    if tag.len() > 32
        || !tag
            .bytes()
            .all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_'))
        || code.len() != 2
        || !code.bytes().all(|byte| byte.is_ascii_lowercase())
    {
        return Err("Invalid language tag".into());
    }
    Ok(code)
}

pub fn normalize_tts_model_id(_id: &str) -> String {
    "supertonic-3-int8".to_string()
}

pub fn normalize_asr_model_id(id: &str) -> String {
    match id {
        "whisper-base" => "whisper-base".to_string(),
        _ => "whisper-tiny".to_string(),
    }
}

pub fn find_model_spec(model_id: &str) -> Option<SpeechModelSpec> {
    get_model_catalog().into_iter().find(|m| m.id == model_id)
}

pub fn dir_size_bytes(dir: &Path) -> u64 {
    walkdir::WalkDir::new(dir)
        .follow_root_links(false)
        .max_depth(24)
        .into_iter()
        .filter_map(Result::ok)
        .filter(|entry| entry.file_type().is_file())
        .filter_map(|entry| entry.metadata().ok())
        .fold(0u64, |total, metadata| total.saturating_add(metadata.len()))
}

pub fn model_files_present(spec: &SpeechModelSpec, dir: &Path) -> bool {
    if !fs::symlink_metadata(dir).is_ok_and(|metadata| metadata.is_dir()) {
        return false;
    }
    let Ok(entries) = fs::read_dir(dir) else {
        return false;
    };
    let names: Vec<_> = entries
        .flatten()
        .filter(|entry| entry.file_type().is_ok_and(|kind| kind.is_file()))
        .map(|entry| entry.file_name().to_string_lossy().into_owned())
        .collect();
    let has = |filename: &str| names.iter().any(|name| name == filename);
    match spec.family.as_str() {
        "supertonic" => {
            ["tts.json", "unicode_indexer.bin", "voice.bin"]
                .into_iter()
                .all(has)
                && [
                    "duration_predictor",
                    "text_encoder",
                    "vector_estimator",
                    "vocoder",
                ]
                .iter()
                .all(|stem| has(&format!("{stem}.onnx")) || has(&format!("{stem}.int8.onnx")))
        }
        "whisper" => {
            ["encoder", "decoder"].iter().all(|part| {
                names
                    .iter()
                    .any(|name| name.contains(part) && name.ends_with(".onnx"))
            }) && names.iter().any(|name| name.ends_with("tokens.txt"))
        }
        _ => false,
    }
}

pub fn is_model_dir_populated(dir: &Path) -> bool {
    dir.file_name()
        .and_then(|name| name.to_str())
        .and_then(find_model_spec)
        .is_some_and(|spec| model_files_present(&spec, dir))
}

pub fn list_models_status(models_dir: &Path) -> Vec<SpeechModelStatus> {
    get_model_catalog()
        .into_iter()
        .map(|spec| {
            let dir = models_dir.join(&spec.id);
            let installed = model_files_present(&spec, &dir);
            let disk_bytes = if installed { dir_size_bytes(&dir) } else { 0 };
            SpeechModelStatus {
                install_path: dir.to_string_lossy().into_owned(),
                spec,
                installed,
                disk_bytes,
            }
        })
        .collect()
}
