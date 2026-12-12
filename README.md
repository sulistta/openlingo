# 🐦 OpenLingo — Local-first, Open-Source Language Learning App

**OpenLingo** is a multiplatform (Linux, Windows, macOS, Android, iOS) open-source language learning application built with **Tauri v2**, **React 19 + Tailwind CSS v4**, **bundled SQLite**, **FSRS-5**, and **Sherpa-ONNX 2.0.3** — with offline courses and an optional OpenAI-compatible English tutor.

---

## Adaptive English

Open **Settings → AI provider** or choose **Inglês com IA** and configure it directly in the course. Select a service or enter an OpenAI-compatible API base URL, including its version path. Enter an API key if required. Click **List models** to query `/models` or type a model ID manually. Choose a chat model and save. Changes apply to the next generation without restarting.

The desktop app stores keys in the operating system credential store (Secret Service on Linux). Mobile keeps the key for the current session only. Provider settings and keys are excluded from study backups. Changing the base URL removes the previous key on save. The Rust client appends `/chat/completions`, accepts HTTP on loopback or HTTPS, and expects a non-streaming response containing plain JSON in `choices[0].message.content`.

Each generation sends the learning goal, interface language, requested levels, review topics and up to six recent titles to the configured provider. A remote provider receives this information. The app stores the plan and pending lesson locally and includes them in backups. Reopening a pending lesson starts it from the first question without another request.

The ten-question placement test samples reading and language use from A1 to C1. This is a practice estimate, not certification. Subsequent batches contain six questions. Two consecutive batches with at least five first-try successes move the estimate up one level. Two with at most two successes move it down one. Grading, retries, vocabulary review and mistake practice run locally. Structural checks cannot guarantee that a model's answer key is correct. The original courses work without a provider.

## Why OpenLingo? (Researched Local Open-Source AI Stack)

Instead of slow, robotic concatenative voices (e.g., raw eSpeak) or cloud-only TTS/ASR APIs, OpenLingo runs quantized neural ONNX models directly on your CPU:

### 1. Local Neural Text-to-Speech (TTS)
| Model | Size | Languages | Role in OpenLingo |
| :--- | :--- | :--- | :--- |
| **Supertonic 3 (`int8`)** *(Default)* | ~123 MB | **31 languages** (`en`, `es`, `fr`, `pt`, `ja`, `de`, `it`, `ko`, `zh`...) | Ultra-fast (`RTF < 0.25` on CPU), expressive prosody, 10 distinct speaker personas (`M1–M5`, `F1–F5`). |
| **Supertonic 2 (`int8`)** | ~81 MB | `en`, `es`, `fr`, `pt`, `ko` | Lighter footprint alternative for the core 5 languages. |
| **Kokoro-82M Multi v1.1 (`int8`)** | ~140 MB | `en`, `zh` (103 speakers) | Renowned 82M-parameter open-weights expressive neural voice engine. |
| **Kyutai Pocket TTS (`int8`)** | ~94 MB | `en` | 100M-parameter Continuous Audio Language Model (CALM) with conversational cadence. |
| **KittenTTS Nano (`int8`)** | ~30 MB | `en` | Ultra-tiny instant neural voice for lightweight hardware. |

### 2. Local Speech Recognition & Pronunciation Scoring (ASR / STT)
| Model | Size | Languages | Role in OpenLingo |
| :--- | :--- | :--- | :--- |
| **Whisper Tiny (`int8`)** *(Default)* | ~111 MB | **99 languages** | Fast multilingual offline transcription paired with Needleman-Wunsch word/character alignment. |
| **Whisper Base (`int8`)** | ~198 MB | **99 languages** | Higher transcription precision for longer utterances and varied accents. |
| **Moonshine Tiny EN (`int8`)** | ~103 MB | `en` | Sub-second edge speech recognition for English. |
| **SenseVoice (`int8`)** | ~158 MB | `en`, `ja`, `ko`, `zh`, `yue` | High-speed East Asian + English ASR tuned for Japanese/English learners. |

