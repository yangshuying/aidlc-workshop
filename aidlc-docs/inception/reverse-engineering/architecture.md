# 系统架构

## 系统概述
AWSomeShop 采用前后端分离架构，后端使用 Python/FastAPI 提供 RESTful API，前端使用 React/TypeScript 构建 SPA 应用。数据存储使用 SQLite（开发）/ PostgreSQL（生产）。

## 架构图

```mermaid
graph TB
    subgraph Frontend["前端 (React SPA)"]
        UI["UI 组件<br/>Ant Design + Tailwind"]
        Router["React Router v6"]
        AuthCtx["AuthContext"]
        Services["API 服务层"]
    end

    subgraph Backend["后端 (FastAPI)"]
        Routes["API 路由层"]
        Middleware["JWT 中间件"]
        BizServices["业务服务层"]
        Models["数据模型层<br/>SQLAlchemy"]
    end

    subgraph Storage["数据存储"]
        SQLite["SQLite (开发)"]
        PostgreSQL["PostgreSQL (生产)"]
    end

    subgraph Auth["认证服务"]
        MockCognito["Mock Cognito (开发)"]
        AWSCognito["AWS Cognito (生产)"]
    end

    UI --> Router
    Router --> AuthCtx
    Services --> Routes
    Routes --> Middleware
    Middleware --> Auth
    Routes --> BizServices
    BizServices --> Models
    Models --> Storage
```

## 组件描述

### 后端路由层 (Routes)
- **auth_routes**: 认证相关 API（登录/登出/刷新令牌）
- **product_routes**: 产品 CRUD 和分类查询
- **user_routes**: 员工管理和个人资料
- **cart_routes**: 购物车 CRUD
- **redemption_routes**: 兑换订单和积分管理
- **report_routes**: 分析报告和仪表板数据

### 后端服务层 (Services)
- **cognito_service / mock_cognito**: 认证服务（支持本地模拟）
- **product_service**: 产品业务逻辑
- **cart_service**: 购物车业务逻辑
- **credit_service**: 积分管理
- **redemption_service**: 兑换处理
- **employee_service**: 员工管理
- **analytics_service**: 数据分析统计
- **category_service**: 分类管理
- **validation_service**: 数据验证
- **error_handler**: 统一错误处理
- **notification_service**: 通知服务

### 前端页面 (Pages)
- **LoginPage**: 登录页
- **DashboardPage**: 主仪表板（路由分发）
- **ProductsPage**: 产品列表
- **CartPage**: 购物车
- **ProfilePage**: 个人资料
- **AdminDashboard**: 管理员仪表板
- **EmployeeManagement**: 员工管理
- **ProductManagement**: 产品管理
- **Reports**: 报告分析

## 数据流

```mermaid
sequenceDiagram
    participant U as 用户浏览器
    participant F as 前端 (React)
    participant B as 后端 (FastAPI)
    participant DB as 数据库

    U->>F: 访问页面
    F->>B: GET /api/auth/me (带 JWT)
    B->>B: JWT 中间件验证
    B->>DB: 查询用户信息
    DB-->>B: 用户数据
    B-->>F: 用户信息
    F-->>U: 渲染页面

    U->>F: 添加商品到购物车
    F->>B: POST /api/cart/items
    B->>DB: 创建/更新购物车项
    DB-->>B: 确认
    B-->>F: 成功响应
    F-->>U: 更新 UI
```

## 集成点
- **外部 API**: AWS Cognito（认证，生产环境）
- **数据库**: SQLite（开发）/ PostgreSQL via AWS RDS（生产）
- **静态文件**: 前端构建产物可由后端 serve

## 基础设施组件
- **部署模型**: 前端可部署到 S3 + CloudFront，后端部署到 EC2/ECS
- **认证**: AWS Cognito User Pool
- **数据库**: AWS RDS PostgreSQL
