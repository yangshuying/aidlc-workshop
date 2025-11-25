# 技术栈

## 后端 (Backend)

### 核心框架
- **Web 框架**: FastAPI 0.115.0
- **ASGI 服务器**: Uvicorn 0.32.0
- **Python 版本**: 3.11+

### 数据库
- **ORM**: SQLAlchemy 2.0.36
- **迁移工具**: Alembic 1.14.0
- **开发数据库**: SQLite (data/awsomeshop.db)
- **生产数据库**: PostgreSQL (AWS RDS)

### 认证和安全
- **JWT**: python-jose 3.3.0
- **密码哈希**: passlib[bcrypt] 1.7.4
- **AWS 集成**: boto3 1.35.0
- **认证服务**: AWS Cognito (支持本地模拟)

### 数据验证
- **Schema**: Pydantic 2.10.0
- **配置管理**: pydantic-settings 2.6.0
- **邮箱验证**: email-validator 2.2.0

### 其他依赖
- **HTTP 客户端**: httpx 0.28.0
- **环境变量**: python-dotenv 1.0.1
- **文件上传**: python-multipart 0.0.12

### 测试和开发工具
- **测试框架**: pytest 8.3.0, pytest-asyncio 0.24.0
- **代码格式化**: black 24.10.0, isort 5.13.0

## 前端 (Frontend)

### 核心框架
- **框架**: React 18.2
- **构建工具**: Vite 5.0
- **路由**: React Router v6.20
- **TypeScript**: 5.2.2

### UI 框架
- **组件库**: Ant Design 5.12
- **CSS 框架**: Tailwind CSS 3.3.5
- **图标**: @ant-design/icons 5.2.6 + lucide-react 0.294.0

### 状态管理
- **模式**: React Context + useReducer
- **认证状态**: AuthContext
- **购物车状态**: CartContext (通过 API 同步)

### 工具库
- **样式工具**: clsx 2.0.0, tailwind-merge 2.0.0
- **日期处理**: dayjs 1.11.18

### 开发工具
- **代码检查**: ESLint 8.53 + TypeScript ESLint 6.10
- **类型检查**: TypeScript strict mode
- **CSS 处理**: PostCSS 8.4.31 + Autoprefixer 10.4.16

## 快速启动命令

### 一键启动所有服务
```bash
# 从项目根目录运行
bash start-all.sh
```

### 分别启动服务（推荐）

**后端服务**
```bash
# 从项目根目录运行
bash start-backend.sh
```
- 自动创建虚拟环境
- 自动安装依赖
- 自动初始化数据库
- 自动添加测试数据
- 启动服务: http://127.0.0.1:8000

**前端服务**
```bash
# 从项目根目录运行（新终端窗口）
bash start-frontend.sh
```
- 自动安装 npm 依赖
- 启动开发服务器: http://localhost:3000

### 后端开发命令

```bash
cd backend

# 手动设置虚拟环境
bash scripts/setup_venv.sh

# 激活虚拟环境
source venv/bin/activate

# 手动启动服务器
python start_server.py

# 初始化数据库
python init_db.py

# 添加测试数据
python add_mock_products.py

# 创建测试用户
python create_test_user.py

# 代码格式化
black app/
isort app/
```

### 前端开发命令

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 构建不同环境
npm run build:dev
npm run build:test
npm run build:staging
npm run build:prod

# 代码检查
npm run lint
npm run lint:fix

# 类型检查
npm run type-check

# 预览构建结果
npm run preview

# 清理缓存
npm run clean
```

### 部署

```bash
# 前端部署脚本
cd frontend
./deploy.sh [dev|test|staging|prod]
```

## API 文档

- **API 文档**: http://127.0.0.1:8000/docs
- **健康检查**: http://127.0.0.1:8000/api/health
- **前端应用**: http://localhost:3000

## 环境配置

### 后端环境变量 (.env)
```bash
# 数据库配置
DATABASE_URL=sqlite:///../data/awsomeshop.db

# RDS 配置（生产环境）
RDS_HOST=your-rds-endpoint
RDS_PORT=5432
RDS_DATABASE=awsomeshop
RDS_USERNAME=your-username
RDS_PASSWORD=your-password

# JWT 配置
JWT_SECRET_KEY=your-secret-key-change-in-production
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=30

# AWS Cognito 配置
AWS_REGION=us-east-1
COGNITO_USER_POOL_ID=your-pool-id
COGNITO_CLIENT_ID=your-client-id

# 开发模式
USE_MOCK_COGNITO=true
DEBUG=true
```

### 前端环境变量 (.env)
```bash
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_APP_TITLE=AWSomeShop
```

## 测试账户

- **管理员**: admin@awsomeshop.com / password123
- **员工**: employee@awsomeshop.com / password123
