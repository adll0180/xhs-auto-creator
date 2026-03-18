use tauri::State;
use std::sync::Arc;
use tokio::sync::Mutex;
use crate::AppState;
use serde::{Deserialize, Serialize};
use super::ApiResponse;
use reqwest;

#[derive(Serialize, Deserialize)]
pub struct UserConfig {
    pub ai_provider: String,
    pub ai_api_key: String,
    pub image_provider: String,
    pub image_api_key: String,
    pub industry: String,
    pub sub_categories: Vec<String>,
    pub proxy_enabled: bool,
    pub proxies: Vec<String>,
    pub xhs_cookie: String,
}

#[derive(Serialize, Deserialize)]
pub struct TestAIResult {
    pub success: bool,
    pub message: String,
}

/// 获取用户配置
#[tauri::command]
pub async fn get_user_config(
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<UserConfig>, String> {
    // TODO: 从数据库读取配置
    let config = UserConfig {
        ai_provider: "qwen".to_string(),
        ai_api_key: "".to_string(),
        image_provider: "wanxiang".to_string(),
        image_api_key: "".to_string(),
        industry: "beauty".to_string(),
        sub_categories: vec![],
        proxy_enabled: false,
        proxies: vec![],
        xhs_cookie: "".to_string(),
    };
    Ok(ApiResponse::success(config))
}

/// 保存用户配置
#[tauri::command]
pub async fn save_user_config(
    config: UserConfig,
    state: State<'_, Arc<Mutex<AppState>>>,
) -> Result<ApiResponse<bool>, String> {
    // TODO: 保存到数据库
    Ok(ApiResponse::success(true))
}

/// 测试AI连接
#[tauri::command]
pub async fn test_ai_connection(
    config: UserConfig,
) -> Result<ApiResponse<TestAIResult>, String> {
    // TODO: 测试AI API连接
    let result = TestAIResult {
        success: true,
        message: "连接成功".to_string(),
    };
    Ok(ApiResponse::success(result))
}

#[derive(Serialize, Deserialize)]
pub struct XHSCookieRequest {
    pub cookie: String,
}

#[derive(Serialize, Deserialize)]
pub struct XHSLoginResult {
    pub success: bool,
    pub message: String,
}

/// 设置小红书 Cookie
#[tauri::command]
pub async fn set_xhs_cookie(
    request: XHSCookieRequest,
) -> Result<ApiResponse<XHSLoginResult>, String> {
    // 调用 Python 爬虫服务验证 Cookie
    let client = reqwest::Client::new();
    let response = client
        .post("http://localhost:8000/api/set_cookie")
        .json(&serde_json::json!({"cookie": request.cookie}))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    let result: serde_json::Value = response.json().await.map_err(|e| e.to_string())?;

    let login_result = XHSLoginResult {
        success: result["success"].as_bool().unwrap_or(false),
        message: result["message"].as_str().unwrap_or("未知错误").to_string(),
    };

    // TODO: 将 Cookie 保存到数据库

    Ok(ApiResponse::success(login_result))
}

#[derive(Serialize, Deserialize)]
pub struct XHSLoginStatus {
    pub is_logged_in: bool,
    pub username: Option<String>,
}

/// 获取小红书登录状态
#[tauri::command]
pub async fn get_xhs_login_status(
) -> Result<ApiResponse<XHSLoginStatus>, String> {
    // TODO: 从数据库读取 Cookie 并验证
    Ok(ApiResponse::success(XHSLoginStatus {
        is_logged_in: false,
        username: None,
    }))
}

#[derive(Serialize, Deserialize)]
pub struct OpenLoginWindowResult {
    pub success: bool,
    pub message: String,
}

/// 打开浏览器登录窗口（扫码登录）
#[tauri::command]
pub async fn open_xhs_login_window(
) -> Result<ApiResponse<OpenLoginWindowResult>, String> {
    // 调用 Python 爬虫服务打开浏览器
    let client = reqwest::Client::new();
    let response = client
        .post("http://localhost:8000/api/test_browser")
        .json(&serde_json::json!({}))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    let result: serde_json::Value = response.json().await.map_err(|e| e.to_string())?;

    let open_result = OpenLoginWindowResult {
        success: result["success"].as_bool().unwrap_or(false),
        message: result["message"].as_str().unwrap_or("未知错误").to_string(),
    };

    Ok(ApiResponse::success(open_result))
}
