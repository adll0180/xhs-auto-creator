use serde::{Deserialize, Serialize};
use tauri::command;
use tauri::Manager;

#[derive(Serialize, Deserialize)]
pub struct AppInfo {
    pub version: String,
    pub name: String,
    pub platform: String,
}

#[derive(Serialize, Deserialize)]
pub struct SystemStatus {
    pub python_service_running: bool,
    pub ai_service_available: bool,
    pub database_connected: bool,
}

/// 获取应用信息
#[command]
pub fn get_app_info() -> Result<AppInfo, String> {
    Ok(AppInfo {
        version: env!("CARGO_PKG_VERSION").to_string(),
        name: env!("CARGO_PKG_NAME").to_string(),
        platform: std::env::consts::OS.to_string(),
    })
}

/// 获取系统状态
#[command]
pub async fn get_system_status() -> Result<SystemStatus, String> {
    // TODO: 检查各个服务状态
    Ok(SystemStatus {
        python_service_running: true,
        ai_service_available: true,
        database_connected: true,
    })
}

/// 打开外部链接
#[command]
pub async fn open_external(url: String) -> Result<(), String> {
    open::that(&url).map_err(|e| format!("打开链接失败: {}", e))
}

/// 打开日志目录
#[command]
pub async fn open_logs_dir() -> Result<(), String> {
    let logs_dir = super::file::get_logs_dir()?;
    open::that(&logs_dir).map_err(|e| format!("打开日志目录失败: {}", e))
}

/// 打开数据目录
#[command]
pub async fn open_data_dir() -> Result<(), String> {
    let data_dir = super::file::get_app_data_dir()?;
    open::that(&data_dir).map_err(|e| format!("打开数据目录失败: {}", e))
}

/// 清空日志
#[command]
pub async fn clear_logs() -> Result<bool, String> {
    let logs_dir = super::file::get_logs_dir()?;

    if logs_dir.exists() {
        let entries = std::fs::read_dir(&logs_dir)
            .map_err(|e| format!("读取日志目录失败: {}", e))?;

        for entry in entries {
            if let Ok(entry) = entry {
                let path = entry.path();
                if path.is_file() {
                    let _ = std::fs::remove_file(&path);
                }
            }
        }
    }

    Ok(true)
}

/// 导出数据
#[command]
pub async fn export_data(path: String) -> Result<bool, String> {
    // TODO: 导出数据库数据到指定路径
    Ok(true)
}

/// 导入数据
#[command]
pub async fn import_data(path: String) -> Result<bool, String> {
    // TODO: 从指定路径导入数据
    Ok(true)
}

/// 检查更新
#[command]
pub async fn check_update() -> Result<Option<String>, String> {
    // TODO: 检查是否有新版本
    Ok(None)
}

/// 退出应用
#[command]
pub fn exit_app(app_handle: tauri::AppHandle) {
    app_handle.exit(0);
}

/// 重启应用
#[command]
pub fn restart_app(app_handle: tauri::AppHandle) {
    app_handle.restart();
}