### 3. Spaced Repetition & Curriculum Engine
- **FSRS-5 (Free Spaced Repetition Scheduler)**: 19-parameter power forgetting curve in native Rust (`src-tauri/src/fsrs.rs`) with stability/difficulty tracking, lapse recovery, and exact interval previews (`Again`, `Hard`, `Good`, `Easy`).
- **Local SQLite (`rusqlite` bundled)**: Zero external DB setup — stores profile, XP, gems, hearts / Zen mode, 84-day activity heatmap, FSRS cards, mistake bank, daily quests, achievements, shop inventory, and imported community courses.

---

## Core Features

- **Winding Learning Path**: Multi-unit courses (**Inglês**, **Espanhol**, **Francês**, **Japonês**) with **Guidebooks** (grammar tips + clickable IPA phrases), **Treasure Chests**, **Unit Checkpoints**, and **Legendary Gold Mode**.
- **9 Interactive Exercise Types**:
  1. Word Bank Translation
  2. Type Translation (with accent quick-bar & fuzzy typo/diacritic grading)
  3. Multiple Choice
  4. Listen & Select (normal + turtle 0.72× speed)
  5. Listen & Type
  6. **Speak & Repeat** (live microphone waveform -> offline Sherpa-ONNX ASR -> word-by-word accuracy chips & WPM fluency)
  7. Match Pairs
  8. Fill in the Blank
  9. Dialogue Completion
- **Multi-Voice Interactive Stories**: Narrative + character dialogues using distinct neural speaker IDs (`sid`), inline translations, comprehension questions, and vocab matching.
- **Practice & Memory Hub**: FSRS-5 Flashcards, Mistake Bank, 90s **Match Madness** sprint, and searchable Vocabulary Vault.
- **Voice & AI Studio**: Download models from GitHub Releases with streaming progress, or **import `.tar.bz2` / local directories air-gapped**, test voices & speed/flow-steps in the Playground, inspect SHA-256 WAV disk cache, and test microphone pronunciation.
- **Local Leagues, Quests, Shop & Zen Mode**: 100% offline gamification without dark patterns or ads, plus full JSON backup export/restore and custom JSON course import.

---

## Development & Multiplatform Builds

### Prerequisites
- **Node.js 22+** & **pnpm**
- **Rust** (`rustup`)
- Windows x64 requires the MSVC Rust toolchain, Visual Studio Build Tools with Desktop development with C++, a Windows SDK and the WebView2 Runtime.
- Linux GTK/WebKit dev headers (`libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libssl-dev`)

### Run Locally (Desktop)
```bash
pnpm install
pnpm tauri dev
```

### Build Desktop Installer
```bash
pnpm tauri build
```

### Windows x64

Run these commands in PowerShell from the repository root with the prerequisites above installed.

```powershell
pnpm install --frozen-lockfile
pnpm tauri build --bundles nsis -- --locked
```

The installer is in `src-tauri/target/release/bundle/nsis/`. The Windows workflow also installs the package on a fresh runner, checks startup and uploads the installer as a build artifact.

The microphone uses WebView2 first, then WASAPI through CPAL if web capture fails. Allow microphone access for desktop apps in Windows privacy settings. To check speech end to end, download a voice and Whisper model in the voice studio, play a sentence, record it and verify the transcription.

### Mobile Targets (Android / iOS via Tauri v2)
`src-tauri/src/lib.rs` exposes `#[cfg_attr(mobile, tauri::mobile_entry_point)]` and `sherpa-onnx` automatically bundles Android `jniLibs` / Apple `xcframework` on mobile targets:
```bash
pnpm tauri android init
pnpm tauri android build

# On macOS:
pnpm tauri ios init
pnpm tauri ios build
```

---

## Custom Course JSON Format
Export or import community courses directly from **Perfil → Importar Curso (.json)** (a ready-to-edit template can be downloaded inside the app). Every course follows the `Course` schema in `src-tauri/src/courses/mod.rs`.
