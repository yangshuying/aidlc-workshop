#!/bin/bash

# 设置 Python 虚拟环境脚本
set -e

VENV_DIR="venv"
PYTHON_VERSION="python3"

echo "🚀 设置 AWSomeShop Backend 虚拟环境..."

# 检查 Python 版本
if ! command -v $PYTHON_VERSION &> /dev/null; then
    echo "❌ Python3 未安装，请先安装 Python 3.8+"
    exit 1
fi

# 创建虚拟环境
if [ ! -d "$VENV_DIR" ]; then
    echo "📦 创建虚拟环境..."
    $PYTHON_VERSION -m venv $VENV_DIR
fi

# 激活虚拟环境
echo "🔧 激活虚拟环境..."
source $VENV_DIR/bin/activate

# 升级 pip
echo "⬆️ 升级 pip..."
pip install --upgrade pip

# 安装依赖
if [ -f "requirements.txt" ]; then
    echo "📚 安装依赖包..."
    pip install -r requirements.txt
fi

echo "✅ 虚拟环境设置完成！"
echo "💡 使用 'source venv/bin/activate' 激活虚拟环境"
