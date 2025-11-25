#!/bin/bash

# AWSomeShop Frontend 部署脚本
# 使用方法: ./deploy.sh [环境]
# 环境选项: dev, test, staging, prod

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查参数
ENVIRONMENT=${1:-dev}

if [[ ! "$ENVIRONMENT" =~ ^(dev|test|staging|prod)$ ]]; then
    log_error "无效的环境参数: $ENVIRONMENT"
    log_info "支持的环境: dev, test, staging, prod"
    exit 1
fi

log_info "开始部署到 $ENVIRONMENT 环境..."

# 检查依赖
log_info "检查依赖..."
if ! command -v node &> /dev/null; then
    log_error "Node.js 未安装"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    log_error "npm 未安装"
    exit 1
fi

# 安装依赖
log_info "安装依赖..."
npm ci

# 类型检查
log_info "执行类型检查..."
npx tsc --noEmit

# 代码检查
log_info "执行代码检查..."
npm run lint

# 构建项目
log_info "构建项目..."
case $ENVIRONMENT in
    "dev")
        npm run build:dev
        ;;
    "test")
        npm run build:test
        ;;
    "staging")
        npm run build:staging
        ;;
    "prod")
        npm run build
        ;;
esac

# 检查构建结果
if [ ! -d "dist" ]; then
    log_error "构建失败，dist 目录不存在"
    exit 1
fi

log_success "构建完成"

# 部署到对应环境
case $ENVIRONMENT in
    "dev")
        log_info "部署到开发环境..."
        # 本地开发服务器
        npm run preview
        ;;
    "test")
        log_info "部署到测试环境..."
        # 这里可以添加测试环境部署逻辑
        log_warning "测试环境部署逻辑待实现"
        ;;
    "staging")
        log_info "部署到预生产环境..."
        # 这里可以添加预生产环境部署逻辑
        log_warning "预生产环境部署逻辑待实现"
        ;;
    "prod")
        log_info "部署到生产环境..."
        # 这里可以添加生产环境部署逻辑
        log_warning "生产环境部署逻辑待实现"
        ;;
esac

log_success "部署完成！"
log_info "环境: $ENVIRONMENT"
log_info "构建时间: $(date)"
log_info "构建大小: $(du -sh dist | cut -f1)"
