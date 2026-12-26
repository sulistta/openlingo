use super::catalog::{find_model_spec, model_files_present, SpeechModelSpec};
use bzip2::read::BzDecoder;
use futures_util::StreamExt;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::fs::{self, File, OpenOptions};
use std::io::{self, Read};
use std::path::{Component, Path, PathBuf};
use std::time::Duration;
use tar::Archive;
use tauri::{AppHandle, Emitter};
use tokio::io::AsyncWriteExt;

const MAX_FILES: usize = 4096;
const MAX_DEPTH: usize = 24;
const MAX_UNPACKED_BYTES: u64 = 2 * 1024 * 1024 * 1024;

#[derive(Debug, Clone, Serialize)]
pub struct ModelDownloadProgress {
    pub model_id: String,
    pub stage: String,
    pub downloaded_bytes: u64,
    pub total_bytes: u64,
    pub percent: f64,
    pub error: Option<String>,
}

fn model_path(models_dir: &Path, id: &str) -> Result<(SpeechModelSpec, PathBuf), String> {
    let spec = find_model_spec(id).ok_or_else(|| format!("Unknown model id: {id}"))?;
    fs::create_dir_all(models_dir).map_err(|e| e.to_string())?;
    let root = models_dir.canonicalize().map_err(|e| e.to_string())?;
    let destination = root.join(&spec.id);
    match fs::symlink_metadata(&destination) {
        Ok(metadata) if !metadata.is_dir() => Err("Model path is not a directory".into()),
        Ok(_) => Ok((spec, destination)),
        Err(error) if error.kind() == io::ErrorKind::NotFound => Ok((spec, destination)),
        Err(error) => Err(error.to_string()),
    }
}

fn copy_file(source: impl Read, target: &Path, size: u64) -> io::Result<()> {
    let mut file = OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(target)?;
    let copied = io::copy(&mut source.take(size + 1), &mut file)?;
    if copied != size {
        return Err(io::Error::new(
            io::ErrorKind::InvalidData,
            "Model file size differs from declared size",
        ));
    }
    Ok(())
}

fn account_file(total: &mut u64, size: u64) -> io::Result<()> {
    *total = total.saturating_add(size);
    if *total > MAX_UNPACKED_BYTES {
        return Err(io::Error::new(
            io::ErrorKind::InvalidData,
            "Model exceeds uncompressed size limit",
        ));
    }
    Ok(())
}

fn extract_tar_bz2(source: &Path, stage: &Path) -> io::Result<()> {
    // Limit decoded bytes as well as file sizes, including tar metadata and padding.
    let decoder = BzDecoder::new(File::open(source)?).take(MAX_UNPACKED_BYTES + 16 * 1024 * 1024);
    let mut archive = Archive::new(decoder);
    let mut total = 0;
    for (index, entry) in archive.entries()?.raw(true).enumerate() {
        let mut entry = entry?;
        let path = entry.path()?.into_owned();
        let kind = entry.header().entry_type();
        if index >= MAX_FILES
            || path.components().count() > MAX_DEPTH
            || path.components().any(|component| match component {
                Component::Normal(part) => part.to_string_lossy().contains(['\\', ':']),
                Component::CurDir => false,
                _ => true,
            })
            || (!kind.is_dir() && !kind.is_file())
        {
            return Err(io::Error::new(
                io::ErrorKind::InvalidData,
                "Unsupported model archive entry",
            ));
        }
        let target = stage.join(path);
        if kind.is_dir() {
            fs::create_dir_all(target)?;
        } else {
            let size = entry.size();
            account_file(&mut total, size)?;
            if let Some(parent) = target.parent() {
                fs::create_dir_all(parent)?;
            }
            copy_file(&mut entry, &target, size)?;
        }
    }
    Ok(())
}

