use tauri::State;
use std::sync::Arc;
use tokio::sync::Mutex;
use crate::AppState;
use serde::{Deserialize, Serialize};
use super::ApiResponse;

#[derive(Serialize, Deserialize)]
pub struct NoteDetail {
    pub id: i64,
    pub title: String,
    pub content: String,
    pub tags: Vec<String>,
    pub images: Vec<String>,
    pub status: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Serialize, Deserialize)]
pub struct CreateNoteRequest {
    pub title: String,
    pub content: String,
    pub tags: Vec<String>,
    pub images: Vec<String>,
}

#[derive(Serialize, Deserialize)]
pub struct UpdateNoteRequest {
    pub id: i64,
    pub title: Option<String>,
    pub content: Option<String>,
    pub tags: Option<Vec<String>>,
    pub images: Option<Vec<String>>,
}

#[derive(Serialize, Deserialize)]
pub struct DeleteNoteRequest {
    pub id: i64,
}

/// 获取笔记详情
#[tauri::command]
pub async fn get_note_detail(
    id: i64,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<NoteDetail>, String> {
    // TODO: 从数据库读取
    let note = NoteDetail {
        id,
        title: "示例笔记".to_string(),
        content: "示例内容".to_string(),
        tags: vec![],
        images: vec![],
        status: "draft".to_string(),
        created_at: chrono::Local::now().to_rfc3339(),
        updated_at: chrono::Local::now().to_rfc3339(),
    };
    Ok(ApiResponse::success(note))
}

/// 创建新笔记
#[tauri::command]
pub async fn create_note(
    request: CreateNoteRequest,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<NoteDetail>, String> {
    // TODO: 保存到数据库
    let note = NoteDetail {
        id: 1,
        title: request.title,
        content: request.content,
        tags: request.tags,
        images: request.images,
        status: "draft".to_string(),
        created_at: chrono::Local::now().to_rfc3339(),
        updated_at: chrono::Local::now().to_rfc3339(),
    };
    Ok(ApiResponse::success(note))
}

/// 更新笔记
#[tauri::command]
pub async fn update_note(
    request: UpdateNoteRequest,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<NoteDetail>, String> {
    // TODO: 更新数据库
    let note = NoteDetail {
        id: request.id,
        title: request.title.unwrap_or_else(|| "示例笔记".to_string()),
        content: request.content.unwrap_or_else(|| "示例内容".to_string()),
        tags: request.tags.unwrap_or_default(),
        images: request.images.unwrap_or_default(),
        status: "draft".to_string(),
        created_at: chrono::Local::now().to_rfc3339(),
        updated_at: chrono::Local::now().to_rfc3339(),
    };
    Ok(ApiResponse::success(note))
}

/// 删除笔记
#[tauri::command]
pub async fn delete_note(
    request: DeleteNoteRequest,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<bool>, String> {
    // TODO: 从数据库删除
    Ok(ApiResponse::success(true))
}

/// 批量删除笔记
#[tauri::command]
pub async fn batch_delete_notes(
    ids: Vec<i64>,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<bool>, String> {
    // TODO: 批量删除
    Ok(ApiResponse::success(true))
}

/// 更新笔记状态
#[tauri::command]
pub async fn update_note_status(
    id: i64,
    status: String,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<bool>, String> {
    // TODO: 更新数据库
    Ok(ApiResponse::success(true))
}

/// 复制笔记
#[tauri::command]
pub async fn duplicate_note(
    id: i64,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<NoteDetail>, String> {
    // TODO: 复制笔记
    let note = NoteDetail {
        id: 2,
        title: "复制笔记".to_string(),
        content: "复制的内容".to_string(),
        tags: vec![],
        images: vec![],
        status: "draft".to_string(),
        created_at: chrono::Local::now().to_rfc3339(),
        updated_at: chrono::Local::now().to_rfc3339(),
    };
    Ok(ApiResponse::success(note))
}
