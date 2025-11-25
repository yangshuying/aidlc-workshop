# AWSomeShop Backend

AWSomeShop 员工积分兑换系统后端 API，基于 FastAPI 构建。

## 功能特性

- 🔐 JWT 认证 + AWS Cognito 集成
- 👥 用户管理（员工/管理员）
- 🛍️ 产品目录管理
- 🛒 购物车功能
- 💰 积分系统
- 🎁 兑换管理
- 📊 报告分析
- 🔔 通知服务

## 技术栈

- **Web框架**: FastAPI 0.115.0
- **数据库**: SQLite (开发) / PostgreSQL (生产)
- **ORM**: SQLAlchemy 2.0.36
- **认证**: JWT + AWS Cognito (支持本地模拟)
- **验证**: Pydantic 2.10.0
- **服务器**: Uvicorn

## 快速开始

### 1. 环境设置

```bash
# 设置虚拟环境和依赖
bash scripts/setup_venv.sh
```

### 2. 启动服务器

```bash
# 在虚拟环境中启动
bash scripts/run_in_venv.sh

# 或者手动启动
source venv/bin/activate
python start_server.py
```

### 3. 访问 API

- **服务器地址**: http://127.0.0.1:8000
- **API 文档**: http://127.0.0.1:8000/docs
- **健康检查**: http://127.0.0.1:8000/health

## API 端点

### 认证
- `POST /auth/login` - 用户登录
- `GET /auth/me` - 获取当前用户信息
- `POST /auth/logout` - 用户登出

### 产品管理
- `GET /products/` - 获取产品列表
- `GET /products/{id}` - 获取产品详情
- `POST /products/` - 创建产品（管理员）
- `PUT /products/{id}` - 更新产品（管理员）

### 用户管理
- `GET /users/` - 获取员工列表（管理员）
- `GET /users/{id}` - 获取员工详情
- `POST /users/` - 创建员工（管理员）
- `PUT /users/{id}` - 更新员工信息

### 购物车
- `GET /cart/` - 获取购物车
- `POST /cart/items` - 添加商品到购物车
- `PUT /cart/items/{id}` - 更新购物车商品
- `DELETE /cart/items/{id}` - 移除购物车商品

### 兑换管理
- `POST /redemptions/` - 创建兑换订单
- `GET /redemptions/` - 获取兑换记录
- `GET /redemptions/{id}` - 获取兑换详情
- `PUT /redemptions/{id}/confirm` - 确认兑换（管理员）

### 报告分析
- `GET /reports/dashboard` - 仪表板统计（管理员）
- `GET /reports/redemption-trends` - 兑换趋势（管理员）
- `GET /reports/popular-products` - 热门产品（管理员）

## 默认用户

系统预置了两个测试用户：

### 管理员
- **邮箱**: admin@awsomeshop.com
- **密码**: password123
- **角色**: admin

### 员工
- **邮箱**: employee@awsomeshop.com
- **密码**: password123
- **角色**: employee

## 配置

主要配置在 `app/config.py` 中：

```python
# 数据库配置
database_url = "sqlite:///./awsomeshop.db"

# AWS Cognito 配置
aws_region = "us-east-1"
use_mock_cognito = True  # 本地开发使用模拟服务

# JWT 配置
jwt_secret_key = "your-secret-key"
jwt_expire_minutes = 30
```

## 项目结构

```
backend/
├── app/
│   ├── main.py              # FastAPI 主应用
│   ├── config.py            # 配置设置
│   ├── database.py          # 数据库连接
│   ├── models/              # SQLAlchemy 模型
│   ├── schemas/             # Pydantic 模式
│   ├── services/            # 业务逻辑服务
│   ├── routes/              # API 路由
│   ├── middleware/          # 中间件
│   └── utils/               # 工具函数
├── scripts/                 # 启动脚本
├── aws/                     # AWS 配置脚本
├── requirements.txt         # Python 依赖
└── README.md               # 项目说明
```

## 开发

### 运行测试

```bash
source venv/bin/activate
python test_infrastructure.py
```

### 代码格式化

```bash
source venv/bin/activate
black app/
isort app/
```

## 部署

### 生产环境配置

1. 设置环境变量
2. 配置 PostgreSQL 数据库
3. 设置真实的 AWS Cognito
4. 更新 JWT 密钥

### Docker 部署

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "start_server.py", "--host", "0.0.0.0", "--no-reload"]
```

## 许可证

MIT License
