#!/bin/bash

# AWSomeShop 前端服务启动脚本
# 连接到本地后端服务

set -e

echo "=========================================="
echo "🚀 AWSomeShop 前端服务启动"
echo "=========================================="

# 切换到前端目录
cd frontend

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

# 检查并安装依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖包..."
    npm install
else
    echo "✅ 依赖包已安装"
fi

# 启动开发服务器
echo ""
echo "=========================================="
echo "✅ 启动前端开发服务器..."
echo "=========================================="
echo "📍 前端地址: http://localhost:3000"
echo "🔗 后端 API: http://127.0.0.1:8000"
echo ""
echo "测试账户:"
echo "  管理员: admin@awsomeshop.com / password123"
echo "  员工: employee@awsomeshop.com / password123"
echo ""
echo "按 Ctrl+C 停止服务器"
echo "=========================================="
echo ""

npm run dev
