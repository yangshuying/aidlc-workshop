#!/bin/bash

# 在虚拟环境中运行 AWSomeShop Backend 服务器
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
VENV_DIR="$PROJECT_DIR/venv"

echo "🚀 在虚拟环境中启动 AWSomeShop Backend..."

# 检查虚拟环境是否存在
if [ ! -d "$VENV_DIR" ]; then
    echo "❌ 虚拟环境不存在，请先运行 setup_venv.sh"
    exit 1
fi

# 激活虚拟环境
echo "🔧 激活虚拟环境..."
source "$VENV_DIR/bin/activate"

# 切换到项目目录
cd "$PROJECT_DIR"

# 启动服务器
echo "🌟 启动服务器..."
python start_server.py "$@"
