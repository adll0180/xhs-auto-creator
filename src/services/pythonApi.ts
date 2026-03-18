// Python 爬虫服务 API 封装
const API_BASE_URL = "http://localhost:8000";

// 通用请求封装
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || `HTTP ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error(`API request failed: ${endpoint}`, error);
    throw error;
  }
}

// 健康检查
export async function checkHealth(): Promise<{ status: string; version: string }> {
  return request("/health");
}

// 笔记分析相关 API
export interface NoteAnalysisRequest {
  url: string;
}

export interface NoteAnalysisResponse {
  success: boolean;
  note_id: string;
  title: string;
  content: string;
  author: string;
  likes: number;
  collects: number;
  comments: number;
  tags: string[];
  images: string[];
  publish_time: string;
}

export async function analyzeNote(
  params: NoteAnalysisRequest
): Promise<NoteAnalysisResponse> {
  return request("/analyze/note", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

// 热搜相关 API
export interface HotSearchItem {
  rank: number;
  keyword: string;
  heat: number;
  category: string;
}

export interface HotSearchResponse {
  success: boolean;
  data: HotSearchItem[];
  total: number;
  updated_at: string;
}

export async function getHotSearches(): Promise<HotSearchResponse> {
  return request("/hot-search");
}

// 评论分析相关 API
export interface CommentAnalysisRequest {
  url: string;
  max_comments?: number;
}

export interface CommentItem {
  id: string;
  content: string;
  author: string;
  likes: number;
  is_negative: boolean;
  sentiment: "positive" | "negative" | "neutral";
}

export interface CommentAnalysisResponse {
  success: boolean;
  total: number;
  negative_count: number;
  comments: CommentItem[];
  pain_points: string[];
  keywords: string[];
}

export async function analyzeComments(
  params: CommentAnalysisRequest
): Promise<CommentAnalysisResponse> {
  return request("/analyze/comments", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

// AI 生成相关 API
export interface GenerateNoteRequest {
  template?: string;
  hot_keywords?: string[];
  industry?: string;
  category?: string;
  pain_points?: string[];
  style?: "formal" | "casual" | "humorous" | "professional";
  count?: number;
}

export interface GeneratedNote {
  title: string;
  content: string;
  tags: string[];
  key_points: string[];
}

export interface GenerateNoteResponse {
  success: boolean;
  notes: GeneratedNote[];
}

export async function generateNote(
  params: GenerateNoteRequest
): Promise<GenerateNoteResponse> {
  return request("/generate/note", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

// 卖点生成 API
export interface GenerateSellingPointsRequest {
  pain_points: string[];
  product_type?: string;
  target_audience?: string;
}

export interface SellingPoint {
  pain_point: string;
  solution: string;
  benefit: string;
  keywords: string[];
}

export interface GenerateSellingPointsResponse {
  success: boolean;
  points: SellingPoint[];
}

export async function generateSellingPoints(
  params: GenerateSellingPointsRequest
): Promise<GenerateSellingPointsResponse> {
  return request("/generate/selling-points", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

// 图像生成 API
export interface GenerateImageRequest {
  prompt: string;
  style?: "realistic" | "anime" | "painting" | "sketch";
  count?: number;
  size?: "1024x1024" | "1024x1792" | "1792x1024";
}

export interface GenerateImageResponse {
  success: boolean;
  images: string[]; // base64 or URLs
}

export async function generateImage(
  params: GenerateImageRequest
): Promise<GenerateImageResponse> {
  return request("/generate/image", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

// 发布相关 API
export interface PublishNoteRequest {
  title: string;
  content: string;
  tags: string[];
  images: string[];
  scheduled_at?: string;
}

export interface PublishNoteResponse {
  success: boolean;
  note_id?: string;
  url?: string;
  message: string;
}

export async function publishNote(
  params: PublishNoteRequest
): Promise<PublishNoteResponse> {
  return request("/publish/note", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

// 批量发布 API
export interface BatchPublishRequest {
  notes: PublishNoteRequest[];
  interval_minutes?: number;
}

export interface BatchPublishResponse {
  success: boolean;
  results: {
    index: number;
    success: boolean;
    note_id?: string;
    error?: string;
  }[];
}

export async function batchPublishNotes(
  params: BatchPublishRequest
): Promise<BatchPublishResponse> {
  return request("/publish/batch", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

// 浏览器状态检查
export interface BrowserStatusResponse {
  is_running: boolean;
  is_logged_in: boolean;
  user_info?: {
    nickname: string;
    id: string;
  };
}

export async function getBrowserStatus(): Promise<BrowserStatusResponse> {
  return request("/browser/status");
}

// 启动浏览器
export async function startBrowser(): Promise<{ success: boolean; message: string }> {
  return request("/browser/start", { method: "POST" });
}

// 关闭浏览器
export async function stopBrowser(): Promise<{ success: boolean; message: string }> {
  return request("/browser/stop", { method: "POST" });
}

// 获取二维码登录
export async function getLoginQRCode(): Promise<{
  success: boolean;
  qr_code: string; // base64
  expire_time: number;
}> {
  return request("/browser/login/qrcode");
}

// 检查登录状态
export async function checkLoginStatus(): Promise<{
  success: boolean;
  is_logged_in: boolean;
  user_info?: {
    nickname: string;
    id: string;
  };
}> {
  return request("/browser/login/status");
}
