# C++ 后端代码生成计划

## 概述
在工作区根目录下创建 `cpp-backend/` 目录，生成完整的 C++ 后端代码。

## 代码位置
- **应用代码**: `cpp-backend/`（工作区根目录下）
- **文档**: `aidlc-docs/construction/cpp-backend/code/`

## 故事覆盖
- US-01 认证 → AuthController + AuthService
- US-02 产品 → ProductController + ProductService
- US-03 购物车 → CartController + CartService
- US-04 积分 → RedemptionController (积分部分) + CreditService
- US-05 兑换 → RedemptionController + RedemptionService
- US-06 用户管理 → UserController + EmployeeService
- US-07 报告 → ReportController + AnalyticsService
- US-08 系统 → main.cpp + Config + JsonHelper + JwtMiddleware

---

## 执行步骤

### Step 1: 项目骨架和构建配置
- [ ] 创建 CMakeLists.txt
- [ ] 创建 conanfile.txt
- [ ] 创建 config.json
- [ ] 创建 main.cpp（Drogon 应用入口）

### Step 2: 工具层 (Utils)
- [ ] 创建 utils/Config.h / Config.cpp
- [ ] 创建 utils/JsonHelper.h
- [ ] 创建 utils/UuidGenerator.h
- [ ] 创建 utils/PasswordHash.h / PasswordHash.cpp
- [ ] 创建 utils/Exceptions.h

### Step 3: 数据模型 (Models)
- [ ] 创建 models/User.h
- [ ] 创建 models/Product.h
- [ ] 创建 models/Shopping.h

### Step 4: 数据库层 (Repositories)
- [ ] 创建 repositories/Database.h / Database.cpp
- [ ] 创建 repositories/UserRepository.h / UserRepository.cpp
- [ ] 创建 repositories/ProductRepository.h / ProductRepository.cpp
- [ ] 创建 repositories/CartRepository.h / CartRepository.cpp
- [ ] 创建 repositories/RedemptionRepository.h / RedemptionRepository.cpp
- [ ] 创建 repositories/CreditRepository.h / CreditRepository.cpp

### Step 5: 服务层 (Services)
- [ ] 创建 services/AuthService.h / AuthService.cpp
- [ ] 创建 services/ProductService.h / ProductService.cpp
- [ ] 创建 services/CartService.h / CartService.cpp
- [ ] 创建 services/CreditService.h / CreditService.cpp
- [ ] 创建 services/RedemptionService.h / RedemptionService.cpp
- [ ] 创建 services/EmployeeService.h / EmployeeService.cpp
- [ ] 创建 services/AnalyticsService.h / AnalyticsService.cpp

### Step 6: 中间件 (Middleware)
- [ ] 创建 middleware/JwtFilter.h / JwtFilter.cpp
- [ ] 创建 middleware/AdminFilter.h / AdminFilter.cpp

### Step 7: 控制器层 (Controllers)
- [ ] 创建 controllers/AuthController.h / AuthController.cpp
- [ ] 创建 controllers/ProductController.h / ProductController.cpp
- [ ] 创建 controllers/CartController.h / CartController.cpp
- [ ] 创建 controllers/RedemptionController.h / RedemptionController.cpp
- [ ] 创建 controllers/UserController.h / UserController.cpp
- [ ] 创建 controllers/ReportController.h / ReportController.cpp

### Step 8: 数据库脚本
- [ ] 创建 scripts/init_db.sql
- [ ] 创建 scripts/mock_data.sql

### Step 9: 启动脚本和文档
- [ ] 创建 start-cpp-backend.sh（构建和运行脚本）
- [ ] 创建代码摘要文档
