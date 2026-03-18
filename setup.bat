@echo off
chcp 65001 >nul
echo ================================
echo 小红书爆文助手 - 环境初始化
echo ================================
echo.

:: 检查 Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js 未安装
    echo 请访问 https://nodejs.org/ 下载安装
    pause
    exit /b 1
)
echo ✅ Node.js:
node --version

:: 检查 Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python 未安装
    echo 请访问 https://www.python.org/downloads/ 下载安装
    pause
    exit /b 1
)
echo ✅ Python:
python --version

:: 检查 Rust
rustc --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Rust 未安装
    echo.
    echo 请访问 https://www.rust-lang.org/tools/install 下载安装
    echo 或运行: winget install Rustlang.Rustup
    pause
    exit /b 1
)
echo ✅ Rust:
rustc --version

echo.
echo 📦 安装前端依赖...
npm install

echo.
echo 📦 安装 Python 依赖...
cd crawler
pip install -r requirements.txt

echo.
echo 🌐 安装 Playwright 浏览器...
playwright install chromium

cd ..

echo.
echo ================================
echo ✅ 环境初始化完成!
echo ================================
echo.
echo 启动开发服务器:
echo   1. 启动爬虫服务: cd crawler ^&^& python xhs_crawler.py
echo   2. 启动应用: npm run tauri:dev
echo.
pause
