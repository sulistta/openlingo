use crate::commands::AppState;
use serde::{Deserialize, Serialize};
use std::time::Duration;
use tauri::State;

#[derive(Clone, Default, Serialize, Deserialize)]
pub struct Settings {
    pub base_url: String,
    pub model: String,
    pub has_key: bool,
}

#[derive(Deserialize)]
pub struct Input {
    base_url: String,
    model: String,
    // None preserves the current key only for the exact same endpoint.
    api_key: Option<String>,
}

impl Input {
    fn settings(&self, current: &Settings) -> Result<Settings, String> {
        let base_url = self.base_url.trim().trim_end_matches('/').to_string();
        let model = self.model.trim().to_string();
        if base_url.len() > 2048 || model.len() > 256 || model.chars().any(char::is_control) {
            return Err("invalid_provider".into());
        }
        endpoint(&base_url, "models")?;
        let has_key = match &self.api_key {
            Some(key) => {
                if key.len() > 4096 || !key.bytes().all(|b| b.is_ascii_graphic()) {
                    return Err("invalid_key".into());
                }
                !key.is_empty()
            }
            None => current.has_key && current.base_url == base_url,
        };
        Ok(Settings {
            base_url,
            model,
            has_key,
        })
    }
}

pub fn endpoint(base: &str, path: &str) -> Result<reqwest::Url, String> {
    let url = reqwest::Url::parse(&format!("{}/{path}", base.trim_end_matches('/')))
        .map_err(|_| "invalid_provider")?;
    if url.query().is_some()
        || url.fragment().is_some()
        || !url.username().is_empty()
        || url.password().is_some()
        || !(url.scheme() == "https"
            || (url.scheme() == "http"
                && matches!(url.host_str(), Some("localhost" | "127.0.0.1" | "[::1]"))))
    {
        return Err("invalid_provider".into());
    }
    Ok(url)
}

#[cfg(desktop)]
fn entry(base: &str) -> Result<keyring::Entry, String> {
    use sha2::{Digest, Sha256};
    let id = hex::encode(Sha256::digest(base.as_bytes()));
    keyring::Entry::new("org.openlingo.app", &id).map_err(|_| "credential_store".into())
}

#[cfg(desktop)]
fn store_key(base: &str, key: Option<&str>) -> Result<(), String> {
    let entry = entry(base)?;
    match key {
        Some(value) => entry.set_password(value),
        None => match entry.delete_credential() {
            Err(keyring::Error::NoEntry) => Ok(()),
            result => result,
        },
    }
    .map_err(|_| "credential_store".into())
}

#[cfg(mobile)]
fn store_key(base: &str, key: Option<&str>) -> Result<(), String> {
    let mut session = SESSION.lock().map_err(|_| "credential_store")?;
    if key.is_some() || session.as_ref().is_some_and(|(url, _)| url == base) {
        *session = key.map(|s| (base.to_owned(), s.to_owned()));
    }
    Ok(())
}

#[cfg(mobile)]
static SESSION: std::sync::Mutex<Option<(String, String)>> = std::sync::Mutex::new(None);

impl Settings {
    pub fn key(&self) -> Result<String, String> {
        if !self.has_key {
            return Ok(String::new());
        }
        #[cfg(desktop)]
        {
            entry(&self.base_url)?
                .get_password()
                .map_err(|_| "credential_store".into())
        }
        #[cfg(mobile)]
        {
            SESSION
                .lock()
                .map_err(|_| "credential_store")?
                .as_ref()
                .filter(|(base, _)| base == &self.base_url)
                .map(|(_, value)| value.clone())
                .ok_or_else(|| "credential_store".into())
        }
    }
}

fn current(state: &AppState) -> Result<Settings, String> {
    state
        .db
        .lock()
        .map_err(|_| "Database unavailable")?
        .provider()
}

#[tauri::command]
pub async fn save_provider(input: Input, state: State<'_, AppState>) -> Result<(), String> {
    let _guard = state.tutor_lock.lock().await;
    let old = current(&state)?;
    let next = input.settings(&old)?;
    if next.model.is_empty() {
        return Err("missing_model".into());
    }
    if let Some(key) = input.api_key.filter(|k| !k.is_empty()) {
        store_key(&next.base_url, Some(&key))?;
    }
    if old.has_key && (!next.has_key || next.base_url != old.base_url) {
        store_key(&old.base_url, None)?;
    }
    state
        .db
        .lock()
        .map_err(|_| "Database unavailable")?
        .save_provider(&next)
}

#[tauri::command]
pub async fn provider_models(
    input: Input,
    state: State<'_, AppState>,
) -> Result<Vec<String>, String> {
    let next = input.settings(&current(&state)?)?;
    let key = match input.api_key {
        Some(key) => key,
        None => next.key()?,
    };
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(15))
        .redirect(reqwest::redirect::Policy::none())
        .build()
        .map_err(|_| "connection")?;
    let mut request = client.get(endpoint(&next.base_url, "models")?);
    if !key.is_empty() {
        request = request.bearer_auth(key);
    }
    let mut response = request.send().await.map_err(|_| "connection")?;
    if !response.status().is_success() {
        return Err(format!("HTTP {}", response.status()));
    }
    let mut data = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(|_| "connection")? {
        if data.len() + chunk.len() > 4 * 1024 * 1024 {
            return Err("invalid_models".into());
        }
        data.extend_from_slice(&chunk);
    }
    parse_models(&data)
}

fn parse_models(data: &[u8]) -> Result<Vec<String>, String> {
    let json: serde_json::Value = serde_json::from_slice(data).map_err(|_| "invalid_models")?;
    let mut models: Vec<_> = json["data"]
        .as_array()
        .ok_or("invalid_models")?
        .iter()
        .filter_map(|m| m["id"].as_str())
        .filter(|id| !id.trim().is_empty() && id.len() <= 256)
        .map(str::to_owned)
        .collect();
    models.sort();
    models.dedup();
    if models.is_empty() {
        return Err("invalid_models".into());
    }
    Ok(models)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn keys_never_follow_a_changed_endpoint() {
        let old = Settings {
            base_url: "https://example.org/v1".into(),
            model: "original".into(),
            has_key: true,
        };
        let mut input = Input {
            base_url: "https://example.org/v1/".into(),
            model: "new".into(),
            api_key: None,
        };
        assert!(input.settings(&old).unwrap().has_key);
        input.base_url = "https://other.example/v1".into();
        assert!(!input.settings(&old).unwrap().has_key);
        input.base_url = "https://user:pass@example.org/v1".into();
        assert!(input.settings(&old).is_err());
    }
    #[test]
    fn model_list_and_device_local_preferences() {
        assert_eq!(
            parse_models(br#"{"data":[{"id":"b"},{"id":"a"},{"id":"b"}]}"#).unwrap(),
            vec!["a", "b"]
        );
        assert!(parse_models(br#"{"data":[]}"#).is_err());
        let db = crate::db::Db::open_in_memory().unwrap();
        let settings = Settings {
            base_url: "http://localhost:1234/v1".into(),
            model: "private-model-id".into(),
            has_key: false,
        };
        db.save_provider(&settings).unwrap();
        assert_eq!(db.provider().unwrap().model, settings.model);
        assert!(!serde_json::to_string(&db.export_backup().unwrap())
            .unwrap()
            .contains("private-model-id"));
    }
}