fn copy_model_directory(source: &Path, stage: &Path) -> Result<(), String> {
    let mut total = 0;
    for (index, entry) in walkdir::WalkDir::new(source)
        .min_depth(1)
        .into_iter()
        .enumerate()
    {
        let entry = entry.map_err(|e| e.to_string())?;
        if index >= MAX_FILES || entry.depth() > MAX_DEPTH {
            return Err("Model directory exceeds file or depth limit".into());
        }
        let relative = entry
            .path()
            .strip_prefix(source)
            .map_err(|e| e.to_string())?;
        let target = stage.join(relative);
        if entry.file_type().is_dir() {
            fs::create_dir(&target).map_err(|e| e.to_string())?;
        } else if entry.file_type().is_file() {
            let size = entry.metadata().map_err(|e| e.to_string())?.len();
            account_file(&mut total, size).map_err(|e| e.to_string())?;
            let input = File::open(entry.path()).map_err(|e| e.to_string())?;
            copy_file(input, &target, size).map_err(|e| e.to_string())?;
        } else {
            return Err("Model directories may contain only files and folders".into());
        }
    }
    Ok(())
}

fn install_model(spec: &SpeechModelSpec, source: &Path, destination: &Path) -> Result<(), String> {
    let models_dir = destination.parent().ok_or("Missing model directory")?;
    let source_type = fs::symlink_metadata(source)
        .map_err(|e| e.to_string())?
        .file_type();
    let source = source.canonicalize().map_err(|e| e.to_string())?;
    if source.starts_with(destination) || models_dir.starts_with(&source) {
        return Err("Select a source outside the installed model".into());
    }

    let temporary = tempfile::tempdir_in(models_dir).map_err(|e| e.to_string())?;
    let stage = temporary.path().join("model");
    fs::create_dir(&stage).map_err(|e| e.to_string())?;
    let payload = if source_type.is_dir() {
        copy_model_directory(&source, &stage)?;
        stage
    } else if source_type.is_file() {
        extract_tar_bz2(&source, &stage).map_err(|e| e.to_string())?;
        let mut entries = fs::read_dir(&stage).map_err(|e| e.to_string())?;
        match (entries.next(), entries.next()) {
            (Some(Ok(entry)), None) if entry.file_type().map_err(|e| e.to_string())?.is_dir() => {
                entry.path()
            }
            _ => stage,
        }
    } else {
        return Err("Select a model directory or a .tar.bz2 archive".into());
    };
    if !model_files_present(spec, &payload) {
        return Err("Model files are missing or do not match the selected model type".into());
    }

    let previous = temporary.path().join("previous");
    let had_previous = destination.is_dir();
    if had_previous {
        fs::rename(destination, &previous).map_err(|e| e.to_string())?;
    }
    if let Err(error) = fs::rename(payload, destination) {
        if had_previous {
            if let Err(restore_error) = fs::rename(&previous, destination) {
                let path = temporary.keep();
                return Err(format!(
                    "{error}; could not restore model ({restore_error}); previous files at {}",
                    path.display()
                ));
            }
        }
        return Err(error.to_string());
    }
    Ok(())
}

pub async fn download_and_install_model(
    app: AppHandle,
    models_dir: PathBuf,
    model_id: String,
    before_install: impl FnOnce() + Send + 'static,
) -> Result<(), String> {
    let (spec, destination) = model_path(&models_dir, &model_id)?;
    let total_bytes = spec.archive_bytes;
    let emit = |stage: &str, downloaded_bytes: u64, percent: f64, error: Option<String>| {
        let _ = app.emit(
            "model-download-progress",
            ModelDownloadProgress {
                model_id: model_id.clone(),
                stage: stage.into(),
                downloaded_bytes,
                total_bytes,
                percent,
                error,
            },
        );
    };
    emit("downloading", 0, 0.0, None);
    let result: Result<(), String> = async {
        let client = reqwest::Client::builder()
            .user_agent("OpenLingo/0.1")
            .connect_timeout(Duration::from_secs(15))
            .read_timeout(Duration::from_secs(30))
            .timeout(Duration::from_secs(1800))
            .https_only(true)
            .build()
            .map_err(|e| e.to_string())?;
        let response = client
            .get(&spec.download_url)
            .send()
            .await
            .and_then(reqwest::Response::error_for_status)
            .map_err(|e| e.to_string())?;
        if response
            .content_length()
            .is_some_and(|length| length != total_bytes)
        {
            return Err("Model download size does not match catalog".into());
        }

        let temporary = tempfile::NamedTempFile::new_in(&models_dir).map_err(|e| e.to_string())?;
        let mut file = tokio::fs::File::from_std(temporary.reopen().map_err(|e| e.to_string())?);
        let mut stream = response.bytes_stream();
        let mut digest = Sha256::new();
        let mut downloaded = 0;
        let mut last_percent = 0.0;
        while let Some(chunk) = stream.next().await {
            let chunk = chunk.map_err(|e| e.to_string())?;
            downloaded += chunk.len() as u64;
            if downloaded > total_bytes {
                return Err("Model download exceeds catalog size".into());
            }
            digest.update(&chunk);
            file.write_all(&chunk).await.map_err(|e| e.to_string())?;
            let percent = (downloaded as f64 / total_bytes as f64 * 100.0).min(99.5);
            if percent - last_percent >= 1.5 {
                emit("downloading", downloaded, percent, None);
                last_percent = percent;
            }
        }
        file.flush().await.map_err(|e| e.to_string())?;
        drop(file);
        if downloaded != total_bytes || hex::encode(digest.finalize()) != spec.archive_sha256 {
            return Err("Model download failed size or SHA-256 verification".into());
        }

        emit("extracting", downloaded, 99.5, None);
        tokio::task::spawn_blocking(move || {
            before_install();
            install_model(&spec, temporary.path(), &destination)
        })
        .await
        .map_err(|e| e.to_string())?
    }
    .await;
    match &result {
        Ok(()) => emit("ready", total_bytes, 100.0, None),
        Err(error) => emit("error", 0, 0.0, Some(error.clone())),
    }
    result
}

