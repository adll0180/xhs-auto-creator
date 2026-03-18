// 笔记模板
export interface NoteTemplate {
  id: number;
  sourceUrl: string;
  sourceTitle: string;
  sourceAuthor: string;
  likes: number;
  collects: number;
  comments: number;
  contentAnalysis: ContentAnalysis;
  titleFormula: string;
  contentStructure: string;
  hookPoints: string[];
  visualStyle: string;
  generatedTemplate: string;
  images: string[];
  createdAt: string;
}

export interface ContentAnalysis {
  titlePattern: string;
  emotionalTrigger: string[];
  callToAction: string;
  keySellingPoints: string[];
}

// 热搜
export interface HotSearch {
  id: number;
  keyword: string;
  rank: number;
  heatScore: number;
  category: string;
  capturedAt: string;
}

// 生成的笔记
export interface GeneratedNote {
  id: number;
  templateId?: number;
  hotSearchId?: number;
  title: string;
  content: string;
  tags: string[];
  images: string[];
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  xhsNoteId?: string;
  scheduledAt?: string;
  createdAt: string;
  publishedAt?: string;
}

// 差评分析
export interface ReviewAnalysis {
  id: number;
  sourceUrl: string;
  sourceType: 'note' | 'product';
  totalReviews: number;
  negativeReviews: number;
  painPoints: PainPoint[];
  sellingPoints: string[];
  generatedNote: string;
  createdAt: string;
}

export interface PainPoint {
  keyword: string;
  count: number;
  examples: string[];
}

// 用户配置
export interface UserConfig {
  id: number;
  aiProvider: string;
  aiApiKey: string;
  imageProvider: string;
  imageApiKey: string;
  industry: string;
  subCategories: string[];
  proxyEnabled: boolean;
  proxies: string[];
  xhsCookie?: string;
  createdAt: string;
}

// 发布历史
export interface PublishHistory {
  id: number;
  noteId: number;
  platform: string;
  status: string;
  errorMessage?: string;
  publishedAt: string;
}

// 爬虫笔记详情
export interface NoteDetail {
  noteId: string;
  title: string;
  content: string;
  author: {
    userId: string;
    nickname: string;
    avatar: string;
  };
  images: string[];
  stats: {
    likes: number;
    collects: number;
    comments: number;
    shares: number;
  };
  tags: string[];
  publishTime: string;
}

export interface Comment {
  commentId: string;
  content: string;
  author: string;
  likes: number;
  isNegative?: boolean;
  subComments?: Comment[];
  createTime: string;
}

// 活动日志
export interface Activity {
  id: string;
  type: 'analyze' | 'generate' | 'publish' | 'schedule' | 'review' | 'error';
  title: string;
  description: string;
  timestamp: string;
  status: 'success' | 'pending' | 'error';
  metadata?: Record<string, unknown>;
}

// 应用状态
export interface AppState {
  isLoading: boolean;
  isOnline: boolean;
  lastSyncTime?: string;
  version: string;
}

// 主题设置
export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeConfig {
  mode: ThemeMode;
  primaryColor: string;
  fontSize: 'small' | 'medium' | 'large';
  compactMode: boolean;
}

// 通知设置
export interface NotificationConfig {
  desktopEnabled: boolean;
  soundEnabled: boolean;
  publishSuccess: boolean;
  publishFailed: boolean;
  dailyDigest: boolean;
}

// 快捷键设置
export interface ShortcutConfig {
  enabled: boolean;
  bindings: Record<string, string>;
}

// 统计数据
export interface DashboardStats {
  totalNotes: number;
  publishedNotes: number;
  scheduledNotes: number;
  draftNotes: number;
  failedPublishes: number;
  weeklyActivity: {
    date: string;
    published: number;
    generated: number;
  }[];
  topTemplates: {
    id: number;
    title: string;
    usageCount: number;
  }[];
}

// API 响应
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// 分页请求
export interface PaginationParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// 分页响应
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// 筛选条件
export interface NoteFilter {
  status?: string;
  dateRange?: 'today' | 'week' | 'month' | 'all';
  searchQuery?: string;
  tags?: string[];
}

// 批量操作
export interface BatchOperation {
  ids: (string | number)[];
  action: 'delete' | 'publish' | 'schedule' | 'export';
  params?: Record<string, unknown>;
}

// 导入/导出
export interface ExportData {
  version: string;
  exportDate: string;
  notes: GeneratedNote[];
  templates: NoteTemplate[];
  config: UserConfig;
  history: PublishHistory[];
}

// 日志条目
export interface LogEntry {
  id: string;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  source: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

// 文件信息
export interface FileInfo {
  name: string;
  path: string;
  size: number;
  type: string;
  createdAt: string;
  modifiedAt: string;
}

// 图像生成参数
export interface ImageGenerationParams {
  prompt: string;
  negativePrompt?: string;
  style?: 'realistic' | 'anime' | 'painting' | 'sketch';
  size?: '1024x1024' | '1024x1792' | '1792x1024';
  count?: number;
}

// AI 生成参数
export interface AIGenerationParams {
  template?: string;
  hotKeywords?: string[];
  industry?: string;
  category?: string;
  painPoints?: string[];
  style?: 'formal' | 'casual' | 'humorous' | 'professional';
  count?: number;
  tone?: string;
  targetAudience?: string;
}

// 浏览器状态
export interface BrowserState {
  isRunning: boolean;
  isLoggedIn: boolean;
  userInfo?: {
    nickname: string;
    id: string;
    avatar?: string;
  };
}
