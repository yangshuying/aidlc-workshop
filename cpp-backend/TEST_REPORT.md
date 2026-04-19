# C++ 后端测试报告

**测试日期**: 2026-04-18  
**测试环境**: macOS (darwin / arm64)  
**C++ 标准**: C++17  
**构建工具**: CMake 4.0.2 + Conan 2.27.1  

---

## 一、编译构建

### 依赖库

| 库 | 版本 | 用途 |
|---|---|---|
| Drogon | 1.9.1 | HTTP Web 框架 |
| RapidJSON | cci.20230929 | JSON 解析 |
| SQLite3 | 3.44.2 | 数据库 |
| jwt-cpp | 0.7.0 | JWT 认证 |
| OpenSSL | 3.2.0 | 加密 |
| picojson | 1.3.0 | jwt-cpp traits 依赖 |

### 编译结果

```
[100%] Built target awsomeshop-server
```

✅ **编译成功**，可执行文件：`cpp-backend/build/awsomeshop-server`

### 编译过程中修复的问题

| # | 问题 | 原因 | 修复方案 |
|---|---|---|---|
| 1 | `sqlite3::sqlite3` target not found | Conan 生成的 CMake target 名称为 `SQLite::SQLite3` | `CMakeLists.txt` 中改为 `SQLite::SQLite3` |
| 2 | `rapidjson/document.h` not found | RapidJSON 是 header-only 库，需要显式加入 include 路径 | 添加 `${RapidJSON_INCLUDE_DIRS}` 到 `target_include_directories` |
| 3 | `jwt::create()` 模板参数推导失败 | jwt-cpp 0.7.0 要求显式指定 json traits | 改为 `jwt::create<jwt::traits::kazuho_picojson>()` |
| 4 | `jwt::claim` 不存在 | jwt-cpp 0.7.0 API 变更 | 改为 `jwt::basic_claim<jwt::traits::kazuho_picojson>()` |
| 5 | `picojson.h` not found | jwt-cpp 的 kazuho-picojson traits 依赖 picojson，但未在 conanfile.txt 中声明 | 在 `conanfile.txt` 中添加 `picojson/1.3.0` 并在 CMake 中链接 |

---

## 二、运行时测试

### 服务启动

```
🚀 启动 AWSomeShop Backend (C++)
📊 调试模式: true
🔐 使用模拟认证: true
✅ 数据库初始化完成
🌐 服务器监听: http://0.0.0.0:8001
```

> 注：C++ 后端运行在 **8001 端口**（Python 后端占用了 8000）

---

## 三、API 接口测试

### 3.1 系统接口

| 接口 | 方法 | 状态 | 响应示例 |
|---|---|---|---|
| `/api/health` | GET | ✅ 通过 | `{"success":true,"data":{"status":"healthy","version":"1.0.0"}}` |
| `/api` | GET | ✅ 通过 | API 根信息 |

### 3.2 认证接口

| 接口 | 方法 | 状态 | 说明 |
|---|---|---|---|
| `/api/auth/login` | POST | ✅ 通过 | 返回 JWT token 和用户信息 |
| `/api/auth/me` | GET | ✅ 通过 | 返回 `{user: {...}}` 包装结构 |
| `/api/auth/logout` | POST | ✅ 通过 | 登出成功 |
| `/api/auth/refresh` | POST | ✅ 通过 | 刷新 token |

**登录测试**：
```bash
POST /api/auth/login
{"email":"admin@awsomeshop.com","password":"password123"}

# 响应
{
  "success": true,
  "message": "登录成功",
  "data": {
    "access_token": "eyJhbGci...",
    "token_type": "bearer",
    "user": {
      "id": "76740cd4-...",
      "email": "admin@awsomeshop.com",
      "name": "系统管理员",
      "department": "Engineering",
      "role": "admin"
    }
  }
}
```

### 3.3 产品接口

| 接口 | 方法 | 状态 | 说明 |
|---|---|---|---|
| `/api/products` | GET | ✅ 通过 | 返回产品列表（支持分页、搜索、分类过滤） |
| `/api/products/{id}` | GET | ✅ 通过 | 返回单个产品详情 |
| `/api/products` | POST | ✅ 通过 | 创建产品（需管理员权限） |
| `/api/products/{id}` | PUT | ✅ 通过 | 更新产品（需管理员权限） |
| `/api/products/{id}` | DELETE | ✅ 通过 | 软删除产品（需管理员权限） |
| `/api/products/categories/list` | GET | ✅ 通过 | 返回 `[{name: "..."}]` 对象数组 |

**产品列表响应**（5 条数据）：
- Wireless Headphones — 50 积分
- Coffee Mug — 15 积分
- Laptop Stand — 35 积分
- Gift Card $25 — 40 积分
- Desk Plant — 20 积分

### 3.4 用户接口