pub fn import_local_model_path(
    models_dir: &Path,
    model_id: &str,
    source: &Path,
) -> Result<(), String> {
    let (spec, destination) = model_path(models_dir, model_id)?;
    install_model(&spec, source, &destination)
}

pub fn delete_installed_model(models_dir: &Path, model_id: &str) -> Result<(), String> {
    let (_, destination) = model_path(models_dir, model_id)?;
    match fs::remove_dir_all(destination) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(()),
        Err(error) => Err(format!("Failed removing model directory: {error}")),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use bzip2::{write::BzEncoder, Compression};

    #[test]
    fn model_operations_reject_unknown_ids_and_overlap() {
        let temp = tempfile::tempdir().unwrap();
        assert!(delete_installed_model(temp.path(), "invalid-model").is_err());
        let destination = temp.path().join("supertonic-3-int8");
        fs::create_dir(&destination).unwrap();
        fs::write(destination.join("keep.txt"), "existing").unwrap();
        assert!(import_local_model_path(temp.path(), "supertonic-3-int8", &destination).is_err());
        assert_eq!(
            fs::read_to_string(destination.join("keep.txt")).unwrap(),
            "existing"
        );
    }

    #[test]
    fn incomplete_model_never_replaces_existing_installation() {
        let temp = tempfile::tempdir().unwrap();
        let models = temp.path().join("models");
        let destination = models.join("supertonic-3-int8");
        let source = temp.path().join("incomplete");
        fs::create_dir_all(&destination).unwrap();
        fs::write(destination.join("keep.txt"), "existing").unwrap();
        fs::create_dir(&source).unwrap();
        fs::write(source.join("vocoder.onnx"), "fixture").unwrap();
        assert!(import_local_model_path(&models, "supertonic-3-int8", &source).is_err());
        assert_eq!(
            fs::read_to_string(destination.join("keep.txt")).unwrap(),
            "existing"
        );
    }

    #[test]
    fn extraction_requires_regular_files_and_directories() {
        let temp = tempfile::tempdir().unwrap();
        let archive = temp.path().join("fixture.tar.bz2");
        let stage = temp.path().join("stage");
        fs::create_dir(&stage).unwrap();
        let encoder = BzEncoder::new(File::create(&archive).unwrap(), Compression::fast());
        let mut builder = tar::Builder::new(encoder);
        let mut header = tar::Header::new_gnu();
        header.set_entry_type(tar::EntryType::Symlink);
        header.set_mode(0o644);
        header.set_size(0);
        builder
            .append_link(&mut header, "model-link", "regular-model")
            .unwrap();
        builder.into_inner().unwrap().finish().unwrap();
        assert!(extract_tar_bz2(&archive, &stage).is_err());
        assert_eq!(fs::read_dir(&stage).unwrap().count(), 0);
    }
}
