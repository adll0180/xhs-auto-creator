use serde::{Deserialize, Serialize};
use tauri::command;
use std::path::Path;
use dirs;

#[derive(Serialize, Deserialize)]
pub struct FileInfo {
    pub name: String,
    pub path: String,
    pub size: u64,
    pub is_dir: bool,
    pub extension: Option<String>,
}

#[derive(Serialize, Deserialize)]
pub struct SaveImageResult {
    pub success: bool,
    pub path: Option<String>,
    pub error: Option<String>,
}

/// 选择图片文件
#[command]
pub async fn select_image() -> Result<Option<String>, String> {
    // 使用 tauri 的 dialog API 需要添加特性
    // 这里简化处理，返回空
    Ok(None)
}

/// 保存图片到应用目录
#[command]
pub async fn save_image(
    image_data: Vec<u8>,
    file_name: String,
) -> Result<SaveImageResult, String> {
    let app_dir = get_app_data_dir()?;
    let images_dir = app_dir.join("images");

    // 创建目录
    tokio::fs::create_dir_all(&images_dir)
        .await
        .map_err(|e| format!("创建目录失败: {}", e))?;

    let file_path = images_dir.join(&file_name);

    // 写入文件
    tokio::fs::write(&file_path, image_data)
        .await
        .map_err(|e| format!("写入文件失败: {}", e))?;

    Ok(SaveImageResult {
        success: true,
        path: Some(file_path.to_string_lossy().to_string()),
        error: None,
    })
}

/// 保存多个图片
#[command]
pub async fn save_images(image_paths: Vec<String>) -> Result<Vec<String>, String> {
    let mut saved_paths = Vec::new();

    for path in image_paths {
        if let Ok(data) = tokio::fs::read(&path).await {
            let file_name = Path::new(&path)
                .file_name()
                .and_then(|n| n.to_str())
                .unwrap_or("image.jpg")
                .to_string();

            if let Ok(result) = save_image(data, file_name).await {
                if let Some(saved_path) = result.path {
                    saved_paths.push(saved_path);
                }
            }
        }
    }

    Ok(saved_paths)
}

/// 获取应用数据目录
#[command]
pub fn get_app_data_dir() -> Result<std::path::PathBuf, String> {
    let home = dirs::data_dir()
        .ok_or_else(|| "无法获取数据目录".to_string())?;
    Ok(home.join("xhs-auto-creator"))
}

/// 获取应用日志目录
#[command]
pub fn get_logs_dir() -> Result<std::path::PathBuf, String> {
    let app_dir = get_app_data_dir()?;
    Ok(app_dir.join("logs"))
}

/// 列出目录内容
#[command]
pub async fn list_directory(path: String) -> Result<Vec<FileInfo>, String> {
    let mut files = Vec::new();

    let mut entries = tokio::fs::read_dir(&path)
        .await
        .map_err(|e| format!("读取目录失败: {}", e))?;

    while let Some(entry) = entries.next_entry()
        .await
        .map_err(|e| format!("读取条目失败: {}", e))?
    {
        let metadata = entry.metadata()
            .await
            .map_err(|e| format!("获取元数据失败: {}", e))?;

        let name = entry.file_name().to_string_lossy().to_string();
        let path = entry.path().to_string_lossy().to_string();
        let extension = entry.path()
            .extension()
            .and_then(|e| e.to_str())
            .map(|e| e.to_lowercase());

        files.push(FileInfo {
            name,
            path,
            size: metadata.len(),
            is_dir: metadata.is_dir(),
            extension,
        });
    }

    Ok(files)
}

/// 删除文件
#[command]
pub async fn delete_file(path: String) -> Result<bool, String> {
    tokio::fs::remove_file(&path)
        .await
        .map_err(|e| format!("删除文件失败: {}", e))?;
    Ok(true)
}

/// 读取文本文件
#[command]
pub async fn read_text_file(path: String) -> Result<String, String> {
    tokio::fs::read_to_string(&path)
        .await
        .map_err(|e| format!("读取文件失败: {}", e))
}

/// 写入文本文件
#[command]
pub async fn write_text_file(path: String, content: String) -> Result<bool, String> {
    tokio::fs::write(&path, content)
        .await
        .map_err(|e| format!("写入文件失败: {}", e))?;
    Ok(true)
}

/// 创建目录
#[command]
pub async fn create_directory(path: String) -> Result<bool, String> {
    tokio::fs::create_dir_all(&path)
        .await
        .map_err(|e| format!("创建目录失败: {}", e))?;
    Ok(true)
}
