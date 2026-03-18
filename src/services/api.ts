import { invoke } from "@tauri-apps/api/tauri";
import type { NoteDetail, Comment, HotSearch as HotSearchItem } from "../types";

// Python 爬虫服务 API
const CRAWLER_BASE_URL = "http://localhost:8000";

// 爬虫 API 调用
export const crawlerApi = {
  // 获取笔记详情
  async fetchNoteDetail(url: string): Promise<NoteDetail> {
    const response = await fetch(`${CRAWLER_BASE_URL}/api/note/detail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    if (!response.ok) throw new Error("获取笔记详情失败");
    return response.json();
  },

  // 获取热搜列表
  async fetchHotSearches(): Promise<HotSearchItem[]> {
    const response = await fetch(`${CRAWLER_BASE_URL}/api/hot-searches`);
    if (!response.ok) throw new Error("获取热搜列表失败");
    return response.json();
  },

  // 获取评论列表
  async fetchComments(noteId: string): Promise<Comment[]> {
    const response = await fetch(`${CRAWLER_BASE_URL}/api/comments/${noteId}`);
    if (!response.ok) throw new Error("获取评论失败");
    return response.json();
  },

  // 发布笔记
  async publishNote(data: {
    title: string;
    content: string;
    images: string[];
    tags?: string[];
  }): Promise<{ noteId: string; url: string }> {
    const response = await fetch(`${CRAWLER_BASE_URL}/api/publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("发布笔记失败");
    return response.json();
  },

  // 健康检查
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${CRAWLER_BASE_URL}/health`, {
        method: "GET",
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  },
};

// Rust 后端 API 调用（通过 Tauri invoke）
export const rustApi = {
  // ===== 爬虫相关 =====
  async analyzeNote(request: { url: string }): Promise<unknown> {
    return invoke("analyze_note", { request });
  },

  async getHotSearches(): Promise<unknown> {
    return invoke("get_hot_searches");
  },

  async analyzeReviews(request: { url: string }): Promise<unknown> {
    return invoke("analyze_reviews", { request });
  },

  // ===== 生成相关 =====
  async generateNote(request: {
    template_id?: number;
    hot_search_keywords: string[];
    industry: string;
  }): Promise<unknown> {
    return invoke("generate_note", { request });
  },

  async publishNote(request: { note_id: number; scheduled_at?: string }): Promise<unknown> {
    return invoke("publish_note", { request });
  },

  async getTemplates(): Promise<unknown> {
    return invoke("get_templates");
  },

  async getGeneratedNotes(status?: string): Promise<unknown> {
    return invoke("get_generated_notes", { status });
  },

  // ===== 配置相关 =====
  async getUserConfig(): Promise<unknown> {
    return invoke("get_user_config");
  },

  async saveUserConfig(config: unknown): Promise<unknown> {
    return invoke("save_user_config", { config });
  },

  async testAIConnection(config: unknown): Promise<unknown> {
    return invoke("test_ai_connection", { config });
  },

  // ===== 笔记管理 =====
  async getNoteDetail(id: number): Promise<unknown> {
    return invoke("get_note_detail", { id });
  },

  async createNote(request: {
    title: string;
    content: string;
    tags: string[];
    images: string[];
  }): Promise<unknown> {
    return invoke("create_note", { request });
  },

  async updateNote(request: {
    id: number;
    title?: string;
    content?: string;
    tags?: string[];
    images?: string[];
  }): Promise<unknown> {
    return invoke("update_note", { request });
  },

  async deleteNote(id: number): Promise<unknown> {
    return invoke("delete_note", { request: { id } });
  },

  async batchDeleteNotes(ids: number[]): Promise<unknown> {
    return invoke("batch_delete_notes", { ids });
  },

  async updateNoteStatus(id: number, status: string): Promise<unknown> {
    return invoke("update_note_status", { id, status });
  },

  async duplicateNote(id: number): Promise<unknown> {
    return invoke("duplicate_note", { id });
  },

  // ===== 文件操作 =====
  async selectImage(): Promise<string | null> {
    return invoke("select_image");
  },

  async saveImage(imageData: number[], fileName: string): Promise<unknown> {
    return invoke("save_image", { imageData, fileName });
  },

  async saveImages(imagePaths: string[]): Promise<string[]> {
    return invoke("save_images", { imagePaths });
  },

  async getAppDataDir(): Promise<string> {
    return invoke("get_app_data_dir");
  },

  async getLogsDir(): Promise<string> {
    return invoke("get_logs_dir");
  },

  async listDirectory(path: string): Promise<unknown[]> {
    return invoke("list_directory", { path });
  },

  async deleteFile(path: string): Promise<boolean> {
    return invoke("delete_file", { path });
  },

  async readTextFile(path: string): Promise<string> {
    return invoke("read_text_file", { path });
  },

  async writeTextFile(path: string, content: string): Promise<boolean> {
    return invoke("write_text_file", { path, content });
  },

  async createDirectory(path: string): Promise<boolean> {
    return invoke("create_directory", { path });
  },

  // ===== 系统操作 =====
  async getAppInfo(): Promise<{
    version: string;
    name: string;
    platform: string;
  }> {
    return invoke("get_app_info");
  },

  async getSystemStatus(): Promise<{
    pythonServiceRunning: boolean;
    aiServiceAvailable: boolean;
    databaseConnected: boolean;
  }> {
    return invoke("get_system_status");
  },

  async openExternal(url: string): Promise<void> {
    return invoke("open_external", { url });
  },

  async openLogsDir(): Promise<void> {
    return invoke("open_logs_dir");
  },

  async openDataDir(): Promise<void> {
    return invoke("open_data_dir");
  },

  async clearLogs(): Promise<boolean> {
    return invoke("clear_logs");
  },

  async exportData(path: string): Promise<boolean> {
    return invoke("export_data", { path });
  },

  async importData(path: string): Promise<boolean> {
    return invoke("import_data", { path });
  },

  async checkUpdate(): Promise<string | null> {
    return invoke("check_update");
  },

  async exitApp(): Promise<void> {
    return invoke("exit_app");
  },

  async restartApp(): Promise<void> {
    return invoke("restart_app");
  },
};
