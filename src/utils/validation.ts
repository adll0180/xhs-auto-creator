// URL 验证
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// 小红书笔记链接验证
export function isXHSNoteUrl(url: string): boolean {
  if (!isValidUrl(url)) return false;

  const xhsPatterns = [
    /^https?:\/\/www\.xiaohongshu\.com\/explore\//,
    /^https?:\/\/xhslink\.com\//,
    /^https?:\/\/www\.xhslink\.com\//,
  ];

  return xhsPatterns.some((pattern) => pattern.test(url));
}

// 小红书商品链接验证
export function isXHSProductUrl(url: string): boolean {
  if (!isValidUrl(url)) return false;

  const patterns = [
    /^https?:\/\/www\.xiaohongshu\.com\/goods-detail\//,
    /^https?:\/\/www\.xiaohongshu\.com\/product\//,
  ];

  return patterns.some((pattern) => pattern.test(url));
}

// 邮箱验证
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// 手机号验证（中国大陆）
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
}

// 非空验证
export function isNotEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Object.keys(value).length > 0;
  return true;
}

// 长度验证
export function isValidLength(
  value: string,
  options: { min?: number; max?: number }
): boolean {
  const length = value.length;
  if (options.min !== undefined && length < options.min) return false;
  if (options.max !== undefined && length > options.max) return false;
  return true;
}

// 小红书标题长度验证（建议 20 字以内）
export function isValidXHSTitle(title: string): boolean {
  return isValidLength(title, { min: 1, max: 20 });
}

// 小红书正文长度验证（建议 1000 字以内）
export function isValidXHSContent(content: string): boolean {
  return isValidLength(content, { min: 1, max: 1000 });
}

// 标签验证
export function isValidTag(tag: string): boolean {
  return /^[\u4e00-\u9fa5a-zA-Z0-9]+$/.test(tag) && tag.length <= 20;
}

// API Key 格式验证（常见格式）
export function isValidApiKey(key: string, type?: "openai" | "claude" | "custom"): boolean {
  if (!key || key.length < 10) return false;

  switch (type) {
    case "openai":
      return key.startsWith("sk-") && key.length > 20;
    case "claude":
      return key.startsWith("sk-ant-") && key.length > 20;
    default:
      return true;
  }
}

// 文件大小验证
export function isValidFileSize(
  size: number,
  maxSizeMB: number
): boolean {
  return size <= maxSizeMB * 1024 * 1024;
}

// 图片格式验证
export function isValidImageType(filename: string): boolean {
  const validTypes = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"];
  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  return validTypes.includes(ext);
}

// 表单验证结果类型
export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

// 通用表单验证器
export function validateForm(
  data: Record<string, unknown>,
  rules: Record<
    string,
    {
      required?: boolean;
      validator?: (value: unknown) => boolean;
      message?: string;
      minLength?: number;
      maxLength?: number;
    }
  >
): ValidationResult {
  const errors: Record<string, string> = {};

  for (const [field, rule] of Object.entries(rules)) {
    const value = data[field];

    // 必填验证
    if (rule.required && !isNotEmpty(value)) {
      errors[field] = rule.message || `${field} 不能为空`;
      continue;
    }

    // 如果有值，进行其他验证
    if (isNotEmpty(value) && typeof value === "string") {
      // 最小长度
      if (rule.minLength && value.length < rule.minLength) {
        errors[field] =
          rule.message || `${field} 至少需要 ${rule.minLength} 个字符`;
        continue;
      }

      // 最大长度
      if (rule.maxLength && value.length > rule.maxLength) {
        errors[field] =
          rule.message || `${field} 最多 ${rule.maxLength} 个字符`;
        continue;
      }

      // 自定义验证
      if (rule.validator && !rule.validator(value)) {
        errors[field] = rule.message || `${field} 格式不正确`;
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
