#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;
use std::path::PathBuf;

const STATS_FOLDER: &str = "stats";

#[tauri::command]
fn get_stats(search_path: Option<String>) -> Result<Vec<serde_json::Value>, String> {
    let search_dirs: Vec<PathBuf> = match search_path {
        Some(p) => vec![PathBuf::from(p)],
        None => {
            let cwd = std::env::current_dir().unwrap_or_default();
            let parent = cwd.parent().map(|p| p.to_path_buf()).unwrap_or_default();
            vec![
                cwd.join(STATS_FOLDER),
                parent.join(STATS_FOLDER),
            ]
        }
    };

    let mut all_batches: Vec<serde_json::Value> = Vec::new();

    for dir in search_dirs {
        if !dir.exists() {
            continue;
        }
        let entries = match fs::read_dir(&dir) {
            Ok(e) => e,
            Err(_) => continue,
        };

        let mut files: Vec<_> = entries
            .filter_map(|e| e.ok())
            .filter(|e| {
                e.path()
                    .file_name()
                    .and_then(|n| n.to_str())
                    .map(|n| n.starts_with("key_stats_") && n.ends_with(".json"))
                    .unwrap_or(false)
            })
            .collect();
        files.sort_by(|a, b| a.path().file_name().cmp(&b.path().file_name()));

        for entry in files {
            let content = fs::read_to_string(entry.path())
                .map_err(|e| format!("Failed to read file: {}", e))?;
            let batches: Vec<serde_json::Value> = content
                .lines()
                .filter(|l| !l.trim().is_empty())
                .filter_map(|l| serde_json::from_str(l).ok())
                .collect();
            all_batches.extend(batches);
        }
        if !files.is_empty() {
            break;
        }
    }

    all_batches.sort_by(|a, b| {
        let t1 = a.get("batch_start").and_then(|v| v.as_str()).unwrap_or("");
        let t2 = b.get("batch_start").and_then(|v| v.as_str()).unwrap_or("");
        t1.cmp(t2)
    });

    Ok(all_batches)
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_stats])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
