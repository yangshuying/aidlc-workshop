#!/bin/bash

# AWSomeShop Frontend 开发服务器启动脚本
set -e

echo "🚀 启动 AWSomeShop Frontend 开发服务器..."

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 18+"
    exit 1
fi

# 检查 npm 是否安装
if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装，请先安装 npm"
    exit 1
fi

# 安装依赖（如果 node_modules 不存在）
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖包..."
    npm install
fi

# 启动开发服务器
echo "🌟 启动开发服务器..."
echo "📍 前端地址: http://localhost:3000"
echo "🔗 后端代理: http://127.0.0.1:8000"

npm run dev
