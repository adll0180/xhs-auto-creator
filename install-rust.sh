#!/bin/bash
# Rust 安装脚本

set -e

echo "================================"
echo "Rust 安装脚本"
echo "================================"

# 检查是否已安装
if command -v rustc &> /dev/null; then
    echo "Rust 已安装:"
    rustc --version
    cargo --version
    exit 0
fi

echo "开始下载 Rust 安装器..."

# 使用官方源
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y

# 加载环境变量
source "$HOME/.cargo/env"

echo ""
echo "================================"
echo "Rust 安装完成!"
echo "================================"
echo ""
rustc --version
cargo --version
echo ""
echo "请运行: source ~/.cargo/env"
echo "或重新打开终端"
