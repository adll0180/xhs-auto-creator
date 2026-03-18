use serde::{Deserialize, Serialize};
use tauri::State;
use std::sync::Arc;
use tokio::sync::Mutex;
use crate::AppState;

pub mod config;
pub mod crawler;
pub mod file;
pub mod generator;
pub mod note;
pub mod publish;
pub mod system;

pub use config::*;
pub use crawler::*;
pub use file::*;
pub use generator::*;
pub use note::*;
pub use publish::*;
pub use system::*;

// 通用响应类型
#[derive(Serialize, Deserialize)]
pub struct ApiResponse<T> {
    pub success: bool,
    pub data: Option<T>,
    pub error: Option<String>,
}

impl<T> ApiResponse<T> {
    pub fn success(data: T) -> Self {
        Self {
            success: true,
            data: Some(data),
            error: None,
        }
    }

    pub fn error(message: String) -> Self {
        Self {
            success: false,
            data: None,
            error: Some(message),
        }
    }
}

// 笔记分析请求
#[derive(Serialize, Deserialize)]
pub struct AnalyzeNoteRequest {
    pub url: String,
    pub cookie: Option<String>,
    pub api_key: Option<String>,
}

// 笔记分析结果
#[derive(Serialize, Deserialize)]
pub struct NoteAnalysisResult {
    pub template_id: i64,
    pub title: String,
    pub author: String,
    pub stats: NoteStats,
    pub analysis: ContentAnalysis,
    pub title_formula: String,
    pub content_structure: String,
    pub hook_points: Vec<String>,
    pub visual_style: String,
}

#[derive(Serialize, Deserialize)]
pub struct NoteStats {
    pub likes: i32,
    pub collects: i32,
    pub comments: i32,
}

#[derive(Serialize, Deserialize)]
pub struct ContentAnalysis {
    pub title_pattern: String,
    pub emotional_trigger: Vec<String>,
    pub call_to_action: String,
    pub key_selling_points: Vec<String>,
}

// 生成笔记请求
#[derive(Serialize, Deserialize)]
pub struct GenerateNoteRequest {
    pub template_id: Option<i64>,
    pub hot_search_keywords: Vec<String>,
    pub industry: String,
}

// 生成笔记结果
#[derive(Serialize, Deserialize)]
pub struct GeneratedNoteResult {
    pub note_id: i64,
    pub title: String,
    pub content: String,
    pub tags: Vec<String>,
    pub suggested_images: Vec<String>,
}

// 热搜数据
#[derive(Serialize, Deserialize)]
pub struct HotSearchItem {
    pub id: i64,
    pub keyword: String,
    pub rank: i32,
    pub heat_score: i32,
    pub category: String,
}

// 评论分析请求
#[derive(Serialize, Deserialize)]
pub struct AnalyzeReviewsRequest {
    pub url: String,
}

// 评论分析结果
#[derive(Serialize, Deserialize)]
pub struct ReviewAnalysisResult {
    pub analysis_id: i64,
    pub total_reviews: i32,
    pub negative_rate: f32,
    pub pain_points: Vec<PainPointItem>,
    pub selling_points: Vec<String>,
    pub generated_note: String,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct PainPointItem {
    pub keyword: String,
    pub count: i32,
    pub examples: Vec<String>,
}

// 发布笔记请求
#[derive(Serialize, Deserialize, Debug)]
pub struct PublishNoteRequest {
    pub note_id: i64,
    pub scheduled_at: Option<String>,
}

// 发布结果
#[derive(Serialize, Deserialize)]
pub struct PublishResult {
    pub success: bool,
    pub xhs_note_id: Option<String>,
    pub error: Option<String>,
}

// 模板列表项
#[derive(Serialize, Deserialize)]
pub struct TemplateItem {
    pub id: i64,
    pub source_title: String,
    pub source_author: String,
    pub likes: i32,
    pub collects: i32,
    pub comments: i32,
    pub created_at: String,
}

// 生成的笔记列表项
#[derive(Serialize, Deserialize)]
pub struct GeneratedNoteItem {
    pub id: i64,
    pub title: String,
    pub status: String,
    pub created_at: String,
    pub published_at: Option<String>,
}
