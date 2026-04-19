# 组件设计

## 项目目录结构

```
cpp-backend/
├── CMakeLists.txt                 # 顶层 CMake 配置
├── conanfile.txt                  # Conan 依赖配置
├── config.json                    # 应用配置文件
├── main.cpp                       # 应用入口
├── controllers/                   # Controller 层（对应 Python routes/）
│   ├── AuthController.h/cpp       # 认证 API
│   ├── ProductController.h/cpp    # 产品 API
│   ├── CartController.h/cpp       # 购物车 API
│   ├── RedemptionController.h/cpp # 兑换和积分 API
│   ├── UserController.h/cpp       # 用户管理 API
│   └── ReportController.h/cpp     # 报告分析 API
├── services/                      # Service 层（对应 Python services/）
│   ├── AuthService.h/cpp          # 认证业务逻辑
│   ├── ProductService.h/cpp       # 产品业务逻辑
│   ├── CartService.h/cpp          # 购物车业务逻辑
│   ├── CreditService.h/cpp        # 积分管理
│   ├── RedemptionService.h/cpp    # 兑换处理
│   ├── EmployeeService.h/cpp      # 员工管理
│   └── AnalyticsService.h/cpp     # 数据分析
├── models/                        # Model 层（数据结构定义）
│   ├── User.h                     # User, CreditBalance, CreditTransaction
│   ├── Product.h                  # Product
│   └── Shopping.h                 # ShoppingCart, CartItem, Redemption, RedemptionItem
├── repositories/                  # Repository 层（SQLite 数据访问）
│   ├── Database.h/cpp             # SQLite 连接管理
│   ├── UserRepository.h/cpp       # 用户数据操作
│   ├── ProductRepository.h/cpp    # 产品数据操作
│   ├── CartRepository.h/cpp       # 购物车数据操作
│   ├── RedemptionRepository.h/cpp # 兑换数据操作
│   └── CreditRepository.h/cpp    # 积分数据操作
├── middleware/                    # 中间件
│   └── JwtMiddleware.h/cpp        # JWT 认证过滤器
├── utils/                         # 工具
│   ├── Config.h/cpp               # 配置管理
│   ├── JsonHelper.h               # RapidJSON 辅助函数
│   ├── UuidGenerator.h            # UUID 生成
│   └── PasswordHash.h/cpp         # 密码哈希
├── scripts/                       # 脚本
│   ├── init_db.sql                # 数据库建表 SQL
│   └── mock_data.sql              # 测试数据 SQL
└── data/                          # 数据目录
    └── awsomeshop.db              # SQLite 数据库
```

## 组件定义

### 1. Controller 层
| 组件 | 职责 | 对应 Python |
|------|------|-------------|
| AuthController | 处理认证 API 请求，参数验证，调用 AuthService | auth_routes.py |
| ProductController | 处理产品 API 请求，分页/过滤参数解析 | product_routes.py |
| CartController | 处理购物车 API 请求 | cart_routes.py |
| RedemptionController | 处理兑换和积分 API 请求 | redemption_routes.py |
| UserController | 处理用户管理 API 请求 | user_routes.py |
| ReportController | 处理报告分析 API 请求 | report_routes.py |

### 2. Service 层
| 组件 | 职责 | 对应 Python |
|------|------|-------------|
| AuthService | 用户认证、JWT 签发/验证、Mock 认证 | cognito_service + mock_cognito |
| ProductService | 产品 CRUD 业务逻辑 | product_service + category_service |
| CartService | 购物车管理业务逻辑 | cart_service |
| CreditService | 积分余额和交易管理 | credit_service |
| RedemptionService | 兑换订单处理（含积分扣除/退还） | redemption_service |
| EmployeeService | 员工信息管理 | employee_service |
| AnalyticsService | 统计分析和报告生成 | analytics_service |

### 3. Repository 层（新增，Python 版本中嵌入在 Service 中）
| 组件 | 职责 |
|------|------|
| Database | SQLite 连接管理，事务支持 |
| UserRepository | users, credit_balances, credit_transactions 表操作 |
| ProductRepository | products 表操作 |
| CartRepository | shopping_carts, cart_items 表操作 |
| RedemptionRepository | redemptions, redemption_items 表操作 |
| CreditRepository | credit_balances, credit_transactions 表操作 |

### 4. Middleware
| 组件 | 职责 |
|------|------|
| JwtMiddleware | Drogon HttpFilter，验证 JWT 令牌，提取用户信息，角色检查 |

### 5. Utils
| 组件 | 职责 |
|------|------|
| Config | 读取 config.json，提供全局配置访问 |
| JsonHelper | RapidJSON 封装，统一响应格式生成 |
| UuidGenerator | UUID v4 生成 |
| PasswordHash | bcrypt 密码哈希和验证 |
