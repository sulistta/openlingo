pub mod commands;
pub mod courses;
pub mod db;
pub mod fsrs;
mod provider;
pub mod speech;
mod tutor;

use commands::AppState;
use courses::CourseRegistry;
use db::Db;
use speech::SpeechManager;
use std::fs;
use std::sync::{Arc, Mutex};
use tauri::webview::{PermissionKind, PermissionResponse};
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .on_permission_request(|webview, kind| match kind {
            PermissionKind::Microphone => {
                let trusted = webview.label() == "main"
                    && webview.url().is_ok_and(|url| {
                        let app_origin = matches!(
                            (url.scheme(), url.host_str(), url.port()),
                            ("tauri", Some("localhost"), None)
                                | ("http", Some("tauri.localhost"), None)
                        );
                        let dev_origin = tauri::is_dev()
                            && webview
                                .config()
                                .build
                                .dev_url
                                .as_ref()
                                .is_some_and(|dev| url.origin() == dev.origin());
                        app_origin || dev_origin
                    });
                if trusted {
                    PermissionResponse::Allow
                } else {
                    PermissionResponse::Deny
                }
            }
            _ => PermissionResponse::Default,
        })
        .setup(|app| {
            #[cfg(target_os = "linux")]
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.with_webview(|wv| {
                    use webkit2gtk::{SettingsExt, WebViewExt};
                    if let Some(settings) = wv.inner().settings() {
                        settings.set_enable_media_stream(true);
                        settings.set_enable_webrtc(true);
                        settings.set_enable_media(true);
                        settings.set_media_playback_requires_user_gesture(false);
                    }
                });
            }

            let data_dir = app.path().app_data_dir()?;
            fs::create_dir_all(&data_dir)?;

            let models_dir = data_dir.join("models");
            let audio_cache_dir = data_dir.join("audio_cache");
            fs::create_dir_all(&models_dir)?;
            fs::create_dir_all(&audio_cache_dir)?;

            let db_path = data_dir.join("openlingo.db");
            let db = Db::open(&db_path).map_err(std::io::Error::other)?;
            #[cfg(mobile)]
            {
                let mut settings = db.provider().map_err(std::io::Error::other)?;
                if settings.has_key {
                    settings.has_key = false;
                    db.save_provider(&settings).map_err(std::io::Error::other)?;
                }
            }
            let courses = CourseRegistry::load_builtins().map_err(std::io::Error::other)?;
            let speech = Arc::new(SpeechManager::new(models_dir, audio_cache_dir));

            app.manage(AppState {
                db: Mutex::new(db),
                speech,
                courses,
                tutor_lock: tokio::sync::Mutex::new(()),
                model_operations: tokio::sync::Mutex::new(()),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            tutor::prepare_lesson,
            tutor::generate_deck,
            tutor::set_learning_goal,
            tutor::finish_game,
            provider::save_provider,
            provider::provider_models,
            commands::get_bootstrap_state,
            commands::set_active_course,
            commands::update_profile_settings,
            commands::complete_lesson,
            commands::complete_story,
            commands::claim_chest,
            commands::consume_heart,
            commands::refill_hearts_practice,
            commands::grade_text_answer,
            commands::get_fsrs_due_cards,
            commands::get_all_vocab,
            commands::submit_fsrs_review,
            commands::get_mistakes,
            commands::resolve_mistake,
            commands::record_practice_xp,
            commands::claim_daily_quest,
            commands::claim_monthly_challenge,
            commands::unlock_unit_jump,
            commands::buy_shop_item,
            commands::get_local_league,
            commands::download_model,
            commands::import_local_model,
            commands::delete_model,
            commands::synthesize_speech,
            commands::prewarm_lesson_audio,
            commands::clear_audio_cache,
            commands::evaluate_pronunciation,
            commands::start_native_recording,
            commands::stop_native_recording,
            commands::import_custom_course,
            commands::export_backup_to_file,
            commands::export_course_template_to_file,
            commands::import_full_backup,
        ])
        .build(tauri::generate_context!())
        .expect("error while initializing OpenLingo Tauri application")
        .run(|app, event| {
            if matches!(event, tauri::RunEvent::Exit) {
                let _ = app.state::<AppState>().speech.recorder.stop(true);
            }
        });
}
