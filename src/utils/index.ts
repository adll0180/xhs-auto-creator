export {
  formatDate,
  formatNumber,
} from "./format";

export {
  isValidUrl,
  isXHSNoteUrl,
  isXHSProductUrl,
  isValidEmail,
  isValidPhone,
  isNotEmpty,
  isValidLength,
  isValidXHSTitle,
  isValidXHSContent,
  isValidTag,
  isValidApiKey,
  isValidFileSize,
  isValidImageType,
  validateForm,
  type ValidationResult,
} from "./validation";

export {
  hexToRgb,
  rgbToHex,
  getRandomColor,
  generateColorPalette,
  presetColors,
  getColorBrightness,
  isDarkColor,
  getContrastTextColor,
} from "./color";

export {
  truncate,
  capitalize,
  titleCase,
  toCamelCase,
  toKebabCase,
  toSnakeCase,
  stripHtml,
  escapeHtml,
  unescapeHtml,
  removeExtraWhitespace,
  extractKeywords,
  generateSummary,
  countWords,
  highlightKeywords,
  generateId,
  formatFileSize,
  copyToClipboard,
} from "./text";
