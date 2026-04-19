# 组件依赖关系

## 依赖矩阵

| 组件 | 依赖 |
|------|------|
| main.cpp | Config, Database, Drogon App |
| AuthController | AuthService, JwtMiddleware |
| ProductController | ProductService, JwtMiddleware |
| CartController | CartService, JwtMiddleware |
| RedemptionController | RedemptionService, CreditService, JwtMiddleware |
| UserController | EmployeeService, JwtMiddleware |
| ReportController | AnalyticsService, JwtMiddleware |
| AuthService | UserRepository, PasswordHash, JWT 库 |
| ProductService | ProductRepository |
| CartService | CartRepository, ProductRepository |
| CreditService | CreditRepository |
| RedemptionService | RedemptionRepository, CartService, CreditService |
| EmployeeService | UserRepository, CreditRepository |
| AnalyticsService | UserRepository, ProductRepository, RedemptionRepository, CreditRepository |
| JwtMiddleware | AuthService |
| 所有 Repository | Database (单例) |
| Database | SQLite3 C API |

## 外部依赖

| 库 | 用途 | Conan 包 |
|------|------|----------|
| Drogon | Web 框架 | drogon/1.9.x |
| RapidJSON | JSON 处理 | rapidjson/cci.x |
| SQLite3 | 数据库 | sqlite3/3.x |
| jwt-cpp | JWT 签发/验证 | jwt-cpp/0.7.x |
| bcrypt | 密码哈希 | 系统库或源码集成 |
| uuid | UUID 生成 | 系统库 (macOS) |

## 通信模式

- **Controller ↔ Service**: 同步函数调用，传递结构体/string 参数
- **Service ↔ Repository**: 同步函数调用，返回 Model 结构体或 vector/optional
- **HTTP 请求处理**: Drogon 异步回调模式（HttpRequestPtr + Callback）
- **数据库访问**: SQLite3 同步 API（单线程模型足够）
