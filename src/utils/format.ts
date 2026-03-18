// 数字格式化
export function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + "w";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "k";
  }
  return num.toString();
}

// 日期格式化
export function formatDate(date: string | Date): string {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();

  // 小于1分钟
  if (diff < 60000) {
    return "刚刚";
  }
  // 小于1小时
  if (diff < 3600000) {
    return Math.floor(diff / 60000) + "分钟前";
  }
  // 小于24小时
  if (diff < 86400000) {
    return Math.floor(diff / 3600000) + "小时前";
  }
  // 小于7天
  if (diff < 604800000) {
    return Math.floor(diff / 86400000) + "天前";
  }

  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// 时间格式化（完整）
export function formatDateTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// URL 提取笔记ID
export function extractNoteId(url: string): string | null {
  const patterns = [
    /xiaohongshu\.com\/explore\/(\w+)/,
    /xhslink\.com\/(\w+)/,
    /\/explore\/(\w+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }
  return null;
}

// 验证小红书链接
export function isValidXHSUrl(url: string): boolean {
  return /(xiaohongshu\.com|xhslink\.com)/.test(url);
}

// 复制到剪贴板
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error("复制失败:", err);
    return false;
  }
}

// 文本截断
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

// 生成唯一ID
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

// 文件大小格式化
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}
