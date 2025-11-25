#!/bin/bash

# AWSomeShop 后端服务启动脚本
# 使用 SQLite 数据库（本地开发模式）

set -e

echo "=========================================="
echo "🚀 AWSomeShop 后端服务启动"
echo "=========================================="

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"

# 检查 Python 是否安装
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 未安装，请先安装 Python 3.11+"
    exit 1
fi

# 检查虚拟环境是否存在
if [ ! -d "$BACKEND_DIR/venv" ]; then
    echo "📦 虚拟环境不存在，正在创建..."
    cd "$BACKEND_DIR"
    bash scripts/setup_venv.sh
    cd "$SCRIPT_DIR"
fi

# 激活虚拟环境
echo "🔧 激活虚拟环境..."
source "$BACKEND_DIR/venv/bin/activate"

# 切换到后端目录
cd "$BACKEND_DIR"

# 检查数据库是否初始化
if [ ! -f "$SCRIPT_DIR/data/awsomeshop.db" ]; then
    echo "🗄️  初始化数据库..."
    python init_db.py
    
    echo "📝 添加测试数据..."
    python add_mock_products.py
    
    echo "👤 创建测试用户..."
    python create_test_user.py
fi

# 启动服务器
echo ""
echo "=========================================="
echo "✅ 启动后端服务器..."
echo "=========================================="
echo "📍 API 地址: http://127.0.0.1:8000"
echo "📚 API 文档: http://127.0.0.1:8000/docs"
echo "🗄️  数据库: SQLite (../data/awsomeshop.db)"
echo "🔐 认证模式: Mock Cognito (本地模拟)"
echo ""
echo "测试账户:"
echo "  管理员: admin@awsomeshop.com / password123"
echo "  员工: employee@awsomeshop.com / password123"
echo ""
echo "按 Ctrl+C 停止服务器"
echo "=========================================="
echo ""

python start_server.py
