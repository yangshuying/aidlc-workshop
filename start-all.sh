#!/bin/bash

# AWSomeShop 完整服务启动脚本
# 同时启动后端和前端服务

set -e

echo "=========================================="
echo "🚀 AWSomeShop 完整服务启动"
echo "=========================================="
echo ""

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# 启动后端服务（后台运行）
echo "1️⃣  启动后端服务..."
cd "$SCRIPT_DIR"
bash start-backend.sh &
BACKEND_PID=$!

# 等待后端启动
echo "⏳ 等待后端服务启动..."
sleep 5

# 检查后端是否成功启动
if ! ps -p $BACKEND_PID > /dev/null; then
    echo "❌ 后端服务启动失败"
    exit 1
fi

echo "✅ 后端服务已启动 (PID: $BACKEND_PID)"
echo ""

# 启动前端服务
echo "2️⃣  启动前端服务..."
cd "$SCRIPT_DIR"
bash start-frontend.sh &
FRONTEND_PID=$!

echo ""
echo "=========================================="
echo "✅ 所有服务已启动"
echo "=========================================="
echo "后端 PID: $BACKEND_PID"
echo "前端 PID: $FRONTEND_PID"
echo ""
echo "📍 前端地址: http://localhost:3000"
echo "📍 后端 API: http://127.0.0.1:8000"
echo "📚 API 文档: http://127.0.0.1:8000/docs"
echo ""
echo "按 Ctrl+C 停止所有服务"
echo "=========================================="

# 捕获退出信号，停止所有服务
trap "echo ''; echo '🛑 停止所有服务...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM

# 等待进程
wait
