use crate::courses::{Course, CourseRegistry, CourseSummary};
use crate::db::{
    AchievementRow, CompleteLessonResult, DailyActivityRow, DailyQuestRow, Db, FsrsCardView,
    FullBackup, LessonProgressRow, LocalLeagueState, MistakeRow, MonthlyChallengeRow,
    NewMistakeInput, NewVocabInput, ProfileSettingsPatch, StoryProgressRow, UserProfile,
};
use crate::speech::asr::TranscriptionResult;
use crate::speech::catalog::{list_models_status, SpeechModelStatus};
use crate::speech::downloader::{
    delete_installed_model, download_and_install_model, import_local_model_path,
};
use crate::speech::recorder::NativeRecordingResult;
use crate::speech::scoring::{
    evaluate_pronunciation_variants as score_pronunciation, grade_written_answer,
    PronunciationFeedback, TextGradeResult,
};
use crate::speech::tts::{AudioCacheStats, TtsSynthesisResult};
use crate::speech::SpeechManager;
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, State};
use tauri_plugin_dialog::DialogExt;

pub struct AppState {
    pub db: Mutex<Db>,
    pub speech: Arc<SpeechManager>,
    pub courses: CourseRegistry,
    pub tutor_lock: tokio::sync::Mutex<()>,
    pub model_operations: tokio::sync::Mutex<()>,
}

#[derive(Debug, Serialize)]
pub struct BootstrapState {
    pub tutor: serde_json::Value,
    pub profile: UserProfile,
    pub active_course: Course,
    pub courses: Vec<CourseSummary>,
    pub lesson_progress: Vec<LessonProgressRow>,
    pub story_progress: Vec<StoryProgressRow>,
    pub claimed_chests: Vec<String>,
    pub daily_quests: Vec<DailyQuestRow>,
    pub monthly_challenge: MonthlyChallengeRow,
    pub due_fsrs_count: i64,
    pub unresolved_mistakes_count: usize,
    pub owned_shop_items: Vec<String>,
    pub achievements: Vec<AchievementRow>,
    pub activity_heatmap: Vec<DailyActivityRow>,
    pub models: Vec<SpeechModelStatus>,
    pub cache_stats: AudioCacheStats,
}

#[derive(Debug, Deserialize)]
pub struct CompleteLessonPayload {
    pub course_id: String,
    pub lesson_id: String,
    pub base_xp: i64,
    pub accuracy: i64,
    pub duration_secs: i64,
    pub is_legendary: bool,
    pub speech_exercises_done: i64,
    pub vocab: Vec<NewVocabInput>,
    pub mistakes: Vec<NewMistakeInput>,
}

#[derive(Debug, Deserialize)]
pub struct UnlockUnitJumpPayload {
    pub course_id: String,
    pub lesson_ids_to_unlock: Vec<String>,
    pub base_xp: i64,
    pub accuracy: i64,
    pub duration_secs: i64,
    pub vocab: Vec<NewVocabInput>,
    pub mistakes: Vec<NewMistakeInput>,
}

#[derive(Debug, Serialize)]
pub struct PronunciationEvalResponse {
    pub feedback: PronunciationFeedback,
    pub transcription: TranscriptionResult,
}

const MAX_BACKUP_BYTES: usize = 64 * 1024 * 1024;
const MAX_COURSE_BYTES: usize = 8 * 1024 * 1024;

fn check_text(value: &str, max_bytes: usize) -> Result<(), String> {
    if value.len() > max_bytes || value.contains('\0') {
        return Err("Text exceeds limit or contains a NUL character".into());
    }
    Ok(())
}

fn check_text_batch(values: &[String], max_count: usize, max_bytes: usize) -> Result<(), String> {
    if values.len() > max_count {
        return Err("Too many items".into());
    }
    values
        .iter()
        .try_for_each(|value| check_text(value, max_bytes))
}

fn check_lesson_data(vocab: &[NewVocabInput], mistakes: &[NewMistakeInput]) -> Result<(), String> {
    if vocab.len() > 2048 || mistakes.len() > 2048 {
        return Err("Too many lesson items".into());
    }
    for card in vocab {
        for value in [
            &card.card_id,
            &card.word,
            &card.translation,
            &card.phonetic,
            &card.example_sentence,
            &card.example_translation,
        ] {
            check_text(value, 4096)?;
        }
    }
    for item in mistakes {
        for value in [
            &item.exercise_id,
            &item.prompt,
            &item.expected_answer,
            &item.user_answer,
        ] {
            check_text(value, 4096)?;
        }
        check_text(&item.exercise_json, 32768)?;
    }
    Ok(())
}

