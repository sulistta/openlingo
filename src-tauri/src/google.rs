//! The single Google AI Studio key and HTTP plumbing shared by lessons and speech.
use crate::commands::AppState;
use std::time::Duration;
use tauri::State;

pub const API: &str = "https://generativelanguage.googleapis.com/v1beta";
// Also the credential-store account, so keys saved for this endpoint keep working.
pub const CHAT_API: &str = "https://generativelanguage.googleapis.com/v1beta/openai";

pub fn client(timeout_secs: u64) -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .timeout(Duration::from_secs(timeout_secs))
        .redirect(reqwest::redirect::Policy::none())
        .build()
        .map_err(|_| "google_connection".into())
}

/// Sends a request and returns its JSON, or a `google_*` code the interface can explain.
pub async fn send(request: reqwest::RequestBuilder) -> Result<serde_json::Value, String> {
    let mut response = request.send().await.map_err(|_| "google_connection")?;
    let status = response.status().as_u16();
    let mut data = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(|_| "google_connection")? {
        if data.len() + chunk.len() > 1024 * 1024 {
            return Err("google_service".into());
        }
        data.extend_from_slice(&chunk);
    }
    if status != 200 {
        return Err(error_code(status, &String::from_utf8_lossy(&data)).into());
    }
    serde_json::from_slice(&data).map_err(|_| "google_service".into())
}

fn error_code(status: u16, body: &str) -> &'static str {
    match status {
        401 | 403 => "google_key_rejected",
        400 if body.contains("API_KEY_INVALID") || body.contains("API key not valid") => {
            "google_key_rejected"
        }
        429 => "google_quota",
        _ => "google_service",
    }
}

fn validate_key(key: &str) -> Result<(), String> {
    if key.len() > 4096 || !key.bytes().all(|b| b.is_ascii_graphic()) {
        return Err("invalid_key".into());
    }
    Ok(())
}

#[cfg(desktop)]
fn entry() -> Result<keyring::Entry, String> {
    use sha2::{Digest, Sha256};
    let id = hex::encode(Sha256::digest(CHAT_API.as_bytes()));
    keyring::Entry::new("org.openlingo.app", &id).map_err(|_| "credential_store".into())
}

#[cfg(desktop)]
fn load_key() -> Result<String, String> {
    entry()?
        .get_password()
        .map_err(|_| "credential_store".into())
}

#[cfg(desktop)]
fn store_key(key: &str) -> Result<(), String> {
    let entry = entry()?;
    let result = if key.is_empty() {
        match entry.delete_credential() {
            Err(keyring::Error::NoEntry) => Ok(()),
            result => result,
        }
    } else {
        entry.set_password(key)
    };
    result.map_err(|_| "credential_store".into())
}

#[cfg(mobile)]
static SESSION: std::sync::Mutex<String> = std::sync::Mutex::new(String::new());

#[cfg(mobile)]
fn load_key() -> Result<String, String> {
    SESSION
        .lock()
        .map(|key| key.clone())
        .map_err(|_| "credential_store".into())
}

#[cfg(mobile)]
fn store_key(key: &str) -> Result<(), String> {
    *SESSION.lock().map_err(|_| "credential_store")? = key.to_owned();
    Ok(())
}

pub fn key(state: &AppState) -> Result<String, String> {
    let saved = state
        .db
        .lock()
        .map_err(|_| "Database unavailable")?
        .google_key_saved()?;
    if !saved {
        return Err("google_key_missing".into());
    }
    load_key()
}

/// Checks a key against the model list, which spends no generation quota, then saves it.
/// An empty key removes the saved one.
#[tauri::command]
pub async fn save_google_key(key: String, state: State<'_, AppState>) -> Result<(), String> {
    validate_key(&key)?;
    if !key.is_empty() {
        let request = client(15)?
            .get(format!("{API}/models?pageSize=1"))
            .header("x-goog-api-key", &key);
        send(request).await?;
    }
    store_key(&key)?;
    state
        .db
        .lock()
        .map_err(|_| "Database unavailable")?
        .set_google_key_saved(!key.is_empty())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn service_errors_map_to_actionable_codes() {
        assert_eq!(
            error_code(400, r#"{"reason":"API_KEY_INVALID"}"#),
            "google_key_rejected"
        );
        assert_eq!(error_code(400, "bad request"), "google_service");
        assert_eq!(error_code(403, ""), "google_key_rejected");
        assert_eq!(error_code(429, ""), "google_quota");
        assert_eq!(error_code(503, ""), "google_service");
    }

    #[test]
    fn keys_reject_spaces_and_control_characters() {
        assert!(validate_key("AIza-valid_key").is_ok());
        assert!(validate_key("two words").is_err());
        assert!(validate_key("line\nbreak").is_err());
    }
}
