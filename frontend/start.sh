#!/bin/bash
# ========================================
# AWSomeShop Frontend 启动脚本 (Bash)
# ========================================

echo ""
echo "========================================"
echo "  AWSomeShop Frontend 启动脚本"
echo "========================================"
echo ""

# 切换到脚本所在目录
cd "$(dirname "$0")"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
GRAY='\033[0;37m'
NC='\033[0m' # No Color

# 检查 Node.js 是否安装
echo -e "${YELLOW}[1/3] 检查 Node.js 环境...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ 未检测到 Node.js，请先安装 Node.js 18+${NC}"
    echo -e "${YELLOW}下载地址: https://nodejs.org/${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node --version)${NC}"

# 检查 npm 是否安装
if ! command -v npm &> /dev/null; then
    echo -e "${RED}✗ 未检测到 npm${NC}"
    exit 1
fi
echo -e "${GREEN}✓ npm $(npm --version)${NC}"

# 检查 node_modules 是否存在
echo ""
echo -e "${YELLOW}[2/3] 检查依赖包...${NC}"
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}安装依赖包...${NC}"
    echo -e "${YELLOW}这可能需要几分钟时间，请耐心等待...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ 依赖安装失败${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ 依赖安装完成${NC}"
else
    echo -e "${GREEN}✓ 依赖包已存在${NC}"
    echo ""
    echo -e "${GRAY}提示: 如需重新安装依赖，请运行: npm install${NC}"
fi

# 启动开发服务器
echo ""
echo -e "${YELLOW}[3/3] 启动开发服务器...${NC}"
echo ""
echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}  开发服务器信息${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""
echo -e "前端地址: ${GREEN}http://localhost:3000${NC}"
echo -e "后端 API: ${GREEN}http://127.0.0.1:8000${NC}"
echo ""
echo -e "${YELLOW}提示: 请确保后端服务器已启动${NC}"
echo -e "${YELLOW}按 Ctrl+C 停止服务器${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""

npm run dev

# 如果服务器异常退出
if [ $? -ne 0 ]; then
    echo ""
    echo -e "${RED}✗ 开发服务器启动失败${NC}"
fi
