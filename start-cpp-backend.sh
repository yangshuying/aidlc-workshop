#!/bin/bash
# AWSomeShop C++ 后端构建和启动脚本

set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR/cpp-backend"

echo "🔧 AWSomeShop C++ 后端构建脚本"
echo "================================"

# 检查依赖
if ! command -v cmake &> /dev/null; then
    echo "❌ 请先安装 CMake: brew install cmake"
    exit 1
fi

if ! command -v conan &> /dev/null; then
    echo "❌ 请先安装 Conan: pip install conan"
    exit 1
fi

# 检测 Conan profile
if ! conan profile show default &> /dev/null 2>&1; then
    echo "📋 创建 Conan 默认 profile..."
    conan profile detect
fi

# 安装依赖（已有 build/ 时跳过）
if [ ! -f "build/CMakePresets.json" ]; then
    echo "📦 安装 Conan 依赖..."
    conan install . --output-folder=build --build=missing
else
    echo "✅ Conan 依赖已安装"
fi

# 配置 CMake
echo "⚙️  配置 CMake..."
cmake --preset conan-release

# 编译
echo "🔨 编译中..."
cmake --build build --config Release -j$(sysctl -n hw.ncpu 2>/dev/null || nproc)

echo "✅ 编译完成"

# 确保数据目录存在
mkdir -p "$SCRIPT_DIR/data"

# 启动服务器
echo ""
echo "🚀 启动 C++ 后端服务器..."
echo "🌐 API 地址: http://127.0.0.1:8002"
echo "📊 健康检查: http://127.0.0.1:8002/api/health"
echo ""
echo "测试账户:"
echo "  管理员: admin@awsomeshop.com / password123"
echo "  员工:   employee@awsomeshop.com / password123"
echo ""
echo "按 Ctrl+C 停止服务器"
echo ""

./build/awsomeshop-server
