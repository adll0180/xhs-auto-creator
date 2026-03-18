# 小红书爆款笔记自动生成器

一款面向小红书内容创作者和电商卖家的AI辅助工具，帮助用户快速生成爆款笔记、追踪热点、转化痛点为卖点。

## ✨ 核心功能

### 1. 爆款笔记拆解
- 录入小红书笔记链接
- AI自动分析爆点（标题公式、内容结构、钩子设计、视觉风格）
- 生成可复用的内容模板
- 一键生成相似风格图片

### 2. 热点生成
- 抓取小红书实时热搜榜
- 结合行业标签筛选相关热点
- AI自动生成蹭热点笔记
- 支持批量生成和定时发布

### 3. 差评转化
- 抓取评论区差评
- AI提取痛点关键词
- 转化为产品卖点
- 生成种草带货文案

## 🛠️ 技术栈

- **桌面端**: Tauri (Rust + React + TypeScript)
- **前端**: React 18 + TailwindCSS + Zustand
- **后端**: Rust + SQLite
- **爬虫**: Python + Playwright
- **AI服务**: 通义千问/文心一言/智谱 (国内API优先)
- **图像生成**: 通义万相/Midjourney API

## 📦 环境要求

### 必需环境
- [Node.js](https://nodejs.org/) (v18+)
- [Rust](https://www.rust-lang.org/tools/install)
- [Python](https://www.python.org/) (v3.9+)

### Mac 用户
```bash
# 安装 Xcode 命令行工具
xcode-select --install

# 安装 Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# 安装 Node.js (使用 Homebrew)
brew install node

# 安装 Python 依赖
cd crawler
pip install -r requirements.txt
playwright install
```

### Windows 用户
1. 安装 [Node.js](https://nodejs.org/)
2. 安装 [Rust](https://www.rust-lang.org/tools/install)
3. 安装 [Python](https://www.python.org/downloads/)
4. 安装 Playwright: `pip install playwright && playwright install`

## 🚀 开发运行

### 1. 安装前端依赖
```bash
npm install
```

### 2. 运行开发服务器
```bash
# 启动爬虫服务 (在另一个终端)
cd crawler
python xhs_crawler.py

# 启动 Tauri 应用
npm run tauri:dev
```

## 📁 项目结构

```
xhs-auto-creator/
├── src/                    # 前端源码
│   ├── components/        # 组件
│   │   ├── common/       # 通用组件 (Toast, Modal, Loading)
│   │   ├── note/         # 笔记组件 (Editor, Preview, Schedule)
│   │   ├── dashboard/    # 仪表盘组件 (Stats, Chart, Templates)
│   │   ├── batch/        # 批量操作组件
│   │   ├── search/       # 搜索组件
│   │   ├── activity/     # 活动日志组件
│   │   └── settings/     # 设置组件 (Data, Logs, Shortcuts)
│   ├── pages/            # 页面
│   ├── hooks/            # 自定义 Hooks
│   ├── services/         # API服务
│   ├── store/            # 状态管理 (Zustand)
│   ├── utils/            # 工具函数
│   ├── types/            # TypeScript类型
│   └── constants/        # 常量配置
├── src-tauri/            # Tauri后端 (Rust)
│   ├── src/
│   │   ├── commands/     # 命令处理器 (config, crawler, file, generator, note, system)
│   │   ├── db/           # 数据库
│   │   └── services/     # 业务逻辑
│   └── icons/            # 应用图标
├── crawler/              # Python爬虫
│   ├── xhs_crawler.py    # 爬虫实现
│   ├── api_server.py     # FastAPI 服务
│   └── requirements.txt  # Python依赖
└── README.md
```

## 🧩 组件清单

### 通用组件 (common/)
- `Toast` / `ToastContainer` - 全局通知系统
- `Modal` / `ConfirmModal` - 模态框组件
- `Loading` - 加载状态
- `EmptyState` - 空状态展示
- `ErrorBoundary` - 错误边界

### 笔记组件 (note/)
- `NoteEditor` - 完整笔记编辑器（标题、内容、标签、图片）
- `XHSPreview` / `XHSPreviewCard` - 小红书风格预览
- `SchedulePublishModal` - 定时发布弹窗
- `TemplateCard` / `TemplateLibrary` - 模板管理

### 批量操作组件 (batch/)
- `BatchOperations` - 批量操作弹窗
- `SelectionBar` - 多选工具栏

### 搜索组件 (search/)
- `SearchBar` - 搜索栏（带防抖、筛选面板）

### 活动日志 (activity/)
- `ActivityLog` - 活动历史时间线

### 设置组件 (settings/)
- `DataManagement` - 数据导入/导出/清空
- `LogViewer` - 日志查看器（带筛选、导出）
- `ShortcutHelp` - 快捷键帮助弹窗

## 🎣 Hooks 清单

### 异步操作
- `useAsync` - 异步请求管理（loading, error, data）
- `useDebounceAsync` - 防抖异步请求

### UI 交互
- `useClipboard` - 剪贴板操作
- `useKeyboard` - 键盘快捷键（含预设快捷键配置）
- `useNotification` - 通知管理（含桌面通知）
- `useSoundNotification` - 声音提醒

### 存储
- `useLocalStorage` - 本地存储（支持 JSON）
- `useSessionStorage` - 会话存储
- `useRecentItems` - 最近访问记录

### 分页与滚动
- `usePagination` - 分页逻辑
- `useScrollPosition` - 滚动位置监听
- `useInfiniteScroll` - 无限滚动
- `useScrollToTop` - 回到顶部
- `useStickyHeader` - 固定头部检测

## 🛠️ 工具函数

### validation - 表单验证
- `isValidUrl`, `isXHSNoteUrl`, `isXHSProductUrl` - URL 验证
- `isValidEmail`, `isValidPhone` - 格式验证
- `isValidXHSTitle`, `isValidXHSContent` - 小红书格式验证
- `validateForm` - 通用表单验证器

### format - 格式化
- `formatDate`, `formatRelativeTime` - 日期格式化
- `formatNumber`, `formatDuration` - 数字格式化

### text - 文本处理
- `truncate`, `capitalize`, `titleCase` - 文本格式化
- `stripHtml`, `escapeHtml` - HTML 处理
- `extractKeywords`, `generateSummary` - 关键词提取
- `copyToClipboard` - 复制到剪贴板

### color - 颜色工具
- `hexToRgb`, `rgbToHex` - 颜色转换
- `generateColorPalette` - 配色方案生成
- `isDarkColor`, `getContrastTextColor` - 颜色判断
- `presetColors` - 预设颜色

## ⌨️ 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl + N` | 新建笔记 |
| `Ctrl + S` | 保存 |
| `Ctrl + K` | 搜索 |
| `Ctrl + Shift + A` | 拆解笔记 |
| `Ctrl + Shift + G` | 生成笔记 |
| `Ctrl + Shift + P` | 发布 |
| `Ctrl + 1` | 首页 |
| `Ctrl + 2` | 爆款拆解 |
| `Ctrl + 3` | 热点生成 |
| `Ctrl + 4` | 差评转化 |
| `Ctrl + 5` | 笔记管理 |
| `Ctrl + 6` | 设置 |
| `Escape` | 关闭/取消 |

## 🔧 功能配置

### AI服务配置
1. 进入「设置」页面
2. 选择AI服务提供商（通义千问/文心一言/智谱）
3. 填写API Key
4. 测试连接

### 小红书登录
1. 进入「设置」→「账号设置」
2. 选择扫码登录（推荐）或手动输入Cookie
3. 登录成功后即可使用发布功能

### 代理配置
如需高频操作，可在「设置」→「代理设置」中配置代理池

## 📱 构建打包

### 构建桌面应用
```bash
# 构建所有平台
npm run tauri:build

# 输出目录
# Mac: src-tauri/target/release/bundle/macos/
# Windows: src-tauri/target/release/bundle/msi/
```

## ⚠️ 注意事项

1. **合规使用**：请遵守小红书用户协议和相关法律法规
2. **账号安全**：建议控制发布频率，避免触发平台风控
3. **Cookie保护**：账号Cookie仅存储在本地，请勿泄露
4. **API限额**：注意AI服务的调用频率和额度限制

## 🗺️ 路线图

- [x] 项目框架搭建
- [x] 前端UI开发
- [x] Python爬虫模块
- [x] Rust后端基础
- [ ] AI服务集成
- [ ] 发布功能完善
- [ ] 移动端适配 (Tauri 2.0)

## 📝 开源协议

MIT License

## 🤝 贡献

欢迎提交 Issue 和 PR！
