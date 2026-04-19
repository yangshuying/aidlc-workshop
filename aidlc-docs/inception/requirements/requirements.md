# 需求文档

## 意图分析摘要

- **用户请求**: 将 AWSomeShop 后端从 Python/FastAPI 重写为 C++，在 macOS 上运行
- **请求类型**: Migration（技术迁移）
- **范围**: 后端系统级重写（前端保持不变）
- **复杂度**: Complex（高复杂度）
- **目标**: 技术栈统一，团队转向 C++

---

## 功能需求

### FR-01: 用户认证
- 使用 JWT 实现用户认证（C++ JWT 库）
- 支持登录（POST /api/auth/login）
- 支持获取当前用户信息（GET /api/auth/me）
- 支持登出（POST /api/auth/logout）
- 支持令牌刷新（POST /api/auth/refresh）
- 本地开发模式下支持 Mock 认证（不依赖 AWS Cognito）
- 密码哈希验证

### FR-02: 产品管理
- 产品列表查询，支持分类过滤、关键词搜索、分页
- 产品详情查询
- 产品创建（管理员）
- 产品更新（管理员）
- 产品删除/软删除（管理员）
- 产品分类列表查询

### FR-03: 购物车管理
- 获取购物车内容和汇总
- 添加商品到购物车
- 更新购物车商品数量
- 移除购物车商品
- 清空购物车

### FR-04: 积分系统
- 查询积分余额（current_balance, total_earned, total_spent）
- 查询积分交易记录（支持类型过滤、分页）
- 管理员调整用户积分
- 兑换时自动扣除积分
- 取消兑换时自动退还积分

### FR-05: 兑换管理
- 从购物车创建兑换订单
- 查询用户兑换记录（支持状态过滤、分页）
- 查询兑换订单详情
- 管理员确认兑换订单
- 用户/管理员取消兑换订单
- 兑换状态流转：pending → confirmed / cancelled

### FR-06: 用户/员工管理
- 获取员工列表（管理员，支持部门/角色/状态过滤、分页）
- 获取/更新当前用户资料
- 创建员工（管理员）
- 更新员工信息
- 删除员工（管理员）
- 获取部门列表

### FR-07: 报告分析
- 仪表板统计数据（用户数、产品数、兑换数、积分消费）
- 兑换趋势报告（按天数范围）
- 热门产品报告
- 部门统计报告
- 用户活动报告
- 当前用户活动报告

### FR-08: 系统功能
- API 根路径信息
- 健康检查端点
- CORS 支持（允许前端跨域访问）
- 统一 JSON 响应格式 `{"success": bool, "message": str, "data": {}}`
- 全局异常处理

---

## 非功能需求

### NFR-01: API 兼容性
- 所有 API 端点路径、请求/响应格式必须与现有 Python 版本完全一致
- 前端 React 应用无需任何修改即可连接新的 C++ 后端
- 保持相同的 HTTP 状态码和错误响应格式

### NFR-02: 技术栈
- **语言**: C++17
- **Web 框架**: Drogon
- **数据库**: SQLite（通过 C++ SQLite3 API 直接操作）
- **构建系统**: CMake
- **包管理**: Conan
- **认证**: JWT（C++ JWT 库）
- **目标平台**: macOS (darwin)

### NFR-03: 构建和运行
- 使用 CMake 构建，支持 macOS
- 使用 Conan 管理第三方依赖
- 编译后生成单一可执行文件
- 支持配置文件或环境变量配置（数据库路径、JWT 密钥、端口等）

### NFR-04: 数据库
- 使用 SQLite3 C API 直接操作
- 保持与现有数据库 schema 完全兼容（8 个表）
- 支持数据库初始化（自动建表）
- 支持测试数据导入

### NFR-05: 安全性
- JWT 令牌签发和验证
- 密码哈希（bcrypt 或类似算法）
- 基于角色的访问控制（admin / employee）
- SQL 注入防护（参数化查询）

### NFR-06: 开发体验
- 提供数据库初始化脚本/功能
- 提供测试数据导入功能
- 提供启动脚本
- 清晰的项目结构和代码注释

---

## 数据库 Schema（保持不变）

### 表结构
1. **users** - 用户表（id, cognito_user_id, email, full_name, department, role, location, status, created_at, updated_at, deleted_at）
2. **credit_balances** - 积分余额表（id, user_id, current_balance, total_earned, total_spent, updated_at）
3. **credit_transactions** - 积分交易表（id, user_id, transaction_type, amount, balance_after, reason, reference_id, reference_type, created_at）
4. **products** - 产品表（id, name, description, points_required, category, image_s3_path, stock_quantity, status, created_at, updated_at, deleted_at）
5. **shopping_carts** - 购物车表（id, user_id, created_at, updated_at）
6. **cart_items** - 购物车项表（id, cart_id, product_id, quantity, points_per_item, added_at）
7. **redemptions** - 兑换订单表（id, user_id, total_points, total_items, status, created_at, updated_at）
8. **redemption_items** - 兑换项表（id, redemption_id, product_id, product_name, quantity, points_per_item, total_points）

---

## 约束和假设

### 约束
- 必须在 macOS 上编译和运行
- API 接口必须与现有 Python 版本完全兼容
- 前端 React 应用不做任何修改
- 使用 C++17 标准

### 假设
- macOS 上已安装 Xcode Command Line Tools（提供 clang++ 编译器）
- 可以通过 Homebrew 安装 CMake 和 Conan
- 开发环境使用 SQLite，不需要 PostgreSQL 支持
- Mock 认证模式足够，不需要真实 AWS Cognito 集成
