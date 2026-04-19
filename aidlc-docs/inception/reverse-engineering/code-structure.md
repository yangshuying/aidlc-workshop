# 代码结构

## 构建系统
- **后端**: pip (requirements.txt)，Python 虚拟环境
- **前端**: npm (package.json)，Vite 构建工具

## 关键模块层次

```mermaid
graph TD
    subgraph Backend
        Main["main.py<br/>FastAPI 入口"]
        Config["config.py<br/>配置管理"]
        DB["database.py<br/>数据库连接"]
        Routes["routes/<br/>API 路由"]
        Services["services/<br/>业务逻辑"]
        Models["models/<br/>数据模型"]
        MW["middleware/<br/>JWT 中间件"]
    end

    Main --> Config
    Main --> DB
    Main --> Routes
    Routes --> MW
    Routes --> Services
    Services --> Models
    Models --> DB
```

## 文件清单

### 后端文件
- `backend/app/main.py` - FastAPI 应用入口，路由注册，CORS 配置，异常处理
- `backend/app/config.py` - Pydantic Settings 配置管理，支持 SQLite/RDS/Cognito
- `backend/app/database.py` - SQLAlchemy 引擎和会话管理
- `backend/app/models/user.py` - User, CreditBalance, CreditTransaction 模型
- `backend/app/models/product.py` - Product 模型
- `backend/app/models/shopping.py` - ShoppingCart, CartItem, Redemption, RedemptionItem 模型
- `backend/app/routes/auth_routes.py` - 登录/登出/刷新令牌 API
- `backend/app/routes/product_routes.py` - 产品 CRUD API
- `backend/app/routes/user_routes.py` - 员工管理 API
- `backend/app/routes/cart_routes.py` - 购物车 CRUD API
- `backend/app/routes/redemption_routes.py` - 兑换和积分 API
- `backend/app/routes/report_routes.py` - 报告分析 API
- `backend/app/services/cognito_service.py` - AWS Cognito 集成
- `backend/app/services/mock_cognito.py` - 本地模拟 Cognito
- `backend/app/services/product_service.py` - 产品业务逻辑
- `backend/app/services/cart_service.py` - 购物车业务逻辑
- `backend/app/services/credit_service.py` - 积分管理
- `backend/app/services/redemption_service.py` - 兑换处理
- `backend/app/services/employee_service.py` - 员工管理
- `backend/app/services/analytics_service.py` - 数据分析
- `backend/app/services/category_service.py` - 分类管理
- `backend/app/services/validation_service.py` - 数据验证
- `backend/app/services/error_handler.py` - 错误处理
- `backend/app/services/notification_service.py` - 通知服务
- `backend/app/services/database_service.py` - 数据库操作
- `backend/app/middleware/jwt_middleware.py` - JWT 认证中间件
- `backend/app/schemas/base.py` - 基础 Schema
- `backend/init_db.py` - 数据库初始化脚本
- `backend/add_mock_products.py` - 测试数据脚本
- `backend/create_test_user.py` - 测试用户脚本
- `backend/start_server.py` - 服务器启动脚本

### 前端文件
- `frontend/src/main.tsx` - 应用入口
- `frontend/src/App.tsx` - 根组件，路由配置
- `frontend/src/contexts/AuthContext.tsx` - 认证上下文
- `frontend/src/services/api.ts` - API 客户端基础
- `frontend/src/services/auth.ts` - 认证服务
- `frontend/src/services/product.ts` - 产品服务
- `frontend/src/services/cart.ts` - 购物车服务
- `frontend/src/services/credit.ts` - 积分服务
- `frontend/src/services/user.ts` - 用户服务
- `frontend/src/services/report.ts` - 报告服务
- `frontend/src/types/index.ts` - TypeScript 类型定义
- `frontend/src/constants/index.ts` - 常量定义
- `frontend/src/pages/` - 页面组件（10+ 页面）
- `frontend/src/components/` - UI 组件（20+ 组件）

## 设计模式

### 分层架构 (后端)
- **位置**: 整个后端
- **目的**: 关注点分离
- **实现**: Routes → Services → Models

### 依赖注入 (后端)
- **位置**: FastAPI Depends
- **目的**: 数据库会话和认证的注入
- **实现**: `get_db()`, `get_current_user()`, `require_admin()`

### Context API (前端)
- **位置**: AuthContext
- **目的**: 全局认证状态管理
- **实现**: React Context + Provider 模式

### API 客户端模式 (前端)
- **位置**: services/api.ts
- **目的**: 统一 HTTP 请求处理
- **实现**: 封装 fetch，自动附加 JWT 令牌

## 关键依赖

### 后端
| 依赖 | 版本 | 用途 |
|------|------|------|
| FastAPI | 0.115.0 | Web 框架 |
| SQLAlchemy | 2.0.36 | ORM |
| python-jose | 3.3.0 | JWT 处理 |
| Pydantic | 2.10.0 | 数据验证 |
| boto3 | 1.35.0 | AWS SDK |
| uvicorn | 0.32.0 | ASGI 服务器 |

### 前端
| 依赖 | 版本 | 用途 |
|------|------|------|
| React | 18.2 | UI 框架 |
| TypeScript | 5.2.2 | 类型系统 |
| Ant Design | 5.12 | UI 组件库 |
| Tailwind CSS | 3.3.5 | CSS 框架 |
| React Router | 6.20 | 路由 |
| Vite | 5.0 | 构建工具 |
