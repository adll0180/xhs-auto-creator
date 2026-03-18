use tauri::State;
use std::sync::Arc;
use tokio::sync::Mutex;
use crate::AppState;
use super::*;

/// 生成笔记
#[tauri::command]
pub async fn generate_note(
    request: GenerateNoteRequest,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<GeneratedNoteResult>, String> {
    // TODO: 读取模板数据
    // TODO: 调用AI服务生成笔记
    // TODO: 调用图像生成服务（如需要）
    // TODO: 保存到数据库

    // 模拟返回结果
    let result = GeneratedNoteResult {
        note_id: 1,
        title: "春季护肤必看！这3个步骤让你素颜也发光".to_string(),
        content: "姐妹们！春天到了，皮肤开始闹小情绪了吗？\n\n今天分享我的春季护肤秘籍...".to_string(),
        tags: vec!["护肤".to_string(), "春季护肤".to_string(), "素颜".to_string()],
        suggested_images: vec![],
    };

    Ok(ApiResponse::success(result))
}


/// 获取模板列表
#[tauri::command]
pub async fn get_templates(
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<Vec<TemplateItem>>, String> {
    let state_guard = state.lock().await;

    match state_guard.db.get_note_templates().await {
        Ok(templates) => {
            let items = templates
                .into_iter()
                .map(|t| TemplateItem {
                    id: t.id,
                    source_title: t.source_title,
                    source_author: t.source_author,
                    likes: t.likes,
                    collects: t.collects,
                    comments: t.comments,
                    created_at: t.created_at,
                })
                .collect();
            Ok(ApiResponse::success(items))
        }
        Err(e) => Ok(ApiResponse::error(e.to_string())),
    }
}

/// 获取生成的笔记列表
#[tauri::command]
pub async fn get_generated_notes(
    _status: Option<String>,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<Vec<GeneratedNoteItem>>, String> {
    let state_guard = state.lock().await;

    match state_guard.db.get_generated_notes().await {
        Ok(notes) => {
            let items = notes
                .into_iter()
                .map(|n| GeneratedNoteItem {
                    id: n.id,
                    title: n.title,
                    status: n.status,
                    created_at: n.created_at,
                    published_at: None,
                })
                .collect();
            Ok(ApiResponse::success(items))
        }
        Err(e) => Ok(ApiResponse::error(e.to_string())),
    }
}
