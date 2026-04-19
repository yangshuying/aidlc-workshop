# API 文档

## REST API 端点

### 认证 (/api/auth)

| 方法 | 路径 | 用途 | 认证 |
|------|------|------|------|
| POST | /api/auth/login | 用户登录 | 无 |
| GET | /api/auth/me | 获取当前用户信息 | JWT |
| POST | /api/auth/logout | 用户登出 | JWT |
| POST | /api/auth/refresh | 刷新令牌 | JWT |

### 产品 (/api/products)

| 方法 | 路径 | 用途 | 认证 |
|------|------|------|------|
| GET | /api/products/ | 获取产品列表（支持分类/搜索/分页） | 无 |
| GET | /api/products/{id} | 获取产品详情 | JWT |
| POST | /api/products/ | 创建产品 | Admin |
| PUT | /api/products/{id} | 更新产品 | Admin |
| DELETE | /api/products/{id} | 删除产品 | Admin |
| GET | /api/products/categories/list | 获取分类列表 | JWT |

### 购物车 (/api/cart)

| 方法 | 路径 | 用途 | 认证 |
|------|------|------|------|
| GET | /api/cart/ | 获取购物车内容 | JWT |
| POST | /api/cart/items | 添加商品到购物车 | JWT |
| PUT | /api/cart/items/{product_id} | 更新购物车商品数量 | JWT |
| DELETE | /api/cart/items/{product_id} | 移除购物车商品 | JWT |
| DELETE | /api/cart/ | 清空购物车 | JWT |

### 兑换和积分 (/api/redemptions)

| 方法 | 路径 | 用途 | 认证 |
|------|------|------|------|
| POST | /api/redemptions/ | 创建兑换订单 | JWT |
| GET | /api/redemptions/ | 获取兑换记录 | JWT |
| GET | /api/redemptions/{id} | 获取兑换详情 | JWT |
| PUT | /api/redemptions/{id}/confirm | 确认兑换 | Admin |
| PUT | /api/redemptions/{id}/cancel | 取消兑换 | JWT |
| GET | /api/redemptions/credits/balance | 获取积分余额 | JWT |
| GET | /api/redemptions/credits/transactions | 获取积分交易记录 | JWT |
| POST | /api/redemptions/credits/adjust | 调整积分 | Admin |

### 用户管理 (/api/users)

| 方法 | 路径 | 用途 | 认证 |
|------|------|------|------|
| GET | /api/users/ | 获取员工列表 | Admin |
| GET | /api/users/profile | 获取当前用户资料 | JWT |
| PUT | /api/users/profile | 更新当前用户资料 | JWT |
| POST | /api/users/ | 创建员工 | Admin |
| PUT | /api/users/{id} | 更新员工信息 | JWT/Admin |
| DELETE | /api/users/{id} | 删除员工 | Admin |
| GET | /api/users/departments/list | 获取部门列表 | JWT |

### 报告 (/api/reports)

| 方法 | 路径 | 用途 | 认证 |
|------|------|------|------|
| GET | /api/reports/dashboard | 仪表板统计 | Admin |
| GET | /api/reports/redemption-trends | 兑换趋势 | Admin |
| GET | /api/reports/popular-products | 热门产品 | Admin |
| GET | /api/reports/department-stats | 部门统计 | Admin |
| GET | /api/reports/user-activity/{id} | 用户活动报告 | JWT |
| GET | /api/reports/my-activity | 当前用户活动 | JWT |

### 系统

| 方法 | 路径 | 用途 | 认证 |
|------|------|------|------|
| GET | /api | API 根路径信息 | 无 |
| GET | /api/health | 健康检查 | 无 |

## 数据模型

### User
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String (UUID) | 主键 |
| cognito_user_id | String | Cognito 用户 ID |
| email | String | 邮箱（唯一） |
| full_name | String | 全名 |
| department | String | 部门 |
| role | String | 角色 (admin/employee) |
| location | String | 位置 |
| status | String | 状态 (active/inactive) |

### Product
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String (UUID) | 主键 |
| name | String | 产品名称 |
| description | Text | 描述 |
| points_required | Integer | 所需积分 |
| category | String | 分类 |
| stock_quantity | Integer | 库存数量 |
| status | String | 状态 (active/inactive) |

### CreditBalance
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String (UUID) | 主键 |
| user_id | String (FK) | 用户 ID |
| current_balance | Integer | 当前余额 |
| total_earned | Integer | 总赚取 |
| total_spent | Integer | 总消费 |

### ShoppingCart / CartItem
| 字段 | 类型 | 说明 |
|------|------|------|
| cart: id, user_id | String | 购物车 |
| item: cart_id, product_id, quantity, points_per_item | Mixed | 购物车项 |

### Redemption / RedemptionItem
| 字段 | 类型 | 说明 |
|------|------|------|
| redemption: id, user_id, total_points, total_items, status | Mixed | 兑换订单 |
| item: redemption_id, product_id, product_name, quantity, points_per_item, total_points | Mixed | 兑换项 |

## API 响应格式

所有 API 返回统一格式：
```json
{
  "success": true,
  "message": "操作成功",
  "data": { ... }
}
```
