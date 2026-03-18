// 应用常量配置

// 应用信息
export const APP_INFO = {
  name: "小红书爆款笔记生成器",
  shortName: "XHS Creator",
  version: "0.1.0",
  description: "AI 驱动的小红书内容创作工具",
  author: "XHS Team",
  homepage: "https://github.com/xhs-creator/xhs-auto-creator",
} as const;

// 小红书平台限制
export const XHS_LIMITS = {
  // 标题限制
  TITLE_MAX_LENGTH: 20,
  TITLE_MIN_LENGTH: 1,

  // 正文限制
  CONTENT_MAX_LENGTH: 1000,
  CONTENT_MIN_LENGTH: 1,

  // 标签限制
  TAGS_MAX_COUNT: 10,
  TAG_MAX_LENGTH: 20,

  // 图片限制
  IMAGES_MAX_COUNT: 18,
  IMAGES_MIN_COUNT: 1,
  IMAGE_MAX_SIZE_MB: 20,

  // 发布限制
  MAX_DAILY_PUBLISH: 10,
} as const;

// 行业类目
export const INDUSTRIES = [
  {
    id: "beauty",
    name: "美妆护肤",
    icon: "💄",
    categories: ["护肤", "彩妆", "香水", "美甲", "美发"],
  },
  {
    id: "fashion",
    name: "时尚穿搭",
    icon: "👗",
    categories: ["女装", "男装", "配饰", "鞋靴", "包包"],
  },
  {
    id: "food",
    name: "美食",
    icon: "🍜",
    categories: ["食谱", "探店", "零食", "饮品", "烘焙"],
  },
  {
    id: "travel",
    name: "旅行",
    icon: "✈️",
    categories: ["国内游", "出境游", "民宿", "攻略", "打卡"],
  },
  {
    id: "lifestyle",
    name: "生活方式",
    icon: "🏠",
    categories: ["家居", "健身", "读书", "宠物", "绿植"],
  },
  {
    id: "tech",
    name: "数码科技",
    icon: "📱",
    categories: ["手机", "电脑", "配件", "摄影", "智能设备"],
  },
  {
    id: "parenting",
    name: "母婴育儿",
    icon: "👶",
    categories: ["孕期", "育儿", "童装", "玩具", "教育"],
  },
  {
    id: "entertainment",
    name: "娱乐",
    icon: "🎬",
    categories: ["电影", "电视剧", "综艺", "明星", "音乐"],
  },
] as const;

// 笔记状态
export const NOTE_STATUS = {
  DRAFT: "draft",
  SCHEDULED: "scheduled",
  PUBLISHING: "publishing",
  PUBLISHED: "published",
  FAILED: "failed",
} as const;

// 发布平台
export const PLATFORMS = {
  XIAOHONGSHU: "xiaohongshu",
  DOUYIN: "douyin",
  KUAISHOU: "kuaishou",
} as const;

// AI 模型配置
export const AI_MODELS = [
  { id: "qwen-max", name: "通义千问-Max", provider: "aliyun" },
  { id: "qwen-plus", name: "通义千问-Plus", provider: "aliyun" },
  { id: "qwen-turbo", name: "通义千问-Turbo", provider: "aliyun" },
  { id: "ernie-4", name: "文心一言4.0", provider: "baidu" },
  { id: "ernie-3.5", name: "文心一言3.5", provider: "baidu" },
  { id: "glm-4", name: "智谱GLM-4", provider: "zhipu" },
  { id: "glm-3-turbo", name: "智谱GLM-3-Turbo", provider: "zhipu" },
  { id: "gpt-4", name: "GPT-4", provider: "openai" },
  { id: "gpt-3.5-turbo", name: "GPT-3.5", provider: "openai" },
  { id: "claude-3-opus", name: "Claude-3-Opus", provider: "anthropic" },
  { id: "claude-3-sonnet", name: "Claude-3-Sonnet", provider: "anthropic" },
] as const;

// 图像生成配置
export const IMAGE_GENERATORS = [
  { id: "wanx", name: "通义万相", provider: "aliyun" },
  { id: "midjourney", name: "Midjourney", provider: "midjourney" },
  { id: "stable-diffusion", name: "Stable Diffusion", provider: "local" },
  { id: "dall-e-3", name: "DALL-E 3", provider: "openai" },
] as const;