#[tauri::command]
pub fn get_bootstrap_state(state: State<'_, AppState>) -> Result<BootstrapState, String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    let mut profile = db.get_profile()?;
    let custom_raw = db.list_custom_courses()?;
    let all_courses = state.courses.all_courses(&custom_raw);

    if let Some((course, _)) = all_courses
        .iter()
        .find(|(course, _)| course.id == format!("ai_{}", profile.active_course_id))
    {
        profile = db.set_active_course(&course.id)?;
    }
    let mut active_course = match state
        .courses
        .get_course(&profile.active_course_id, &custom_raw)
    {
        Some(c) => c,
        None => {
            let fallback = all_courses
                .first()
                .map(|(c, _)| c.clone())
                .ok_or("No courses loaded")?;
            profile = db.set_active_course(&fallback.id)?;
            fallback
        }
    };

    let summaries = all_courses
        .iter()
        .map(|(c, is_custom)| c.to_summary(*is_custom))
        .collect();

    let lesson_progress = db.get_lesson_progress(&active_course.id)?;
    let story_progress = db.get_story_progress(&active_course.id)?;
    let claimed_chests = db.get_claimed_chests(&active_course.id)?;
    let daily_quests = db.get_daily_quests()?;
    let monthly_challenge = db.get_monthly_challenge()?;
    let due_fsrs_count = db.count_due_fsrs(&active_course.id)?;
    let unresolved_mistakes_count = db.count_mistakes(&active_course.id)?;
    let owned_shop_items = db.get_owned_shop_items()?;
    let achievements = db.get_achievements()?;
    let activity_heatmap = db.get_activity_heatmap(84)?;
    let plan = db.plan(&active_course.id)?;
    let mut tutor = plan.view()?;
    active_course.units = plan.units(&active_course.accent_color);
    let provider = db.provider()?;
    tutor["configured"] = serde_json::json!(!provider.model.is_empty());
    tutor["provider"] = serde_json::json!(provider);
    tutor["session_only"] = serde_json::json!(cfg!(mobile));
    drop(db);
    let models = list_models_status(&state.speech.models_dir);
    let cache_stats = state.speech.tts.cache_stats();

    Ok(BootstrapState {
        tutor,
        profile,
        active_course,
        courses: summaries,
        lesson_progress,
        story_progress,
        claimed_chests,
        daily_quests,
        monthly_challenge,
        due_fsrs_count,
        unresolved_mistakes_count,
        owned_shop_items,
        achievements,
        activity_heatmap,
        models,
        cache_stats,
    })
}

#[tauri::command]
pub fn set_active_course(
    course_id: String,
    state: State<'_, AppState>,
) -> Result<BootstrapState, String> {
    {
        let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
        let custom_raw = db.list_custom_courses()?;
        if state.courses.get_course(&course_id, &custom_raw).is_none() {
            return Err(format!("Course not found: {course_id}"));
        }
        db.set_active_course(&course_id)?;
    }
    get_bootstrap_state(state)
}

#[tauri::command]
pub fn update_profile_settings(
    patch: ProfileSettingsPatch,
    state: State<'_, AppState>,
) -> Result<UserProfile, String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.update_settings(patch)
}

#[tauri::command]
pub fn complete_lesson(
    payload: CompleteLessonPayload,
    state: State<'_, AppState>,
) -> Result<CompleteLessonResult, String> {
    check_text(&payload.course_id, 128)?;
    check_text(&payload.lesson_id, 192)?;
    check_lesson_data(&payload.vocab, &payload.mistakes)?;
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.complete_lesson(
        &payload.course_id,
        &payload.lesson_id,
        payload.base_xp,
        payload.accuracy,
        payload.duration_secs,
        payload.is_legendary,
        payload.speech_exercises_done,
        payload.vocab,
        payload.mistakes,
    )
}

