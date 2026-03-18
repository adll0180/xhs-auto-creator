# 构建 Windows 安装包

## 方法：使用 GitHub Actions（推荐）

由于 Mac 上交叉编译 Windows 需要大量依赖，最简单的方法是使用 GitHub Actions 自动构建。

### 步骤：

1. **在 GitHub 上创建仓库**
   - 访问 https://github.com/new
   - 创建名为 `xhs-auto-creator` 的仓库

2. **推送代码到 GitHub**
   ```bash
   cd /Users/ad/Desktop/claude/xhs-auto-creator
   git init
   git add .
   git commit -m "Initial release v0.1.0"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/xhs-auto-creator.git
   git push -u origin main
   ```

3. **触发自动构建**
   ```bash
   git tag v0.1.0
   git push origin v0.1.0
   ```

4. **下载构建结果**
   - 前往 GitHub 仓库的 Actions 页面
   - 等待 build-windows 任务完成
   - 在 Releases 页面下载 Windows .msi 安装包

---

## 备选：本地构建（需要 Windows 机器）

如果你有 Windows 电脑：

```powershell
# 1. 安装 Node.js (https://nodejs.org/)
# 2. 安装 Rust (https://rustup.rs/)

# 3. 解压项目到 Windows
# 4. 在项目目录执行：
npm install
npm run build
npx tauri build

# Windows 安装包将生成在：
# src-tauri\target\release\bundle\msi\
```

---

## 当前状态

✅ Mac 安装包已就绪：`xhs-auto-creator_0.1.0_aarch64.dmg`

⏳ Windows 安装包：需要 GitHub Actions 或 Windows 机器构建
