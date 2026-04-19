# 业务逻辑模型

## 核心业务流程

### 1. 登录流程
```
用户提交 email + password
  → AuthService.authenticateUser()
    → UserRepository 查询用户（by email, status=active）
    → PasswordHash.verify(password, stored_hash)
    → 验证通过: 返回 UserInfo
    → 验证失败: 返回 nullopt
  → AuthService.generateToken(userInfo)
    → 创建 JWT payload（user_id, email, full_name, department, role, exp）
    → 签名并返回 token
  → Controller 返回 {access_token, token_type, user}
```

### 2. 兑换流程（核心事务）
```
用户请求兑换
  → RedemptionService.createRedemptionFromCart(userId)
    → BEGIN TRANSACTION
    → CartService.getCartItems(userId)
      → 购物车为空? 抛出 ValidationException
    → CartService.getCartTotal(userId) → totalPoints
    → CreditService.getCreditSummary(userId) → balance
      → balance < totalPoints? 抛出 ValidationException("积分不足")
    → 创建 Redemption 记录（status="pending"）
    → 为每个 CartItem 创建 RedemptionItem
    → CreditService 扣除积分:
      → 更新 credit_balances: current_balance -= totalPoints, total_spent += totalPoints
      → 创建 credit_transactions: type="spend", amount=-totalPoints
    → CartService.clearCart(userId)
    → COMMIT TRANSACTION
    → 返回 Redemption
```

### 3. 取消兑换流程
```
用户/管理员请求取消
  → RedemptionService.cancelRedemption(id)
    → 查询 Redemption（status 必须是 "pending"）
    → BEGIN TRANSACTION
    → 更新 Redemption status = "cancelled"
    → CreditService 退还积分:
      → 更新 credit_balances: current_balance += totalPoints, total_spent -= totalPoints
      → 创建 credit_transactions: type="earn", amount=+totalPoints, reason="兑换取消退还"
    → COMMIT TRANSACTION
```

### 4. 购物车管理流程
```
添加商品:
  → CartService.addToCart(userId, productId, quantity)
    → 确保用户有购物车（没有则创建）
    → 查询产品（必须 active）
    → 查询是否已有该商品的 CartItem
      → 已有: 更新 quantity += newQuantity
      → 没有: 创建新 CartItem（points_per_item = product.points_required）

更新数量:
  → quantity == 0: 删除 CartItem
  → quantity > 0: 更新 CartItem.quantity
  → quantity < 0: 抛出 ValidationException
```

### 5. 报告统计逻辑
```
仪表板统计:
  → 用户统计: COUNT users GROUP BY status
  → 产品统计: COUNT products GROUP BY status
  → 兑换统计: COUNT redemptions GROUP BY status
  → 积分消费: SUM total_spent FROM credit_balances

兑换趋势:
  → SELECT date(created_at), COUNT(*) FROM redemptions
    WHERE created_at >= now - days
    GROUP BY date(created_at)

热门产品:
  → SELECT product_id, product_name, SUM(quantity), SUM(total_points)
    FROM redemption_items
    GROUP BY product_id
    ORDER BY SUM(quantity) DESC
    LIMIT N

部门统计:
  → SELECT department, COUNT(users), SUM(total_spent), COUNT(redemptions)
    FROM users LEFT JOIN credit_balances LEFT JOIN redemptions
    GROUP BY department
```

## 统一响应格式

### 成功响应
```json
{
  "success": true,
  "message": "操作成功",
  "data": { ... }
}
```

### 错误响应
```json
{
  "success": false,
  "message": "错误描述",
  "status_code": 400
}
```

### HTTP 状态码映射
| 异常类型 | HTTP 状态码 |
|---------|------------|
| ValidationException | 400 |
| UnauthorizedException | 401 |
| ForbiddenException | 403 |
| NotFoundException | 404 |
| 其他异常 | 500 |
