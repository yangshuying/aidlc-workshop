# 组件清单

## 应用包

### 后端 (backend/)
- **app/main.py** - FastAPI 应用入口和配置
- **app/routes/** - 6 个 API 路由模块
- **app/services/** - 14 个业务服务模块
- **app/models/** - 3 个数据模型模块（8 个表）
- **app/middleware/** - JWT 认证中间件
- **app/schemas/** - Pydantic Schema

### 前端 (frontend/)
- **src/pages/** - 10 个页面组件
- **src/components/** - 20+ UI 组件（分 9 个类别）
- **src/services/** - 9 个 API 服务模块
- **src/contexts/** - 1 个 Context（AuthContext）
- **src/types/** - TypeScript 类型定义
- **src/constants/** - 常量定义
- **src/utils/** - 工具函数

## 基础设施包
- **backend/aws/setup_cognito.py** - Cognito 配置脚本

## 共享包
- **data/** - SQLite 数据库文件

## 脚本
- **start-backend.sh** - 后端启动脚本
- **start-frontend.sh** - 前端启动脚本
- **start-all.sh** - 一键启动
- **backend/scripts/** - 虚拟环境设置脚本
- **backend/init_db.py** - 数据库初始化
- **backend/add_mock_products.py** - 测试数据
- **backend/create_test_user.py** - 测试用户

## 统计
- **总包数**: 2（后端 + 前端）
- **后端源文件**: ~25 个
- **前端源文件**: ~40 个
- **数据库表**: 8 个
- **API 端点**: ~30 个
