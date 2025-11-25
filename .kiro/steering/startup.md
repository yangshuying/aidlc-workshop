# 启动和运行指南

## 快速启动

### 推荐方式：分别启动（便于调试）

**1. 启动后端**
```bash
bash start-backend.sh
```

首次运行会自动：
- 创建 Python 虚拟环境 (backend/venv)
- 安装所有依赖包
- 初始化 SQLite 数据库 (data/awsomeshop.db)
- 添加测试产品数据
- 创建测试用户账户

后端服务信息：
- API 地址: http://127.0.0.1:8000
- API 文档: http://127.0.0.1:8000/docs
- 数据库: SQLite (data/awsomeshop.db)
- 认证模式: Mock Cognito (本地模拟)

**2. 启动前端（新终端窗口）**
```bash
bash start-frontend.sh
```

首次运行会自动：
- 安装 npm 依赖包

前端服务信息：
- 前端地址: http://localhost:3000
- 连接后端: http://127.0.0.1:8000

### 一键启动方式

```bash
bash start-all.sh
```

同时启动后端和前端服务（后台运行）。

## 测试账户

- **管理员**: admin@awsomeshop.com / password123
- **员工**: employee@awsomeshop.com / password123

## 停止服务

按 `Ctrl+C` 停止正在运行的服务。

## 数据库管理

### 数据库位置
```
data/awsomeshop.db
```

### 重置数据库
```bash
# 删除数据库文件
rm data/awsomeshop.db*

# 重新启动后端（会自动重建）
bash start-backend.sh
```

### 手动初始化数据库
```bash
cd backend
source venv/bin/activate
python init_db.py
python add_mock_products.py
python create_test_user.py
```

## 环境要求

- **Python**: 3.11+
- **Node.js**: 18+
- **操作系统**: Linux / macOS

## 开发模式特性

- ✅ 后端热重载（代码修改自动重启）
- ✅ 前端热更新（代码修改自动刷新）
- ✅ Mock Cognito（无需 AWS 账户）
- ✅ SQLite 数据库（无需安装 PostgreSQL）
- ✅ 完整的测试数据

## 故障排除

### 后端启动失败

**检查 Python 版本**
```bash
python3 --version  # 应该是 3.11+
```

**重建虚拟环境**
```bash
cd backend
rm -rf venv
bash scripts/setup_venv.sh
```

**检查端口占用**
```bash
lsof -i :8000  # 检查 8000 端口
```

### 前端启动失败

**检查 Node.js 版本**
```bash
node --version  # 应该是 18+
npm --version
```

**重新安装依赖**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**检查端口占用**
```bash
lsof -i :3000  # 检查 3000 端口
```

### 数据库问题

**数据库锁定**
```bash
# 删除 WAL 文件
rm data/awsomeshop.db-wal data/awsomeshop.db-shm
```

**权限问题**
```bash
# 确保 data 目录有写权限
chmod 755 data
chmod 644 data/awsomeshop.db
```

## 端口配置

### 默认端口
- 后端: 8000
- 前端: 3000

### 修改端口

**后端端口**
编辑 `backend/start_server.py`:
```python
uvicorn.run(app, host="0.0.0.0", port=8000)  # 修改这里
```

**前端端口**
编辑 `frontend/vite.config.ts`:
```typescript
server: {
  port: 3000,  // 修改这里
}
```

## 日志和调试

### 后端日志
后端使用 Uvicorn 输出日志到控制台，包括：
- 请求日志
- 错误信息
- 数据库操作

### 前端日志
前端使用浏览器控制台，可以查看：
- API 请求
- 错误信息
- 组件渲染

### 启用调试模式

**后端**
编辑 `backend/app/config.py`:
```python
debug: bool = True
database_echo: bool = True  # 显示 SQL 语句
```

**前端**
浏览器控制台会自动显示开发模式信息。