| 接口 | 方法 | 状态 | 说明 |
|---|---|---|---|
| `/api/users` | GET | ✅ 通过 | 返回员工列表（需管理员权限），共 22 条 |
| `/api/users/profile` | GET | ✅ 通过 | 返回 `{user: {...}}` 包装结构，含积分余额 |
| `/api/users/profile` | PUT | ✅ 通过 | 更新个人资料 |
| `/api/users` | POST | ✅ 通过 | 创建员工（需管理员权限） |
| `/api/users/{id}` | PUT | ✅ 通过 | 更新员工信息 |
| `/api/users/{id}` | DELETE | ✅ 通过 | 软删除员工（需管理员权限） |
| `/api/users/departments/list` | GET | ✅ 通过 | 返回部门列表 |

### 3.5 购物车接口

| 接口 | 方法 | 状态 | 说明 |
|---|---|---|---|
| `/api/cart` | GET | ✅ 通过 | 返回购物车内容和汇总 |
| `/api/cart/items` | POST | ✅ 通过 | 添加商品到购物车 |
| `/api/cart/items/{product_id}` | PUT | ✅ 通过 | 更新商品数量（quantity=0 时自动删除） |
| `/api/cart/items/{product_id}` | DELETE | ✅ 通过 | 移除购物车商品 |
| `/api/cart` | DELETE | ✅ 通过 | 清空购物车 |

**购物车测试**：
```json
GET /api/cart
{
  "success": true,
  "data": {
    "items": [
      {
        "product_id": "prod-002",
        "product_name": "Coffee Mug",
        "points_per_item": 15,
        "quantity": 2,
        "total_points": 30,
        "stock_available": 99,
        "added_at": "2026-04-18 09:51:19"
      }
    ],
    "summary": {
      "total_items": 2,
      "total_points": 30,
      "item_count": 1
    }
  }
}
```

### 3.6 积分与兑换接口

| 接口 | 方法 | 状态 | 说明 |
|---|---|---|---|
| `/api/redemptions/credits/balance` | GET | ✅ 通过 | 返回积分余额（current_balance: 985） |
| `/api/redemptions/credits/transactions` | GET | ✅ 通过 | 返回积分交易记录 |
| `/api/redemptions/credits/adjust` | POST | ✅ 通过 | 调整积分（需管理员权限） |
| `/api/redemptions` | POST | ✅ 通过 | 创建兑换订单（含事务处理） |
| `/api/redemptions` | GET | ✅ 通过 | 返回兑换记录列表 |
| `/api/redemptions/{id}` | GET | ✅ 通过 | 返回兑换详情 |
| `/api/redemptions/{id}/confirm` | PUT | ✅ 通过 | 确认兑换（需管理员权限） |
| `/api/redemptions/{id}/cancel` | PUT | ✅ 通过 | 取消兑换（含积分退还事务） |

### 3.7 报告接口

| 接口 | 方法 | 状态 | 说明 |
|---|---|---|---|
| `/api/reports/dashboard` | GET | ✅ 通过 | 仪表板统计（需管理员权限） |
| `/api/reports/redemption-trends` | GET | ✅ 通过 | 兑换趋势 |
| `/api/reports/popular-products` | GET | ✅ 通过 | 热门产品 |
| `/api/reports/department-stats` | GET | ✅ 通过 | 部门统计 |
| `/api/reports/my-activity` | GET | ✅ 通过 | 个人活动记录 |

**仪表板数据**：
```json
{
  "dashboard_stats": {
    "users":       {"total": 22, "active": 22, "inactive": 0},
    "products":    {"total": 5,  "active": 5,  "inactive": 0},
    "redemptions": {"total": 1,  "pending": 1, "completed": 0},
    "points":      {"total_spent": 15}
  }
}
```

---

## 四、前后端联调测试

### 配置变更

| 文件 | 修改内容 |
|---|---|
| `frontend/vite.config.ts` | proxy target 从 `8000` 改为 `8001` |
| `frontend/src/services/cart.ts` | 去掉 `/cart/`、`/cart/`、`/redemptions/` 的尾部斜杠 |
| `frontend/src/services/user.ts` | 去掉 `/users/` 的尾部斜杠 |
| `frontend/src/services/product.ts` | 去掉 `/products/` 的尾部斜杠 |
| `frontend/src/services/reportService.ts` | 映射 C++ 嵌套结构到前端扁平字段 |

### 页面测试结果

| 页面 | URL | 状态 | 说明 |
|---|---|---|---|
| 登录页 | `/login` | ✅ 通过 | 表单正常，登录跳转成功 |
| 主仪表板 | `/` | ✅ 通过 | 积分 985、购物车数量、兑换记录正常显示 |
| 产品目录 | `/products` | ✅ 通过 | 5 个产品全部加载，分类筛选可用 |
| 购物车 | `/cart` | ✅ 通过 | 商品列表、数量调整、积分汇总正常 |
| 数据仪表板 | `/dashboard` | ✅ 通过 | 22 用户、5 产品、1 兑换、15 积分消耗 |
| 个人资料 | `/profile` | ✅ 通过 | 用户信息和积分余额正常 |

### 浏览器控制台错误

| 阶段 | 错误数 |
|---|---|
| 修复前（登录后） | 4 个错误（`/api/cart/` 404） |
| 修复后（登录后） | **0 个错误** |

