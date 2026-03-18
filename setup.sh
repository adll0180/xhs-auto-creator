#!/bin/bash
# 项目初始化脚本

set -e

echo "================================"
echo "小红书爆文助手 - 环境初始化"
echo "================================"

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装"
    echo "请访问 https://nodejs.org/ 下载安装"
    exit 1
fi
echo "✅ Node.js: $(node --version)"

# 检查 Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 未安装"
    echo "请访问 https://www.python.org/downloads/ 下载安装"
    exit 1
fi
echo "✅ Python: $(python3 --version)"

# 检查 Rust
if ! command -v rustc &> /dev/null; then
    echo "⚠️  Rust 未安装"
    echo ""
    echo "请选择安装方式:"
    echo "1. 自动安装 (推荐)"
    echo "2. 手动安装"
    echo ""
    read -p "请选择 [1/2]: " choice

    if [ "$choice" = "1" ]; then
        echo "开始安装 Rust..."
        curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
        source "$HOME/.cargo/env"
    else
        echo "请手动安装 Rust:"
        echo "  访问: https://www.rust-lang.org/tools/install"
        echo "  或运行: curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh"
        exit 1
    fi
fi
echo "✅ Rust: $(rustc --version)"

# 安装前端依赖
echo ""
echo "📦 安装前端依赖..."
npm install

# 安装 Python 依赖
echo ""
echo "📦 安装 Python 依赖..."
cd crawler
pip3 install -r requirements.txt

# 安装 Playwright 浏览器
echo ""
echo "🌐 安装 Playwright 浏览器..."
playwright install chromium

cd ..

echo ""
echo "================================"
echo "✅ 环境初始化完成!"
echo "================================"
echo ""
echo "启动开发服务器:"
echo "  1. 启动爬虫服务: cd crawler && python3 xhs_crawler.py"
echo "  2. 启动应用: npm run tauri:dev"
echo ""
