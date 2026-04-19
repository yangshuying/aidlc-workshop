# 单元测试指令

## 测试策略

由于这是一个技术迁移项目，主要测试策略是通过 API 兼容性测试来验证 C++ 后端与 Python 后端的行为一致性。

## 手动 API 测试

### 1. 启动 C++ 后端

```bash
bash start-cpp-backend.sh
```

### 2. 测试认证 API (US-01)

```bash
# 登录
curl -s -X POST http://127.0.0.1:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@awsomeshop.com","password":"password123"}' | python3 -m json.tool

# 保存 token（替换为实际返回的 token）
export TOKEN="<返回的 access_token>"

# 获取当前用户
curl -s http://127.0.0.1:8000/api/auth/me \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 刷新令牌
curl -s -X POST http://127.0.0.1:8000/api/auth/refresh \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 登出
curl -s -X POST http://127.0.0.1:8000/api/auth/logout \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

### 3. 测试产品 API (US-02)

```bash
# 获取产品列表
curl -s http://127.0.0.1:8000/api/products | python3 -m json.tool

# 获取产品详情
curl -s http://127.0.0.1:8000/api/products/prod-001 \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 创建产品（管理员）
curl -s -X POST http://127.0.0.1:8000/api/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"测试产品","points_required":25,"category":"Test","stock_quantity":10}' | python3 -m json.tool

# 获取分类列表
curl -s http://127.0.0.1:8000/api/products/categories/list \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

### 4. 测试购物车 API (US-03)

```bash
# 添加商品到购物车
curl -s -X POST http://127.0.0.1:8000/api/cart/items \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"product_id":"prod-001","quantity":2}' | python3 -m json.tool

# 获取购物车
curl -s http://127.0.0.1:8000/api/cart \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 更新数量
curl -s -X PUT http://127.0.0.1:8000/api/cart/items/prod-001 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quantity":3}' | python3 -m json.tool

# 清空购物车
curl -s -X DELETE http://127.0.0.1:8000/api/cart \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

### 5. 测试积分和兑换 API (US-04, US-05)

```bash
# 查看积分余额
curl -s http://127.0.0.1:8000/api/redemptions/credits/balance \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 先添加商品到购物车
curl -s -X POST http://127.0.0.1:8000/api/cart/items \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"product_id":"prod-004","quantity":1}'

# 创建兑换
curl -s -X POST http://127.0.0.1:8000/api/redemptions \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 查看兑换记录
curl -s http://127.0.0.1:8000/api/redemptions \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 查看积分交易记录
curl -s http://127.0.0.1:8000/api/redemptions/credits/transactions \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

### 6. 测试用户管理 API (US-06)

```bash
# 获取个人资料
curl -s http://127.0.0.1:8000/api/users/profile \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 获取员工列表（管理员）
curl -s http://127.0.0.1:8000/api/users \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 获取部门列表
curl -s http://127.0.0.1:8000/api/users/departments/list \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

### 7. 测试报告 API (US-07)

```bash
# 仪表板统计
curl -s http://127.0.0.1:8000/api/reports/dashboard \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 兑换趋势
curl -s "http://127.0.0.1:8000/api/reports/redemption-trends?days=30" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 热门产品
curl -s "http://127.0.0.1:8000/api/reports/popular-products?limit=5" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 部门统计
curl -s http://127.0.0.1:8000/api/reports/department-stats \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 我的活动
curl -s http://127.0.0.1:8000/api/reports/my-activity \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

### 8. 测试系统 API (US-08)

```bash
# 健康检查
curl -s http://127.0.0.1:8000/api/health | python3 -m json.tool

# API 根路径
curl -s http://127.0.0.1:8000/api | python3 -m json.tool
```

## 验证标准

每个 API 调用应验证：
1. ✅ HTTP 状态码正确（200/400/401/403/404）
2. ✅ 响应格式为 `{"success": bool, "message": str, "data": {}}`
3. ✅ 数据字段名称和类型与 Python 版本一致
4. ✅ 业务逻辑正确（积分扣除/退还、权限控制等）
