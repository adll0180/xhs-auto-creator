use tauri::State;
use std::sync::Arc;
use tokio::sync::Mutex;
use crate::AppState;
use super::*;
use reqwest;

/// 发布笔记到小红书
#[tauri::command]
pub async fn publish_note(
    request: PublishNoteRequest,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<PublishResult>, String> {
    println!("开始发布笔记: {:?}", request);

    let state_guard = state.lock().await;

    // 获取笔记内容
    let note = sqlx::query_as::<_, (String, String, String)>(
        "SELECT title, content, tags FROM generated_notes WHERE id = ?1"
    )
    .bind(request.note_id)
    .fetch_one(state_guard.db.pool())
    .await
    .map_err(|e| format!("获取笔记失败: {}", e))?;

    let (title, content, tags_json) = note;
    let tags: Vec<String> = serde_json::from_str(&tags_json).unwrap_or_default();

    // 调用 Python 爬虫服务发布
    let client = reqwest::Client::new();
    let response = client
        .post("http://localhost:8000/api/publish")
        .json(&serde_json::json!({
            "title": title,
            "content": content,
            "tags": tags,
        }))
        .send()
        .await
        .map_err(|e| format!("发布请求失败: {}", e))?;

    let result: serde_json::Value = response
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {}", e))?;

    if result["success"].as_bool().unwrap_or(false) {
        let xhs_note_id = result["data"]["note_id"].as_str().unwrap_or("").to_string();

        // 更新数据库状态
        state_guard.db.update_note_status(
            request.note_id,
            "published",
            Some(&xhs_note_id),
        ).await.map_err(|e| e.to_string())?;

        Ok(ApiResponse::success(PublishResult {
            success: true,
            xhs_note_id: Some(xhs_note_id),
            error: None,
        }))
    } else {
        let error_msg = result["message"].as_str().unwrap_or("发布失败").to_string();

        // 更新数据库状态
        state_guard.db.update_note_status(
            request.note_id,
            "failed",
            None,
        ).await.map_err(|e| e.to_string())?;

        Ok(ApiResponse::success(PublishResult {
            success: false,
            xhs_note_id: None,
            error: Some(error_msg),
        }))
    }
}

/// 获取发布历史
#[tauri::command]
pub async fn get_publish_history(
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<Vec<PublishHistoryItem>>, String> {
    let state_guard = state.lock().await;

    let history = sqlx::query_as::<_, PublishHistoryItem>(
        r#"
        SELECT ph.id, gn.title, ph.status, ph.error_message, ph.published_at
        FROM publish_history ph
        JOIN generated_notes gn ON ph.note_id = gn.id
        ORDER BY ph.published_at DESC
        LIMIT 50
        "#
    )
    .fetch_all(state_guard.db.pool())
    .await
    .map_err(|e| e.to_string())?;

    Ok(ApiResponse::success(history))
}

#[derive(sqlx::FromRow, serde::Serialize)]
pub struct PublishHistoryItem {
    pub id: i64,
    pub title: String,
    pub status: String,
    pub error_message: Option<String>,
    pub published_at: String,
}