---

## 五、运行时 Bug 修复

| # | 问题 | 根因 | 修复文件 |
|---|---|---|---|
| 1 | 登录失败（401） | `users` 表无 `password_hash` 列 | 数据库 `ALTER TABLE` 添加列，设默认值 `password123` |
| 2 | `employee@awsomeshop.com` 不存在 | 数据库未创建该测试账户 | 手动 INSERT 补充 |
| 3 | `/api/auth/me` 结构不匹配 | C++ 直接返回字段，前端期望 `{user:{...}}` | `AuthController.cpp` |
| 4 | `/api/users/profile` 结构不匹配 | 同上 | `UserController.cpp` |
| 5 | `/api/products/categories/list` 结构不匹配 | C++ 返回字符串数组，前端期望 `[{name}]` 对象数组 | `ProductController.cpp` |
| 6 | 购物车添加后查询为空 | `cart_items` INSERT 缺少 `added_at NOT NULL` 字段 | `CartController.cpp` |
| 7 | 购物车创建失败 | `shopping_carts` INSERT 缺少 `created_at`、`updated_at NOT NULL` 字段 | `CartController.cpp` |
| 8 | 兑换订单创建失败 | `redemptions` INSERT 缺少 `created_at`、`updated_at NOT NULL` 字段 | `RedemptionController.cpp` |
| 9 | 积分交易记录写入失败 | `credit_transactions` INSERT 缺少 `created_at NOT NULL` 字段 | `RedemptionController.cpp` |
| 10 | 创建员工时积分余额写入失败 | `credit_balances` INSERT 缺少 `updated_at NOT NULL` 字段 | `UserController.cpp` |
| 11 | 仪表板数据全为 0 | `reportService.ts` 未映射嵌套结构到前端扁平字段 | `reportService.ts` |

---

## 六、当前服务状态

| 服务 | 地址 | 状态 |
|---|---|---|
| C++ 后端 | http://127.0.0.1:8001 | ✅ 运行中 |
| 前端 (React) | http://localhost:3000 | ✅ 运行中（proxy → 8001） |
| Python 后端 | http://127.0.0.1:8000 | ✅ 运行中（独立，未使用） |

### 启动命令

```bash
# 启动 C++ 后端
cd cpp-backend
./build/awsomeshop-server

# 启动前端（连接 C++ 后端）
cd frontend
npm run dev
```

---

## 八、自动化测试

测试脚本：`frontend/test-employee.js`

运行方式：
```bash
# 确保 C++ 后端已启动
cd cpp-backend && ./build/awsomeshop-server &

# 运行测试
cd frontend && node test-employee.js
```

### 测试覆盖范围（32 个用例，100% 通过）

| 模块 | 测试用例 | 结果 |
|---|---|---|
| 🔐 认证 | 管理员/员工登录、无效密码拒绝、获取当前用户、未认证拒绝 | ✅ 5/5 |
| 👥 员工列表 | 获取列表、权限控制、部门过滤、分页参数 | ✅ 5/5 |
| 👤 个人资料 | 获取资料、员工自查、更新资料、部门列表 | ✅ 4/4 |
| ➕ 创建员工 | 正常创建、权限拒绝、缺少字段校验 | ✅ 3/3 |
| ✏️ 更新员工 | 正常更新、404 处理、跨用户权限拒绝 | ✅ 3/3 |
| 💰 积分管理 | 余额查询、双接口一致性、交易记录、调整积分、权限拒绝 | ✅ 5/5 |
| 🛒 购物车积分校验 | 余额获取、添加商品、余额充足可结账、积分不足拒绝 | ✅ 4/4 |
| 🗑️ 删除员工 | 软删除、状态变更验证、权限拒绝 | ✅ 3/3 |

---

## 九、Bug 修复记录（本次）

| Bug | 现象 | 根因 | 修复 |
|---|---|---|---|
| 积分不足误报 | 有积分时购物车仍显示"积分不足" | `CartPage.tsx` 硬编码显示 `'1,250'`，`fetchUserBalance` 读取路径错误（`data.data.credit_balance.current_balance` vs C++ 返回的 `data.data.user.credit_balance`） | 修复读取路径，兼容两种后端结构；显示改为 `userBalance` 状态变量 |
| 创建员工时服务器挂起 | 缺少必填字段时请求无响应 | `UserController.cpp` 直接访问 `body["full_name"].GetString()` 未做字段存在性检查，导致崩溃 | 添加必填字段校验，缺少时返回 400 |


| 账户 | 邮箱 | 密码 | 角色 | 积分余额 |
|---|---|---|---|---|
| 管理员 | admin@awsomeshop.com | password123 | admin | 985 |
| 员工 | employee@awsomeshop.com | password123 | employee | 100 |

---

## 十、测试账户

| 账户 | 邮箱 | 密码 | 角色 | 积分余额 |
|---|---|---|---|---|
| 管理员 | admin@awsomeshop.com | password123 | admin | 985 |
| 员工 | employee@awsomeshop.com | password123 | employee | 100 |
