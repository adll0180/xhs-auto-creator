use tauri::State;
use std::sync::Arc;
use tokio::sync::Mutex;
use crate::AppState;
use crate::services::AIService;
use super::*;
use reqwest;
use serde_json;
use regex::Regex;

/// 分析笔记
#[tauri::command]
pub async fn analyze_note(
    request: AnalyzeNoteRequest,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<NoteAnalysisResult>, String> {
    println!("开始分析笔记: {}", request.url);

    // 1. 调用 Python 爬虫获取笔记详情
    let client = reqwest::Client::new();
    let crawl_response = client
        .post("http://localhost:8000/api/fetch_note")
        .json(&serde_json::json!({
            "url": request.url,
            "cookie": request.cookie
        }))
        .send()
        .await
        .map_err(|e| format!("爬虫请求失败: {}", e))?;

    let crawl_result: serde_json::Value = crawl_response
        .json()
        .await
        .map_err(|e| format!("解析爬虫响应失败: {}", e))?;

    println!("爬虫返回: {:?}", crawl_result);

    if !crawl_result["success"].as_bool().unwrap_or(false) {
        return Ok(ApiResponse::error(
            crawl_result["message"]
                .as_str()
                .unwrap_or("抓取失败")
                .to_string(),
        ));
    }

    let data = &crawl_result["data"];
    let title = data["title"].as_str().unwrap_or("");
    let content = data["content"].as_str().unwrap_or("");
    let author = data["author"]["nickname"].as_str().unwrap_or("");
    let likes = data["stats"]["likes"].as_i64().unwrap_or(0) as i32;
    let collects = data["stats"]["collects"].as_i64().unwrap_or(0) as i32;
    let comments = data["stats"]["comments"].as_i64().unwrap_or(0) as i32;

    // 2. 调用 AI 服务分析笔记
    let state_guard = state.lock().await;

    // 获取 API Key（从请求或环境变量）
    let api_key = request.api_key
        .filter(|k| !k.is_empty())
        .or_else(|| std::env::var("DASHSCOPE_API_KEY").ok())
        .unwrap_or_default();

    if api_key.is_empty() {
        // 没有 API Key，返回原始数据
        let result = NoteAnalysisResult {
            template_id: 1,
            title: title.to_string(),
            author: author.to_string(),
            stats: NoteStats {
                likes,
                collects,
                comments,
            },
            analysis: ContentAnalysis {
                title_pattern: "待分析（未配置AI API Key）".to_string(),
                emotional_trigger: vec!["请在设置中配置通义千问 API Key".to_string()],
                call_to_action: "待分析".to_string(),
                key_selling_points: vec![],
            },
            title_formula: "待分析（未配置AI API Key）".to_string(),
            content_structure: format!("笔记内容已抓取，共 {} 字\n\n请在设置 → AI服务配置 中添加通义千问 API Key 以启用AI分析功能", content.len()),
            hook_points: vec!["抓取成功".to_string()],
            visual_style: "待分析".to_string(),
        };
        return Ok(ApiResponse::success(result));
    }

    let ai_service = AIService::new("qwen".to_string(), api_key);

    let note_content = format!(
        "标题: {}\n内容: {}\n点赞: {}\n收藏: {}\n评论: {}",
        title, content, likes, collects, comments
    );

    match ai_service.analyze_note(&note_content).await {
        Ok(ai_analysis) => {
            // 先克隆需要的值
            let title_formula = ai_analysis.title_formula.clone();
            let content_structure = ai_analysis.content_structure.clone();
            let hook_points = ai_analysis.hook_points.clone();
            let visual_style = ai_analysis.visual_style.clone();

            let result = NoteAnalysisResult {
                template_id: 1,
                title: title.to_string(),
                author: author.to_string(),
                stats: NoteStats {
                    likes,
                    collects,
                    comments,
                },
                analysis: ContentAnalysis {
                    title_pattern: ai_analysis.title_formula.clone(),
                    emotional_trigger: ai_analysis.emotional_triggers.clone(),
                    call_to_action: "评论区互动".to_string(),
                    key_selling_points: ai_analysis.hook_points.clone(),
                },
                title_formula,
                content_structure,
                hook_points,
                visual_style,
            };

            // 保存到数据库 - 使用之前克隆的值
            let _ = state_guard.db.save_note_template(
                &request.url,
                &title,
                &author,
                likes,
                collects,
                comments,
                &result.title_formula,
                &result.content_structure,
                &result.hook_points,
                &result.visual_style,
                &content,
            ).await;

            Ok(ApiResponse::success(result))
        }
        Err(e) => {
            println!("AI 分析失败: {}", e);
            // AI 分析失败，返回原始数据
            let result = NoteAnalysisResult {
                template_id: 1,
                title: title.to_string(),
                author: author.to_string(),
                stats: NoteStats {
                    likes,
                    collects,
                    comments,
                },
                analysis: ContentAnalysis {
                    title_pattern: "AI分析失败".to_string(),
                    emotional_trigger: vec![],
                    call_to_action: "AI分析失败".to_string(),
                    key_selling_points: vec![],
                },
                title_formula: "AI分析失败".to_string(),
                content_structure: "AI分析失败".to_string(),
                hook_points: vec![],
                visual_style: "AI分析失败".to_string(),
            };
            Ok(ApiResponse::success(result))
        }
    }
}

/// 获取热搜列表
#[tauri::command]
pub async fn get_hot_searches(
    _state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<Vec<HotSearchItem>>, String> {
    // 调用 Python 爬虫抓取热搜
    let client = reqwest::Client::new();
    let response = client
        .get("http://localhost:8000/api/hot_searches")
        .send()
        .await
        .map_err(|e| format!("热搜请求失败: {}", e))?;

    let result: serde_json::Value = response
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {}", e))?;

    if !result["success"].as_bool().unwrap_or(false) {
        return Ok(ApiResponse::error(
            result["message"]
                .as_str()
                .unwrap_or("获取热搜失败")
                .to_string(),
        ));
    }

    // 解析热搜数据
    let hot_searches = result["data"]
        .as_array()
        .unwrap_or(&vec![])
        .iter()
        .enumerate()
        .map(|(idx, item)| HotSearchItem {
            id: idx as i64 + 1,
            keyword: item["keyword"].as_str().unwrap_or("").to_string(),
            rank: item["rank"].as_i64().unwrap_or(0) as i32,
            heat_score: item["heat_score"].as_i64().unwrap_or(0) as i32,
            category: item["category"].as_str().unwrap_or("").to_string(),
        })
        .collect();

    Ok(ApiResponse::success(hot_searches))
}

/// 分析评论
#[tauri::command]
pub async fn analyze_reviews(
    request: AnalyzeReviewsRequest,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<ReviewAnalysisResult>, String> {
    println!("开始分析评论: {}", request.url);

    // 1. 调用 Python 爬虫抓取评论
    let note_id = extract_note_id(&request.url);
    if note_id.is_empty() {
        return Ok(ApiResponse::error("无法从 URL 提取笔记 ID".to_string()));
    }

    let client = reqwest::Client::new();
    let response = client
        .post("http://localhost:8000/api/fetch_comments")
        .json(&serde_json::json!({
            "note_id": note_id,
            "max_count": 100
        }))
        .send()
        .await
        .map_err(|e| format!("评论请求失败: {}", e))?;

    let result: serde_json::Value = response
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {}", e))?;

    if !result["success"].as_bool().unwrap_or(false) {
        return Ok(ApiResponse::error(
            result["message"]
                .as_str()
                .unwrap_or("抓取评论失败")
                .to_string(),
        ));
    }

    // 2. 解析评论数据
    let comments: Vec<String> = result["data"]
        .as_array()
        .unwrap_or(&vec![])
        .iter()
        .filter_map(|c| c["content"].as_str().map(|s| s.to_string()))
        .collect();

    let total_reviews = comments.len() as i32;

    if comments.is_empty() {
        return Ok(ApiResponse::error("未抓取到评论".to_string()));
    }

    println!("抓取到 {} 条评论", comments.len());

    // 3. 调用 AI 分析评论
    let state_guard = state.lock().await;
    let api_key = std::env::var("DASHSCOPE_API_KEY").unwrap_or_default();

    if api_key.is_empty() {
        // 没有 AI，返回基础统计
        return Ok(ApiResponse::success(ReviewAnalysisResult {
            analysis_id: 1,
            total_reviews,
            negative_rate: 0.0,
            pain_points: vec![],
            selling_points: vec!["请在设置中配置 API Key 以启用 AI 分析".to_string()],
            generated_note: format!("已抓取 {} 条评论", total_reviews),
        }));
    }

    let ai_service = AIService::new("qwen".to_string(), api_key);

    match ai_service.analyze_reviews(&comments).await {
        Ok(analysis) => {
            let negative_count = analysis.pain_points.iter().map(|p| p.count).sum::<i32>();
            let negative_rate = if total_reviews > 0 {
                (negative_count as f32 / total_reviews as f32) * 100.0
            } else {
                0.0
            };

            let pain_points: Vec<PainPointItem> = analysis
                .pain_points
                .into_iter()
                .map(|p| PainPointItem {
                    keyword: p.keyword,
                    count: p.count,
                    examples: vec![], // AI 返回的结构简化处理
                })
                .collect();

            let result = ReviewAnalysisResult {
                analysis_id: 1,
                total_reviews,
                negative_rate,
                pain_points: pain_points.clone(),
                selling_points: analysis.selling_points.clone(),
                generated_note: analysis.generated_note.clone(),
            };

            // 保存到数据库
            let pain_points_json = serde_json::to_string(&pain_points).unwrap_or_default();
            let selling_points_json = serde_json::to_string(&analysis.selling_points).unwrap_or_default();
            let _ = state_guard.db.save_review_analysis(
                &request.url,
                total_reviews,
                (negative_rate * total_reviews as f32 / 100.0) as i32,
                &pain_points_json,
                &selling_points_json,
                &analysis.generated_note,
            ).await;

            Ok(ApiResponse::success(result))
        }
        Err(e) => {
            println!("AI 分析失败: {}", e);
            Ok(ApiResponse::success(ReviewAnalysisResult {
                analysis_id: 1,
                total_reviews,
                negative_rate: 0.0,
                pain_points: vec![],
                selling_points: vec![],
                generated_note: format!("已抓取 {} 条评论，AI 分析失败", total_reviews),
            }))
        }
    }
}

fn extract_note_id(url: &str) -> String {
    let re = Regex::new(r"/explore/(\w+)").unwrap();
    re.captures(url)
        .and_then(|cap| cap.get(1))
        .map(|m| m.as_str().to_string())
        .unwrap_or_default()
}
