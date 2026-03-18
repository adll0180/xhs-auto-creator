#!/bin/bash
# Mac 构建脚本

set -e

echo "🍎 开始构建 Mac 版本..."

# 清理之前的构建
echo "清理之前的构建..."
rm -rf src-tauri/target/release/bundle

# 安装依赖
echo "安装依赖..."
npm install

# 构建前端
echo "构建前端..."
npm run build

# 构建 Tauri 应用
echo "构建 Tauri 应用..."
cd src-tauri
cargo build --release

# 打包
echo "打包应用..."
npx tauri bundle --release

echo "✅ Mac 构建完成！"
echo "安装包位置: src-tauri/target/release/bundle/"
ls -la target/release/bundle/