#[tauri::command]
pub fn complete_story(
    course_id: String,
    story_id: String,
    attempt_id: String,
    state: State<'_, AppState>,
) -> Result<CompleteLessonResult, String> {
    if attempt_id.len() != 32 || !attempt_id.bytes().all(|byte| byte.is_ascii_hexdigit()) {
        return Err("Invalid story attempt ID".into());
    }
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    let story = db
        .plan(&course_id)?
        .stories()
        .into_iter()
        .find(|s| s.id == story_id)
        .ok_or("Story not found")?;
    db.complete_story(&course_id, &story_id, story.xp_reward, &attempt_id)
}

#[tauri::command]
pub fn claim_chest(
    course_id: String,
    chest_id: String,
    state: State<'_, AppState>,
) -> Result<(i64, UserProfile), String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    let course = state
        .courses
        .get_course(&course_id, &db.list_custom_courses()?)
        .ok_or("Course not found")?;
    if !course
        .units
        .iter()
        .any(|unit| unit.chest_id.as_deref() == Some(&chest_id))
    {
        return Err("Chest not found".into());
    }
    db.claim_chest(&course_id, &chest_id)
}

#[tauri::command]
pub fn consume_heart(state: State<'_, AppState>) -> Result<UserProfile, String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.consume_heart()
}

#[tauri::command]
pub fn refill_hearts_practice(state: State<'_, AppState>) -> Result<UserProfile, String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.refill_hearts_practice()
}

#[tauri::command]
pub fn grade_text_answer(
    user_answer: String,
    accepted_answers: Vec<String>,
) -> Result<TextGradeResult, String> {
    check_text(&user_answer, 2048)?;
    check_text_batch(&accepted_answers, 64, 2048)?;
    Ok(grade_written_answer(&user_answer, &accepted_answers))
}

#[tauri::command]
pub fn get_fsrs_due_cards(
    course_id: String,
    limit: Option<usize>,
    state: State<'_, AppState>,
) -> Result<Vec<FsrsCardView>, String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.get_due_fsrs_cards(&course_id, limit.unwrap_or(25).min(500))
}

#[tauri::command]
pub fn get_all_vocab(
    course_id: String,
    state: State<'_, AppState>,
) -> Result<Vec<FsrsCardView>, String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.get_all_vocab(&course_id)
}

#[tauri::command]
pub fn submit_fsrs_review(
    card_id: String,
    rating: u8,
    state: State<'_, AppState>,
) -> Result<FsrsCardView, String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.submit_fsrs_review(&card_id, rating)
}

#[tauri::command]
pub fn get_mistakes(
    course_id: String,
    state: State<'_, AppState>,
) -> Result<Vec<MistakeRow>, String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.get_mistakes(&course_id)
}

#[tauri::command]
pub fn resolve_mistake(mistake_id: i64, state: State<'_, AppState>) -> Result<(), String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.resolve_mistake(mistake_id)
}

#[tauri::command]
pub fn record_practice_xp(
    xp: i64,
    speech_inc: i64,
    secs: i64,
    state: State<'_, AppState>,
) -> Result<UserProfile, String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.record_practice_xp(xp, speech_inc, secs)
}

#[tauri::command]
pub fn claim_daily_quest(
    date_iso: String,
    quest_id: String,
    state: State<'_, AppState>,
) -> Result<(i64, UserProfile), String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.claim_daily_quest(&date_iso, &quest_id)
}

#[tauri::command]
pub fn claim_monthly_challenge(
    month_key: String,
    state: State<'_, AppState>,
) -> Result<(i64, UserProfile), String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.claim_monthly_challenge(&month_key)
}

#[tauri::command]
pub fn unlock_unit_jump(
    payload: UnlockUnitJumpPayload,
    state: State<'_, AppState>,
) -> Result<CompleteLessonResult, String> {
    check_text(&payload.course_id, 128)?;
    check_text_batch(&payload.lesson_ids_to_unlock, 2048, 192)?;
    check_lesson_data(&payload.vocab, &payload.mistakes)?;
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.unlock_unit_jump(
        &payload.course_id,
        payload.lesson_ids_to_unlock,
        payload.base_xp,
        payload.accuracy,
        payload.duration_secs,
        payload.vocab,
        payload.mistakes,
    )
}

#[tauri::command]
pub fn buy_shop_item(item_id: String, state: State<'_, AppState>) -> Result<UserProfile, String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.buy_shop_item(&item_id)
}

