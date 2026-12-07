use flate2::read::GzDecoder;
use std::io::Read;
use std::time::Duration;

const LIMIT: usize = 32 * 1024 * 1024;

#[derive(serde::Serialize)]
pub struct LiveDocument {
    body: String,
    url: String,
}

#[tauri::command]
pub async fn live_tv_document(url: String) -> Result<LiveDocument, String> {
    let url = url::Url::parse(&url).map_err(|_| "Invalid provider URL.")?;
    if !matches!(url.scheme(), "http" | "https") {
        return Err("Use an HTTP or HTTPS URL.".into());
    }
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(45))
        .user_agent("VLC/3.0.0 LibVLC/3.0.0")
        .build()
        .map_err(|_| "Could not initialize provider connection.")?;
    let mut response = client
        .get(url)
        .send()
        .await
        .map_err(|_| "Provider connection failed.")?;
    if !response.status().is_success() {
        return Err(format!(
            "Provider returned HTTP {}.",
            response.status().as_u16()
        ));
    }
    let url = response.url().to_string();
    let mut bytes = Vec::new();
    while let Some(chunk) = response
        .chunk()
        .await
        .map_err(|_| "Incomplete provider response.")?
    {
        if bytes.len() + chunk.len() > LIMIT {
            return Err("Provider document exceeds 32 MiB.".into());
        }
        bytes.extend_from_slice(&chunk);
    }
    if bytes.starts_with(&[0x1f, 0x8b]) {
        let mut decoded = Vec::new();
        GzDecoder::new(bytes.as_slice())
            .take(LIMIT as u64 + 1)
            .read_to_end(&mut decoded)
            .map_err(|_| "Invalid compressed guide.")?;
        if decoded.len() > LIMIT {
            return Err("Decoded guide exceeds 32 MiB.".into());
        }
        bytes = decoded;
    }
    Ok(LiveDocument {
        body: String::from_utf8_lossy(&bytes).into_owned(),
        url,
    })
}
