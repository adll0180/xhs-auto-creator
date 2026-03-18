// 颜色工具函数

// 将十六进制颜色转换为 RGB
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

// 将 RGB 转换为十六进制颜色
export function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// 生成随机颜色
export function getRandomColor(): string {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

// 生成配色方案
export function generateColorPalette(baseColor: string): {
  primary: string;
  light: string;
  dark: string;
  complement: string;
} {
  const rgb = hexToRgb(baseColor);
  if (!rgb) {
    return {
      primary: baseColor,
      light: baseColor,
      dark: baseColor,
      complement: baseColor,
    };
  }

  // 生成浅色版本
  const light = rgbToHex(
    Math.min(255, rgb.r + 40),
    Math.min(255, rgb.g + 40),
    Math.min(255, rgb.b + 40)
  );

  // 生成深色版本
  const dark = rgbToHex(
    Math.max(0, rgb.r - 40),
    Math.max(0, rgb.g - 40),
    Math.max(0, rgb.b - 40)
  );

  // 生成互补色
  const complement = rgbToHex(255 - rgb.r, 255 - rgb.g, 255 - rgb.b);

  return {
    primary: baseColor,
    light,
    dark,
    complement,
  };
}

// 预设颜色
export const presetColors = {
  // 小红书品牌色
  xhsRed: "#ff2442",
  xhsRedLight: "#fff5f5",
  xhsRedDark: "#e02040",

  // 常用状态色
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
  info: "#3b82f6",

  // 中性色
  gray50: "#f9fafb",
  gray100: "#f3f4f6",
  gray200: "#e5e7eb",
  gray300: "#d1d5db",
  gray400: "#9ca3af",
  gray500: "#6b7280",
  gray600: "#4b5563",
  gray700: "#374151",
  gray800: "#1f2937",
  gray900: "#111827",
};

// 获取颜色亮度
export function getColorBrightness(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  // 使用相对亮度公式
  return (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
}

// 判断是否为深色
export function isDarkColor(hex: string): boolean {
  return getColorBrightness(hex) < 128;
}

// 获取对比文字颜色（黑色或白色）
export function getContrastTextColor(hex: string): "#000000" | "#ffffff" {
  return isDarkColor(hex) ? "#ffffff" : "#000000";
}
