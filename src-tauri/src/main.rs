// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod db;
mod services;

use std::sync::Arc;
use tokio::sync::Mutex;

pub struct AppState {
    pub db: db::Database,
}

fn main() {
    // 使用 tokio runtime 初始化数据库
    let rt = tokio::runtime::Runtime::new().expect("Failed to create Tokio runtime");

    // 初始化数据库
    let db = rt.block_on(async {
        let db = db::Database::new().await.expect("Failed to initialize database");
        db.init().await.expect("Failed to initialize database tables");
        db
    });

    tauri::Builder::default()
        .manage(Arc::new(Mutex::new(AppState { db })))
        .invoke_handler(tauri::generate_handler![
            // 爬虫相关
            commands::analyze_note,
            commands::get_hot_searches,
            commands::analyze_reviews,
            // 生成相关
            commands::generate_note,
            commands::publish_note,
            commands::get_publish_history,
            commands::get_templates,
            commands::get_generated_notes,
            // 配置相关
            commands::get_user_config,
            commands::save_user_config,
            commands::test_ai_connection,
            commands::set_xhs_cookie,
            commands::get_xhs_login_status,
            commands::open_xhs_login_window,
            // 笔记管理
            commands::get_note_detail,
            commands::create_note,
            commands::update_note,
            commands::delete_note,
            commands::batch_delete_notes,
            commands::update_note_status,
            commands::duplicate_note,
            // 文件操作
            commands::select_image,
            commands::save_image,
            commands::save_images,
            commands::get_app_data_dir,
            commands::get_logs_dir,
            commands::list_directory,
            commands::delete_file,
            commands::read_text_file,
            commands::write_text_file,
            commands::create_directory,
            // 系统操作
            commands::get_app_info,
            commands::get_system_status,
            commands::open_external,
            commands::open_logs_dir,
            commands::open_data_dir,
            commands::clear_logs,
            commands::export_data,
            commands::import_data,
            commands::check_update,
            commands::exit_app,
            commands::restart_app,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
