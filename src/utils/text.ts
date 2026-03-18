// 文本处理工具函数

// 截断文本
export function truncate(text: string, maxLength: number, suffix = "..."): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - suffix.length) + suffix;
}

// 首字母大写
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

// 每个单词首字母大写
export function titleCase(text: string): string {
  return text
    .split(" ")
    .map((word) => capitalize(word))
    .join(" ");
}

// 转换为驼峰命名
export function toCamelCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, char) => char.toUpperCase());
}

// 转换为短横线命名
export function toKebabCase(text: string): string {
  return text
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();
}

// 转换为下划线命名
export function toSnakeCase(text: string): string {
  return text
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .replace(/[\s-]+/g, "_")
    .toLowerCase();
}

// 移除 HTML 标签
export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "");
}

// 转义 HTML 特殊字符
export function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}

// 反转义 HTML 特殊字符
export function unescapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#039;": "'",
  };
  return text.replace(/&amp;|&lt;|&gt;|&quot;|&#039;/g, (entity) => map[entity]);
}

// 移除多余空白
export function removeExtraWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

// 提取关键词
export function extractKeywords(text: string, minLength = 2): string[] {
  // 简单的中文分词模拟
  const words = text.match(/[\u4e00-\u9fa5]{2,}|[a-zA-Z]+/g) || [];
  const frequency: Record<string, number> = {};

  words.forEach((word) => {
    if (word.length >= minLength) {
      frequency[word] = (frequency[word] || 0) + 1;
    }
  });

  return Object.entries(frequency)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([word]) => word);
}

// 生成摘要
export function generateSummary(text: string, maxLength = 100): string {
  const cleanText = stripHtml(text);
  return truncate(cleanText, maxLength);
}

// 统计字数
export function countWords(text: string): {
  total: number;
  chinese: number;
  english: number;
  spaces: number;
} {
  const chinese = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const english = (text.match(/[a-zA-Z]+/g) || []).length;
  const spaces = (text.match(/\s/g) || []).length;

  return {
    total: text.length,
    chinese,
    english,
    spaces,
  };
}

// 高亮关键词
export function highlightKeywords(
  text: string,
  keywords: string[],
  highlightClass = "highlight"
): string {
  let result = text;
  keywords.forEach((keyword) => {
    const regex = new RegExp(`(${escapeRegExp(keyword)})`, "gi");
    result = result.replace(
      regex,
      `<span class="${highlightClass}">$1</span>`
    );
  });
  return result;
}

// 转义正则表达式特殊字符
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// 生成唯一 ID
export function generateId(length = 8): string {
  return Math.random()
    .toString(36)
    .substring(2, 2 + length);
}

// 格式化文件大小
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";

  const units = ["B", "KB", "MB", "GB", "TB"];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + units[i];
}

// 复制到剪贴板（带反馈）
export async function copyToClipboard(
  text: string
): Promise<{ success: boolean; message: string }> {
  try {
    await navigator.clipboard.writeText(text);
    return { success: true, message: "已复制到剪贴板" };
  } catch (err) {
    // 降级方案
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();

    try {
      document.execCommand("copy");
      return { success: true, message: "已复制到剪贴板" };
    } catch {
      return { success: false, message: "复制失败，请手动复制" };
    } finally {
      document.body.removeChild(textarea);
    }
  }
}
