# AWSomeShop Frontend

AWSomeShop 员工积分兑换系统前端应用，基于 React + Vite + TypeScript + Ant Design + Tailwind CSS 构建。

## 🚀 功能特性

### 核心功能
- **用户认证**: JWT 令牌管理，角色权限控制
- **产品目录**: 产品浏览、搜索、过滤功能
- **购物车**: 商品管理、积分计算
- **积分兑换**: 完整的兑换流程
- **用户管理**: 个人资料、员工管理（管理员）
- **报告分析**: 数据仪表板、报告导出

### 技术特性
- **响应式设计**: 支持桌面端、平板、移动端
- **性能优化**: 代码分割、懒加载、缓存策略
- **无障碍功能**: 键盘导航、屏幕阅读器支持
- **错误处理**: 全局错误边界、加载状态管理
- **类型安全**: 完整的 TypeScript 类型定义

## 🛠️ 技术栈

- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **UI 框架**: Ant Design + Tailwind CSS
- **路由**: React Router v6
- **状态管理**: React Context + useReducer
- **HTTP 客户端**: 原生 fetch API
- **图标**: Ant Design Icons + Lucide React

## 📦 项目结构

```
frontend/
├── public/                 # 静态资源
├── src/
│   ├── components/         # 组件
│   │   ├── ui/            # 基础 UI 组件
│   │   ├── layout/        # 布局组件
│   │   ├── common/        # 通用组件
│   │   ├── auth/          # 认证组件
│   │   ├── product/       # 产品组件
│   │   ├── cart/          # 购物车组件
│   │   ├── user/          # 用户组件
│   │   ├── charts/        # 图表组件
│   │   └── analytics/     # 分析组件
│   ├── pages/             # 页面组件
│   │   ├── auth/          # 认证页面
│   │   ├── products/      # 产品页面
│   │   ├── cart/          # 购物车页面
│   │   ├── profile/       # 用户资料页面
│   │   ├── admin/         # 管理员页面
│   │   └── reports/       # 报告页面
│   ├── services/          # API 服务
│   ├── hooks/             # 自定义 Hooks
│   ├── contexts/          # React Contexts
│   ├── utils/             # 工具函数
│   ├── types/             # TypeScript 类型定义
│   ├── constants/         # 常量定义
│   └── styles/            # 全局样式
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── deploy.sh              # 部署脚本
└── README.md
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
npm install
```

### 开发环境

```bash
npm run dev
```

应用将在 http://localhost:5173 启动

### 构建项目

```bash
# 生产构建
npm run build

# 开发环境构建
npm run build:dev

# 测试环境构建
npm run build:test

# 预生产环境构建
npm run build:staging
```

### 代码检查

```bash
# 运行 ESLint
npm run lint

# 修复 ESLint 错误
npm run lint:fix

# TypeScript 类型检查
npm run type-check
```

### 预览构建结果

```bash
npm run preview
```

## 🚀 部署

### 使用部署脚本

```bash
# 部署到开发环境
./deploy.sh dev

# 部署到测试环境
./deploy.sh test

# 部署到预生产环境
./deploy.sh staging

# 部署到生产环境
./deploy.sh prod
```

### 手动部署

1. 构建项目
```bash
npm run build
```

2. 将 `dist` 目录内容部署到 Web 服务器

## 🔧 配置

### 环境变量

创建 `.env` 文件配置环境变量：

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_TITLE=AWSomeShop
```

### Vite 配置

主要配置在 `vite.config.ts` 中：

- 路径别名配置
- 代理配置
- 构建优化

### Tailwind CSS 配置

自定义样式配置在 `tailwind.config.js` 中。

## 📱 响应式设计

应用支持以下断点：

- **xs**: 0px - 575px (手机)
- **sm**: 576px - 767px (大手机)
- **md**: 768px - 991px (平板)
- **lg**: 992px - 1199px (小桌面)
- **xl**: 1200px - 1599px (桌面)
- **xxl**: 1600px+ (大桌面)

## 🎨 UI 组件

### Ant Design 组件

主要使用的 Ant Design 组件：

- Layout, Menu, Button, Card
- Form, Input, Select, DatePicker
- Table, Pagination, Modal
- Message, Notification, Spin

### 自定义组件

- Button: 统一的按钮组件
- Card: 卡片组件
- LoadingState: 加载状态组件
- ErrorBoundary: 错误边界组件

## 🔐 认证和权限

### JWT 认证

- 自动令牌刷新
- 令牌过期处理
- 安全存储

### 角色权限

- **员工**: 基础功能访问
- **管理员**: 完整功能访问

### 路由保护

- ProtectedRoute: 认证保护
- AdminGuard: 管理员权限保护
- EmployeeGuard: 员工权限保护

## 📊 状态管理

使用 React Context + useReducer 模式：

- AuthContext: 用户认证状态
- CartContext: 购物车状态
- NotificationContext: 通知状态

## 🌐 API 集成

### API 客户端

统一的 API 客户端服务：

- 请求拦截器
- 响应拦截器
- 错误处理
- 令牌管理

### 服务层

- authService: 认证服务
- productService: 产品服务
- cartService: 购物车服务
- userService: 用户服务
- reportService: 报告服务

## 🎯 性能优化

### 代码分割

- 路由级别代码分割
- 组件懒加载
- 动态导入

### 缓存策略

- HTTP 缓存
- 浏览器缓存
- 内存缓存

### 优化技术

- 防抖和节流
- 虚拟滚动
- 图片懒加载

## ♿ 无障碍功能

### 键盘导航

- Tab 键导航
- Enter/Space 激活
- 焦点管理

### 屏幕阅读器

- ARIA 标签
- 语义化标签
- 屏幕阅读器公告

## 🧪 测试

### 测试策略

- 组件单元测试
- 集成测试
- 端到端测试
- 性能测试

### 测试工具

- Jest: 单元测试
- React Testing Library: 组件测试
- Cypress: 集成测试
- Playwright: E2E 测试

## 📈 监控和分析

### 性能监控

- Lighthouse 评分
- Core Web Vitals
- 加载时间监控

### 错误监控

- 错误边界
- 全局错误处理
- 错误上报

## 🤝 贡献指南

### 开发流程

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 创建 Pull Request

### 代码规范

- 使用 ESLint 和 Prettier
- 遵循 TypeScript 最佳实践
- 编写清晰的注释

### 提交规范

使用 Conventional Commits 规范：

```
feat: 添加新功能
fix: 修复问题
docs: 更新文档
style: 代码格式调整
refactor: 代码重构
test: 添加测试
chore: 构建过程或辅助工具的变动
```

## 📄 许可证

MIT License

## 📞 支持

如有问题或建议，请联系开发团队。

---

**版本**: v1.0.0  
**最后更新**: 2025-10-23
