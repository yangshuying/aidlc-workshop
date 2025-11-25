# 项目结构

## 整体架构

```
awsomeshop/
├── backend/          # FastAPI 后端
├── frontend/         # React 前端
├── data/            # 数据库文件 (开发环境)
├── start-backend.sh  # 后端启动脚本
├── start-frontend.sh # 前端启动脚本
├── start-all.sh     # 一键启动所有服务
└── 启动说明.md      # 启动指南
```

## 后端结构 (backend/)

```
backend/
├── app/
│   ├── main.py              # FastAPI 应用入口
│   ├── config.py            # 配置管理 (Pydantic Settings)
│   ├── database.py          # 数据库连接和会话管理
│   │
│   ├── models/              # SQLAlchemy 数据模型
│   │   ├── user.py          # 用户、积分余额、积分交易
│   │   ├── product.py       # 产品、分类
│   │   └── shopping.py      # 购物车、兑换订单
│   │
│   ├── schemas/             # Pydantic 数据验证模式
│   │   └── base.py          # 基础 Schema
│   │
│   ├── routes/              # API 路由
│   │   ├── auth_routes.py   # 认证相关
│   │   ├── product_routes.py # 产品管理
│   │   ├── user_routes.py   # 用户管理
│   │   ├── cart_routes.py   # 购物车
│   │   ├── redemption_routes.py # 兑换管理
│   │   └── report_routes.py # 报告分析
│   │
│   ├── services/            # 业务逻辑层
│   │   ├── cognito_service.py    # AWS Cognito 集成
│   │   ├── mock_cognito.py       # 本地模拟 Cognito
│   │   ├── database_service.py   # 数据库操作
│   │   ├── product_service.py    # 产品业务逻辑
│   │   ├── cart_service.py       # 购物车逻辑
│   │   ├── credit_service.py     # 积分管理
│   │   ├── redemption_service.py # 兑换逻辑
│   │   ├── employee_service.py   # 员工管理
│   │   ├── analytics_service.py  # 分析统计
│   │   ├── category_service.py   # 分类管理
│   │   ├── notification_service.py # 通知服务
│   │   ├── validation_service.py # 数据验证
│   │   └── error_handler.py      # 错误处理
│   │
│   ├── middleware/          # 中间件
│   │   └── jwt_middleware.py # JWT 认证中间件
│   │
│   └── utils/               # 工具函数
│
├── aws/                     # AWS 配置脚本
│   └── setup_cognito.py
│
├── scripts/                 # 启动脚本
│   └── setup_venv.sh        # 虚拟环境设置
│
├── start_server.py          # 服务器启动脚本
├── init_db.py              # 数据库初始化
├── add_mock_products.py    # 添加测试数据
├── create_test_user.py     # 创建测试用户
├── requirements.txt        # Python 依赖
└── venv/                   # Python 虚拟环境（自动生成）
```

## 前端结构 (frontend/)

```
frontend/
├── src/
│   ├── main.tsx             # 应用入口
│   ├── App.tsx              # 根组件
│   │
│   ├── components/          # 组件
│   │   ├── ui/              # 基础 UI 组件 (Button, Card)
│   │   ├── common/          # 通用组件 (ErrorBoundary, LoadingState, ProtectedRoute)
│   │   ├── layout/          # 布局组件
│   │   ├── auth/            # 认证组件 (LoginForm, RoleGuard)
│   │   ├── product/         # 产品组件 (ProductCard, ProductList, ProductFilter)
│   │   ├── cart/            # 购物车组件 (CartItem, ShoppingCart)
│   │   ├── user/            # 用户组件 (UserProfile, EmployeeForm, EmployeeList)
│   │   ├── credit/          # 积分组件 (CreditBalance)
│   │   ├── charts/          # 图表组件 (RedemptionChart)
│   │   ├── analytics/       # 分析组件 (AnalyticsCard)
│   │   └── dashboard/       # 仪表板组件
│   │
│   ├── pages/               # 页面组件
│   │   ├── auth/            # 认证页面 (LoginPage)
│   │   ├── products/        # 产品页面 (ProductsPage)
│   │   ├── cart/            # 购物车页面 (CartPage)
│   │   ├── profile/         # 用户资料页面 (ProfilePage)
│   │   ├── admin/           # 管理员页面 (AdminDashboard, EmployeeManagement, ProductManagement)
│   │   ├── reports/         # 报告页面 (Dashboard, Reports)
│   │   └── DashboardPage.tsx # 主仪表板
│   │
│   ├── services/            # API 服务层
│   │   ├── api.ts           # API 客户端基础
│   │   ├── auth.ts          # 认证服务
│   │   ├── product.ts       # 产品服务
│   │   ├── cart.ts          # 购物车服务
│   │   ├── credit.ts        # 积分服务
│   │   ├── user.ts          # 用户服务
│   │   ├── report.ts        # 报告服务
│   │   ├── reportService.ts # 报告服务（备用）
│   │   └── notification.ts  # 通知服务
│   │
│   ├── contexts/            # React Context
│   │   └── AuthContext.tsx  # 认证上下文
│   │
│   ├── utils/               # 工具函数
│   │   ├── index.ts         # 通用工具
│   │   ├── token.ts         # Token 管理
│   │   ├── accessibility.ts # 无障碍功能
│   │   ├── performance.ts   # 性能优化
│   │   └── responsive.ts    # 响应式工具
│   │
│   ├── types/               # TypeScript 类型定义
│   │   └── index.ts
│   │
│   ├── constants/           # 常量定义
│   │   └── index.ts
│   │
│   └── styles/              # 全局样式
│       └── globals.css
│
├── public/                  # 静态资源
├── dist/                    # 构建输出
├── index.html              # HTML 模板
├── vite.config.ts          # Vite 配置
├── tailwind.config.js      # Tailwind CSS 配置
├── tsconfig.json           # TypeScript 配置
├── package.json            # 依赖管理
└── deploy.sh               # 部署脚本
```

## 架构模式

### 后端架构
- **分层架构**: Routes → Services → Models
- **依赖注入**: FastAPI 的 Depends 机制
- **数据库会话**: 请求级别的会话管理
- **错误处理**: 全局异常处理器

### 前端架构
- **组件化**: 功能组件 + Hooks
- **状态管理**: Context API + useReducer
- **路由保护**: ProtectedRoute + RoleGuard
- **代码分割**: 路由级别懒加载
- **路径别名**: `@/` 指向 `src/`

## 数据库模型关系

- User → CreditBalance (一对一)
- User → CreditTransaction (一对多)
- User → ShoppingCart (一对一)
- User → Redemption (一对多)
- ShoppingCart → CartItem (一对多)
- Product → CartItem (一对多)
- Redemption → RedemptionItem (一对多)
- Category → Product (一对多)

## API 路由规范

- `/api/auth/*` - 认证相关
- `/api/products/*` - 产品管理
- `/api/users/*` - 用户管理
- `/api/cart/*` - 购物车
- `/api/redemptions/*` - 兑换管理
- `/api/reports/*` - 报告分析