#[tauri::command]
pub fn get_local_league(state: State<'_, AppState>) -> Result<LocalLeagueState, String> {
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.get_local_league()
}

#[tauri::command]
pub async fn download_model(
    app: AppHandle,
    model_id: String,
    state: State<'_, AppState>,
) -> Result<Vec<SpeechModelStatus>, String> {
    let _operation = state.model_operations.lock().await;
    let speech = Arc::clone(&state.speech);
    let model = model_id.clone();
    let result = download_and_install_model(
        app,
        speech.models_dir.clone(),
        model_id.clone(),
        move || {
            speech.tts.invalidate_model(&model);
            speech.asr.invalidate_model(&model);
        },
    )
    .await;
    state.speech.tts.invalidate_model(&model_id);
    state.speech.asr.invalidate_model(&model_id);
    result?;
    Ok(list_models_status(&state.speech.models_dir))
}

#[tauri::command]
pub async fn import_local_model(
    model_id: String,
    path: String,
    state: State<'_, AppState>,
) -> Result<Vec<SpeechModelStatus>, String> {
    let _operation = state.model_operations.lock().await;
    state.speech.tts.invalidate_model(&model_id);
    state.speech.asr.invalidate_model(&model_id);
    let models_dir = state.speech.models_dir.clone();
    let mid = model_id.clone();
    let src = PathBuf::from(path);
    tokio::task::spawn_blocking(move || import_local_model_path(&models_dir, &mid, &src))
        .await
        .map_err(|e| e.to_string())??;
    state.speech.tts.invalidate_model(&model_id);
    state.speech.asr.invalidate_model(&model_id);
    Ok(list_models_status(&state.speech.models_dir))
}