// 发布时间建议
export const PUBLISH_TIME_SLOTS = [
  { time: "07:00", label: "早高峰", description: "通勤时段" },
  { time: "12:00", label: "午间", description: "午休时段" },
  { time: "18:00", label: "下班", description: "下班通勤" },
  { time: "20:00", label: "晚间黄金", description: "最佳时段" },
  { time: "22:00", label: "睡前", description: "睡前浏览" },
] as const;

// 内容风格
export const CONTENT_STYLES = [
  { id: "casual", name: "轻松随意", description: "像朋友聊天一样" },
  { id: "professional", name: "专业严谨", description: "专业干货分享" },
  { id: "humorous", name: "幽默风趣", description: "有趣有料" },
  { id: "emotional", name: "情感共鸣", description: "走心打动人" },
  { id: "storytelling", name: "故事叙述", description: "用故事带动" },
] as const;

// 爆款笔记公式
export const VIRAL_FORMULAS = [
  {
    id: "number",
    name: "数字法则",
    template: "{{number}}个{{topic}}，{{benefit}}",
    example: "3个护肤误区，90%的人都做错了",
  },
  {
    id: "question",
    name: "疑问式",
    template: "{{question}}？{{answer}}",
    example: "为什么你减肥总是失败？原因在这里",
  },
  {
    id: "howto",
    name: "教程式",
    template: "如何{{action}}？{{method}}",
    example: "如何3分钟搞定早八妆？手残党必看",
  },
  {
    id: "list",
    name: "清单式",
    template: "{{topic}}必看：{{number}}点总结",
    example: "租房必看：10点避坑指南",
  },
  {
    id: "beforeafter",
    name: "前后对比",
    template: "从{{before}}到{{after}}，我只做了这件事",
    example: "从120斤到90斤，我只做了这件事",
  },
  {
    id: "secret",
    name: "揭秘式",
    template: "{{group}}都在用的{{secret}}",
    example: "明星们都在用的护肤秘诀",
  },
  {
    id: "warning",
    name: "警示式",
    template: "千万别{{action}}！{{consequence}}",
    example: "千万别这样护肤！会烂脸",
  },
  {
    id: "personal",
    name: "亲身经历",
    template: "{{time}}的{{topic}}，{{result}}",
    example: "坚持30天的早C晚A，皮肤变好了",
  },
] as const;

// 本地存储键名
export const STORAGE_KEYS = {
  SETTINGS: "xhs_settings",
  USER_CONFIG: "xhs_user_config",
  RECENT_NOTES: "xhs_recent_notes",
  RECENT_TEMPLATES: "xhs_recent_templates",
  DRAFT_NOTES: "xhs_draft_notes",
  HISTORY: "xhs_history",
  THEME: "xhs_theme",
  LANGUAGE: "xhs_language",
} as const;

// 路由路径
export const ROUTES = {
  HOME: "/",
  ANALYZER: "/analyzer",
  HOT_SEARCH: "/hot-search",
  REVIEWS: "/reviews",
  NOTES: "/notes",
  SETTINGS: "/settings",
} as const;

// 错误码
export const ERROR_CODES = {
  NETWORK_ERROR: "NETWORK_ERROR",
  TIMEOUT: "TIMEOUT",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  SERVER_ERROR: "SERVER_ERROR",
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
} as const;

// 正则表达式
export const REGEX = {
  URL: /^https?:\/\/.+/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^1[3-9]\d{9}$/,
  XHS_NOTE_URL:
    /^https?:\/\/(www\.)?xiaohongshu\.com\/explore\/[a-zA-Z0-9]+/,
  XHS_SHORT_URL: /^https?:\/\/xhslink\.com\/[a-zA-Z0-9]+/,
  HASHTAG: /#[^\s#]+/g,
  MENTION: /@([^\s@]+)/g,
} as const;

// 文件类型
export const FILE_TYPES = {
  IMAGES: [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"],
  VIDEOS: [".mp4", ".mov", ".avi", ".mkv"],
  DOCUMENTS: [".pdf", ".doc", ".docx", ".txt"],
  DATA: [".json", ".csv", ".xlsx"],
} as const;

// 日志级别
export const LOG_LEVELS = {
  DEBUG: "debug",
  INFO: "info",
  WARN: "warn",
  ERROR: "error",
} as const;
