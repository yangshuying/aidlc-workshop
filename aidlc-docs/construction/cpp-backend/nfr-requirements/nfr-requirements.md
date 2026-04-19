# NFR 需求

## NFR-01: 性能
- API 响应时间 < 100ms（简单查询），< 500ms（复杂报告查询）
- SQLite 单线程模型足够（开发环境，低并发）
- Drogon 异步 I/O 处理 HTTP 请求

## NFR-02: 安全性
- JWT HS256 签名，密钥通过配置文件提供
- bcrypt 密码哈希（cost factor 10）
- SQL 参数化查询防止注入
- 基于角色的访问控制（admin/employee）
- CORS 白名单限制（localhost:3000）

## NFR-03: 可靠性
- SQLite 事务保证数据一致性（兑换流程）
- 全局异常处理，防止未捕获异常导致崩溃
- 统一错误响应格式

## NFR-04: 可维护性
- 分层架构（Controller → Service → Repository）
- 头文件/源文件分离
- 中文代码注释
- CMake 模块化构建

## NFR-05: 可移植性
- macOS 为主要目标平台（clang++）
- C++17 标准，避免平台特定 API
- SQLite 跨平台兼容
- UUID 生成使用跨平台方案

## NFR-06: 构建和部署
- CMake 3.16+ 构建
- Conan 2.x 依赖管理
- 单一可执行文件输出
- 配置文件外部化（config.json）
