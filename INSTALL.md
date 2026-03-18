# 安装包说明

## Mac 版本

**文件**: `xhs-auto-creator_0.1.0_aarch64.dmg` (5.0 MB)

**系统要求**:
- macOS 10.13 或更高版本
- Apple Silicon (M1/M2/M3) 或 Intel Mac

**安装步骤**:
1. 双击 `.dmg` 文件
2. 将应用拖拽到 Applications 文件夹
3. 首次运行可能需要前往 系统设置 > 隐私与安全 > 允许应用运行

---

## Windows 版本

**文件**: `xhs-auto-creator_0.1.0_x64.msi` (预计 4-5 MB)

**系统要求**:
- Windows 10 或更高版本
- 64位系统

**获取方式**:

### 方式一：GitHub Actions 自动构建（推荐）

1. 将代码推送到 GitHub
2. 创建并推送标签触发构建：
```bash
git tag v0.1.0
git push origin v0.1.0
```
3. 在 GitHub Releases 页面下载 Windows .msi 安装包

### 方式二：本地构建

在 Windows 机器上执行：

```powershell
# 1. 安装 Node.js 和 Rust
# 下载地址：https://nodejs.org/ 和 https://rustup.rs/

# 2. 克隆/解压项目
npm install
npm run build
npx tauri build

# 安装包将在 src-tauri\target\release\bundle\msi\ 目录生成
```

---

## 应用启动说明

### 首次启动
1. 启动应用后，会自动检查 Python 爬虫服务
2. 如果爬虫服务未启动，点击"启动爬虫服务"按钮
3. 或使用命令行启动爬虫：
   ```bash
   cd xhs-auto-creator/crawler
   python main.py
   ```

### 配置说明
1. 进入"设置"页面配置 AI API 密钥
2. 支持：通义千问、文心一言、智谱等国内 API
3. 配置小红书 Cookie（可选，用于发布功能）

---

## 项目结构

```
xhs-auto-creator/
├── src/                  # 前端 React 代码
├── src-tauri/           # Tauri 桌面端框架
├── crawler/             # Python 爬虫服务
└── dist/                # 构建输出
```

---

## 版本信息

- **版本**: v0.1.0
- **构建日期**: 2026-03-17
- **Tauri 版本**: v1.6.3