#[tauri::command]
pub async fn delete_model(
    model_id: String,
    state: State<'_, AppState>,
) -> Result<Vec<SpeechModelStatus>, String> {
    let _operation = state.model_operations.lock().await;
    let speech = Arc::clone(&state.speech);
    tokio::task::spawn_blocking(move || {
        speech.tts.invalidate_model(&model_id);
        speech.asr.invalidate_model(&model_id);
        delete_installed_model(&speech.models_dir, &model_id)?;
        Ok(list_models_status(&speech.models_dir))
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn synthesize_speech(
    text: String,
    lang: String,
    model_id: Option<String>,
    voice_id: Option<i32>,
    speed: Option<f32>,
    num_steps: Option<i32>,
    state: State<'_, AppState>,
) -> Result<TtsSynthesisResult, String> {
    let (def_model, def_voice, def_speed, def_steps) = {
        let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
        let p = db.get_profile()?;
        (
            p.preferred_tts_model,
            p.preferred_tts_voice,
            p.preferred_tts_speed,
            p.preferred_tts_steps,
        )
    };

    let mid = model_id.unwrap_or(def_model);
    let vid = voice_id.unwrap_or(def_voice);
    let spd = speed.unwrap_or(def_speed);
    let stp = num_steps.unwrap_or(def_steps);
    let speech = Arc::clone(&state.speech);

    tokio::task::spawn_blocking(move || speech.tts.synthesize(&text, &lang, &mid, vid, spd, stp))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn prewarm_lesson_audio(
    phrases: Vec<String>,
    lang: String,
    state: State<'_, AppState>,
) -> Result<usize, String> {
    check_text_batch(&phrases, 120, 2048)?;
    check_text(&lang, 32)?;
    let (mid, vid, spd, stp) = {
        let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
        let p = db.get_profile()?;
        (
            p.preferred_tts_model,
            p.preferred_tts_voice,
            p.preferred_tts_speed,
            p.preferred_tts_steps,
        )
    };
    let speech = Arc::clone(&state.speech);
    tokio::task::spawn_blocking(move || {
        let mut warmed = 0usize;
        for phrase in phrases {
            if speech
                .tts
                .synthesize(&phrase, &lang, &mid, vid, spd, stp)
                .is_ok()
            {
                warmed += 1;
            } else {
                break;
            }
        }
        Ok(warmed)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub fn clear_audio_cache(state: State<'_, AppState>) -> Result<AudioCacheStats, String> {
    state.speech.tts.clear_cache()?;
    Ok(state.speech.tts.cache_stats())
}

#[tauri::command]
pub async fn evaluate_pronunciation(
    pcm_samples: Vec<f32>,
    sample_rate: u32,
    expected_text: String,
    accepted_answers: Option<Vec<String>>,
    lang: String,
    model_id: Option<String>,
    state: State<'_, AppState>,
) -> Result<PronunciationEvalResponse, String> {
    check_text(&expected_text, 2048)?;
    let alternatives = accepted_answers.unwrap_or_default();
    check_text_batch(&alternatives, 32, 2048)?;
    let def_asr = {
        let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
        db.get_profile()?.preferred_asr_model
    };
    let mid = model_id.unwrap_or(def_asr);
    let speech = Arc::clone(&state.speech);

    tokio::task::spawn_blocking(move || {
        let transcription = speech
            .asr
            .transcribe(&pcm_samples, sample_rate, &lang, &mid)?;
        let feedback = score_pronunciation(
            &expected_text,
            &alternatives,
            &transcription.text,
            transcription.audio_duration_sec,
        );
        Ok(PronunciationEvalResponse {
            feedback,
            transcription,
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn start_native_recording(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let speech = Arc::clone(&state.speech);
    tokio::task::spawn_blocking(move || speech.recorder.start(app))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn stop_native_recording(
    discard: Option<bool>,
    state: State<'_, AppState>,
) -> Result<NativeRecordingResult, String> {
    let speech = Arc::clone(&state.speech);
    tokio::task::spawn_blocking(move || speech.recorder.stop(discard.unwrap_or(false)))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
pub fn import_custom_course(
    json_str: String,
    state: State<'_, AppState>,
) -> Result<CourseSummary, String> {
    check_text(&json_str, MAX_COURSE_BYTES)?;
    let course = CourseRegistry::validate_course_json(&json_str)?;
    let summary = CourseRegistry::adaptive_import(course.clone()).to_summary(true);
    let db = state.db.lock().map_err(|_| "DB lock poisoned")?;
    db.import_custom_course(&course.id, &json_str)?;
    Ok(summary)
}

async fn save_json(app: &AppHandle, filename: String, content: String) -> Result<bool, String> {
    let (sender, receiver) = tokio::sync::oneshot::channel();
    app.dialog()
        .file()
        .set_file_name(filename)
        .add_filter("JSON", &["json"])
        .save_file(move |path| {
            let _ = sender.send(path);
        });
    let Some(selected) = receiver.await.map_err(|e| e.to_string())? else {
        return Ok(false);
    };
    let path = selected.into_path().map_err(|e| e.to_string())?;
    if !path
        .extension()
        .is_some_and(|ext| ext.eq_ignore_ascii_case("json"))
    {
        return Err("Select a .json file".into());
    }
    tokio::task::spawn_blocking(move || {
        use std::io::Write;
        let parent = path.parent().ok_or("Invalid export directory")?;
        let mut file = tempfile::NamedTempFile::new_in(parent).map_err(|e| e.to_string())?;
        file.write_all(content.as_bytes())
            .map_err(|e| e.to_string())?;
        file.as_file().sync_all().map_err(|e| e.to_string())?;
        file.persist(path).map_err(|e| e.to_string())?;
        Ok(true)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn export_backup_to_file(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<bool, String> {
    let backup = state
        .db
        .lock()
        .map_err(|_| "DB lock poisoned")?
        .export_backup()?;
    let content = serde_json::to_string_pretty(&backup).map_err(|e| e.to_string())?;
    save_json(
        &app,
        format!("openlingo-backup-{}.json", crate::db::today_iso()),
        content,
    )
    .await
}

#[tauri::command]
pub async fn export_course_template_to_file(app: AppHandle) -> Result<bool, String> {
    save_json(
        &app,
        "openlingo-custom-course-template.json".into(),
        include_str!("../courses/custom_course_template.json").into(),
    )
    .await
}

#[tauri::command]
pub fn import_full_backup(
    json_str: String,
    state: State<'_, AppState>,
) -> Result<UserProfile, String> {
    check_text(&json_str, MAX_BACKUP_BYTES)?;
    let backup: FullBackup =
        serde_json::from_str(&json_str).map_err(|e| format!("Invalid backup JSON: {e}"))?;
    let mut db = state
        .db
        .try_lock()
        .map_err(|_| "Database is busy; try restoring again")?;
    db.import_backup(backup)
}
