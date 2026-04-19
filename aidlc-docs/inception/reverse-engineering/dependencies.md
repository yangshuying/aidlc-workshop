# 依赖关系

## 内部依赖

```mermaid
graph TD
    subgraph Backend
        Main["main.py"] --> Routes["routes/*"]
        Main --> Config["config.py"]
        Main --> DB["database.py"]
        Routes --> MW["jwt_middleware.py"]
        Routes --> Services["services/*"]
        Services --> Models["models/*"]
        Models --> DB
        MW --> MockCognito["mock_cognito.py"]
        MW --> Config
        DB --> Config
    end

    subgraph Frontend
        AppTsx["App.tsx"] --> AuthCtx["AuthContext"]
        AppTsx --> Pages["pages/*"]
        Pages --> Components["components/*"]
        Pages --> FEServices["services/*"]
        FEServices --> ApiClient["api.ts"]
        Components --> UILib["ui/*"]
    end

    FEServices -->|HTTP| Routes
```

### 后端内部依赖
- **main.py** 依赖 config, database, 所有 routes
- **routes/** 依赖 services/, middleware/
- **services/** 依赖 models/, database
- **models/** 依赖 database (Base)
- **middleware/** 依赖 config, mock_cognito

### 前端内部依赖
- **App.tsx** 依赖 AuthContext, Pages, ProtectedRoute
- **Pages** 依赖 Components, Services
- **Services** 依赖 api.ts (ApiClient)
- **Components** 依赖 UI 组件, types

## 外部依赖

### 后端关键依赖
| 依赖 | 版本 | 用途 | 许可证 |
|------|------|------|--------|
| fastapi | 0.115.0 | Web 框架 | MIT |
| sqlalchemy | 2.0.36 | ORM | MIT |
| python-jose | 3.3.0 | JWT | MIT |
| pydantic | 2.10.0 | 数据验证 | MIT |
| boto3 | 1.35.0 | AWS SDK | Apache 2.0 |
| uvicorn | 0.32.0 | ASGI 服务器 | BSD |
| passlib | 1.7.4 | 密码哈希 | BSD |
| httpx | 0.28.0 | HTTP 客户端 | BSD |

### 前端关键依赖
| 依赖 | 版本 | 用途 | 许可证 |
|------|------|------|--------|
| react | 18.2 | UI 框架 | MIT |
| antd | 5.12 | UI 组件库 | MIT |
| react-router-dom | 6.20 | 路由 | MIT |
| tailwindcss | 3.3.5 | CSS 框架 | MIT |
| typescript | 5.2.2 | 类型系统 | Apache 2.0 |
| vite | 5.0 | 构建工具 | MIT |
