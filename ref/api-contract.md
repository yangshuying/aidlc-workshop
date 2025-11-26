# AWSomeShop API Contract

## 文档概述

本文档描述 AWSomeShop 员工积分兑换系统的 API 接口规范，包括所有 REST API 端点、请求参数、响应格式和数据模型定义。

**文档版本**: 1.1  
**最后更新**: 2024-12-26  
**API 基础路径**: `http://127.0.0.1:8000/api`  
**API 文档**: `http://127.0.0.1:8000/docs`

**版本历史**:
- v1.1 (2024-12-26): 添加员工创建 API 端点，更新用户管理章节，添加员工创建流程序列图
- v1.0 (2024-01-01): 初始版本

---

## 认证机制

### JWT Token 认证

所有需要认证的 API 端点都使用 JWT Token 进行身份验证。

**请求头格式**:
```
Authorization: Bearer <access_token>
```

**Token 获取**: 通过 `/api/auth/login` 端点登录获取

**Token 有效期**: 30 分钟

**角色权限**:
- `employee`: 员工角色，可以浏览产品、管理购物车、兑换商品
- `admin`: 管理员角色，拥有所有员工权限 + 产品管理、用户管理、报告查看

---

## 通用约定

### 响应格式

所有 API 响应遵循统一格式：

```typescript
interface ApiResponse<T> {
  success: boolean      // 请求是否成功
  message: string       // 响应消息
  data?: T             // 响应数据（可选）
}
```

### HTTP 状态码

- `200 OK`: 请求成功
- `400 Bad Request`: 请求参数错误
- `401 Unauthorized`: 未认证或 Token 无效
- `403 Forbidden`: 无权限访问
- `404 Not Found`: 资源不存在
- `500 Internal Server Error`: 服务器内部错误

### 错误响应格式

```typescript
{
  success: false,
  message: string,      // 错误描述
  data?: {
    errors?: object    // 详细错误信息（可选）
  }
}
```

---

## API 端点

### 1. 认证相关 (Auth)

#### 1.1 用户登录

**端点**: `POST /api/auth/login`

**权限**: 无需认证

**请求体**:
```typescript
{
  email: string        // 用户邮箱
  password: string     // 用户密码
}
```

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    access_token: string
    token_type: string
    user: {
      id: string
      email: string
      name: string
      department: string
      role: 'admin' | 'employee'
    }
  }
}
```

**前端调用示例**:
```typescript
import { authService } from '@/services/auth'

const response = await authService.login({
  email: 'user@example.com',
  password: 'password123'
})
```

---

#### 1.2 获取当前用户信息

**端点**: `GET /api/auth/me`

**权限**: 需要认证

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    user: {
      id: string
      email: string
      name: string
      department: string
      role: 'admin' | 'employee'
    }
  }
}
```

---

#### 1.3 用户登出

**端点**: `POST /api/auth/logout`

**权限**: 需要认证

**响应**:
```typescript
{
  success: boolean
  message: string
}
```

---

#### 1.4 刷新 Token

**端点**: `POST /api/auth/refresh`

**权限**: 需要认证

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    access_token: string
    token_type: string
  }
}
```

---

### 2. 产品管理 (Products)

#### 2.1 获取产品列表

**端点**: `GET /api/products/`

**权限**: 无需认证

**查询参数**:
- `category` (string, 可选): 产品类别
- `search` (string, 可选): 搜索关键词
- `status` (string, 默认: "active"): 产品状态
- `page` (integer, 默认: 1): 页码
- `limit` (integer, 默认: 20): 每页数量

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    products: Array<{
      id: string
      name: string
      description: string
      points_required: number
      category: string
      stock_quantity: number
      status: 'active' | 'inactive'
      created_at: string
    }>
    pagination: {
      page: number
      limit: number
      total: number
    }
  }
}
```

**前端调用示例**:
```typescript
import { productService } from '@/services/product'

const products = await productService.getProducts({
  category: 'Electronics',
  page: 1,
  limit: 20
})
```

---

#### 2.2 获取产品详情

**端点**: `GET /api/products/{product_id}`

**权限**: 需要认证

**路径参数**:
- `product_id` (string): 产品 ID

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    product: {
      id: string
      name: string
      description: string
      points_required: number
      category: string
      stock_quantity: number
      status: 'active' | 'inactive'
      created_at: string
      updated_at: string
    }
  }
}
```

---

#### 2.3 创建产品

**端点**: `POST /api/products/`

**权限**: 需要管理员权限

**请求体**:
```typescript
{
  name: string
  description?: string
  points_required: number
  category: string
  stock_quantity?: number
}
```

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    product: {
      id: string
      name: string
      description: string
      points_required: number
      category: string
      stock_quantity: number
      status: string
    }
  }
}
```

---

#### 2.4 更新产品

**端点**: `PUT /api/products/{product_id}`

**权限**: 需要管理员权限

**路径参数**:
- `product_id` (string): 产品 ID

**请求体**:
```typescript
{
  name?: string
  description?: string
  points_required?: number
  category?: string
  stock_quantity?: number
  status?: 'active' | 'inactive'
}
```

**响应**: 同创建产品

---

#### 2.5 删除产品

**端点**: `DELETE /api/products/{product_id}`

**权限**: 需要管理员权限

**路径参数**:
- `product_id` (string): 产品 ID

**响应**:
```typescript
{
  success: boolean
  message: string
}
```

---

#### 2.6 获取产品类别列表

**端点**: `GET /api/products/categories/list`

**权限**: 需要认证

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    categories: Array<{
      name: string
    }>
  }
}
```

---

### 3. 购物车 (Cart)

#### 3.1 获取购物车

**端点**: `GET /api/cart/`

**权限**: 需要认证

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    items: Array<{
      product_id: string
      product_name: string
      points_per_item: number
      quantity: number
      total_points: number
      stock_available: number
      added_at: string
    }>
    summary: {
      total_items: number
      total_points: number
      item_count: number
    }
  }
}
```

**前端调用示例**:
```typescript
import { cartService } from '@/services/cart'

const cart = await cartService.getCart()
```

---

#### 3.2 添加商品到购物车

**端点**: `POST /api/cart/items`

**权限**: 需要认证

**请求体**:
```typescript
{
  product_id: string
  quantity: number      // 默认: 1
}
```

**响应**:
```typescript
{
  success: boolean
  message: string
}
```

---

#### 3.3 更新购物车商品数量

**端点**: `PUT /api/cart/items/{product_id}`

**权限**: 需要认证

**路径参数**:
- `product_id` (string): 产品 ID

**请求体**:
```typescript
{
  quantity: number
}
```

**响应**:
```typescript
{
  success: boolean
  message: string
}
```

---

#### 3.4 从购物车移除商品

**端点**: `DELETE /api/cart/items/{product_id}`

**权限**: 需要认证

**路径参数**:
- `product_id` (string): 产品 ID

**响应**:
```typescript
{
  success: boolean
  message: string
}
```

---

#### 3.5 清空购物车

**端点**: `DELETE /api/cart/`

**权限**: 需要认证

**响应**:
```typescript
{
  success: boolean
  message: string
}
```

---

### 4. 兑换管理 (Redemptions)

#### 4.1 创建兑换订单

**端点**: `POST /api/redemptions/`

**权限**: 需要认证

**说明**: 从当前用户的购物车创建兑换订单

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    redemption: {
      id: string
      total_points: number
      total_items: number
      status: 'pending' | 'confirmed' | 'cancelled'
      created_at: string
    }
  }
}
```

---

#### 4.2 获取兑换列表

**端点**: `GET /api/redemptions/`

**权限**: 需要认证

**查询参数**:
- `status` (string, 可选): 订单状态
- `page` (integer, 默认: 1): 页码
- `limit` (integer, 默认: 20): 每页数量

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    redemptions: Array<{
      id: string
      total_points: number
      total_items: number
      status: 'pending' | 'confirmed' | 'cancelled'
      created_at: string
      updated_at: string
    }>
    pagination: {
      page: number
      limit: number
      total: number
    }
  }
}
```

---

#### 4.3 获取兑换订单详情

**端点**: `GET /api/redemptions/{redemption_id}`

**权限**: 需要认证（用户只能查看自己的订单，管理员可查看所有）

**路径参数**:
- `redemption_id` (string): 兑换订单 ID

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    redemption: {
      id: string
      user_id: string
      total_points: number
      total_items: number
      status: string
      created_at: string
      updated_at: string
    }
    items: Array<{
      product_id: string
      product_name: string
      quantity: number
      points_per_item: number
      total_points: number
    }>
  }
}
```

---

#### 4.4 确认兑换订单

**端点**: `PUT /api/redemptions/{redemption_id}/confirm`

**权限**: 需要管理员权限

**路径参数**:
- `redemption_id` (string): 兑换订单 ID

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    redemption: {
      id: string
      status: string
      updated_at: string
    }
  }
}
```

---

#### 4.5 取消兑换订单

**端点**: `PUT /api/redemptions/{redemption_id}/cancel`

**权限**: 需要认证（用户只能取消自己的订单，管理员可取消所有）

**路径参数**:
- `redemption_id` (string): 兑换订单 ID

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    redemption: {
      id: string
      status: string
      updated_at: string
    }
  }
}
```

---

#### 4.6 获取积分余额

**端点**: `GET /api/redemptions/credits/balance`

**权限**: 需要认证

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    credit_summary: {
      current_balance: number
      total_earned: number
      total_spent: number
    }
  }
}
```

---

#### 4.7 获取积分交易记录

**端点**: `GET /api/redemptions/credits/transactions`

**权限**: 需要认证

**查询参数**:
- `transaction_type` (string, 可选): 交易类型 (earn, spend, adjust)
- `page` (integer, 默认: 1): 页码
- `limit` (integer, 默认: 20): 每页数量

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    transactions: Array<{
      id: string
      transaction_type: 'earn' | 'spend' | 'adjust'
      amount: number
      balance_after: number
      reason: string
      created_at: string
    }>
    pagination: {
      page: number
      limit: number
      total: number
    }
  }
}
```

---

#### 4.8 调整用户积分

**端点**: `POST /api/redemptions/credits/adjust`

**权限**: 需要管理员权限

**请求体**:
```typescript
{
  user_id: string
  amount: number
  reason: string
}
```

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    transaction: {
      id: string
      amount: number
      balance_after: number
      reason: string
    }
  }
}
```

---

### 5. 用户管理 (Users)

#### 5.1 获取员工列表

**端点**: `GET /api/users/`

**权限**: 需要管理员权限

**查询参数**:
- `department` (string, 可选): 部门
- `role` (string, 可选): 角色
- `status` (string, 默认: "active"): 状态
- `page` (integer, 默认: 1): 页码
- `limit` (integer, 默认: 20): 每页数量

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    employees: Array<{
      id: string
      email: string
      name: string
      full_name: string
      department: string
      role: 'admin' | 'employee'
      location: string
      status: 'active' | 'inactive'
      created_at: string
    }>
    pagination: {
      page: number
      limit: number
      total: number
    }
  }
}
```

---

#### 5.2 获取当前用户资料

**端点**: `GET /api/users/profile`

**权限**: 需要认证

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    id: string
    email: string
    full_name: string
    department: string
    role: string
    location: string
    status: string
    credit_balance: {
      current_balance: number
      total_earned: number
      total_spent: number
    }
    created_at: string
  }
}
```

---

#### 5.3 更新当前用户资料

**端点**: `PUT /api/users/profile`

**权限**: 需要认证

**请求体**:
```typescript
{
  full_name?: string
  location?: string
}
```

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    user: {
      id: string
      email: string
      full_name: string
      department: string
      role: string
      location: string
      status: string
    }
  }
}
```

---

#### 5.4 创建员工

**端点**: `POST /api/users/`

**权限**: 需要管理员权限

**说明**: 创建新员工账户，系统会自动：
- 在 Cognito 中创建用户（初始密码: "password123"）
- 创建数据库用户记录
- 分配初始积分 100 分
- 新员工可立即使用初始密码登录

**安全提示**: 
- ⚠️ 开发环境使用固定初始密码 "password123"
- ⚠️ 生产环境建议使用随机密码并通过邮件发送
- ⚠️ 建议要求用户首次登录时修改密码

**请求体**:
```typescript
{
  email: string                  // 员工邮箱（必填，唯一）
  full_name: string              // 员工全名（必填）
  department: string             // 部门（必填）
  role?: 'admin' | 'employee'    // 角色（可选，默认: 'employee'）
  location?: string              // 工作地点（可选）
}
```

**请求示例**:
```typescript
{
  "email": "john.doe@company.com",
  "full_name": "John Doe",
  "department": "Engineering",
  "role": "employee",
  "location": "Beijing"
}
```

**响应**:
```typescript
{
  success: boolean
  message: string                // "员工创建成功"
  data: {
    employee: {
      id: string                 // 用户 ID (UUID)
      email: string
      full_name: string
      department: string
      role: string
      location: string
      status: string             // "active"
    }
  }
}
```

**错误响应**:
- `400 Bad Request`: 请求参数验证失败
  ```typescript
  {
    success: false,
    message: "验证失败",
    data: {
      errors: {
        email: "邮箱格式不正确",
        full_name: "姓名不能为空"
      }
    }
  }
  ```
- `409 Conflict`: 邮箱已存在
  ```typescript
  {
    success: false,
    message: "邮箱已存在"
  }
  ```

**前端调用示例**:
```typescript
import { userService } from '@/services/user'

try {
  const employee = await userService.createEmployee({
    email: 'john.doe@company.com',
    full_name: 'John Doe',
    department: 'Engineering',
    role: 'employee',
    location: 'Beijing'
  })
  console.log('员工创建成功:', employee)
} catch (error) {
  console.error('创建失败:', error.message)
}
```

---

#### 5.5 更新员工信息

**端点**: `PUT /api/users/{user_id}`

**权限**: 需要认证（用户只能更新自己的部分信息，管理员可更新所有）

**路径参数**:
- `user_id` (string): 用户 ID

**请求体**:
```typescript
{
  full_name?: string
  department?: string
  location?: string
  status?: 'active' | 'inactive'
}
```

**响应**: 同创建员工

---

#### 5.6 删除员工

**端点**: `DELETE /api/users/{user_id}`

**权限**: 需要管理员权限

**路径参数**:
- `user_id` (string): 用户 ID

**响应**:
```typescript
{
  success: boolean
  message: string
}
```

---

#### 5.7 获取部门列表

**端点**: `GET /api/users/departments/list`

**权限**: 需要认证

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    departments: string[]
  }
}
```

---

### 6. 报告分析 (Reports)

#### 6.1 获取仪表板统计数据

**端点**: `GET /api/reports/dashboard`

**权限**: 需要管理员权限

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    dashboard_stats: {
      users: {
        total: number
        active: number
        inactive: number
      }
      products: {
        total: number
        active: number
        inactive: number
      }
      redemptions: {
        total: number
        pending: number
        completed: number
      }
      points: {
        total_spent: number
      }
    }
  }
}
```

---

#### 6.2 获取兑换趋势报告

**端点**: `GET /api/reports/redemption-trends`

**权限**: 需要管理员权限

**查询参数**:
- `days` (integer, 默认: 30): 统计天数 (1-365)

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    redemption_trends: Array<{
      date: string
      count: number
      total_points: number
    }>
  }
}
```

---

#### 6.3 获取热门产品报告

**端点**: `GET /api/reports/popular-products`

**权限**: 需要管理员权限

**查询参数**:
- `limit` (integer, 默认: 10): 返回数量 (1-50)

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    popular_products: Array<{
      product_id: string
      product_name: string
      redemption_count: number
      total_points: number
    }>
  }
}
```

---

#### 6.4 获取部门统计报告

**端点**: `GET /api/reports/department-stats`

**权限**: 需要管理员权限

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    department_stats: Array<{
      department: string
      user_count: number
      total_redemptions: number
      total_points_spent: number
    }>
  }
}
```

---

#### 6.5 获取用户活动报告

**端点**: `GET /api/reports/user-activity/{user_id}`

**权限**: 需要认证（用户只能查看自己的报告，管理员可查看所有）

**路径参数**:
- `user_id` (string): 用户 ID

**响应**:
```typescript
{
  success: boolean
  message: string
  data: {
    user_activity_report: {
      user_id: string
      total_redemptions: number
      total_points_spent: number
      recent_redemptions: Array<object>
    }
  }
}
```

---

#### 6.6 获取当前用户活动报告

**端点**: `GET /api/reports/my-activity`

**权限**: 需要认证

**响应**: 同获取用户活动报告

---

## 数据模型

### User (用户)

```typescript
interface User {
  id: string                    // 用户 ID (UUID)
  cognito_user_id: string       // Cognito 用户 ID (唯一)
  email: string                 // 邮箱 (唯一)
  full_name: string             // 全名（标准字段）
  name: string                  // 名称（full_name 的别名，用于向后兼容）
  department: string            // 部门
  role: 'admin' | 'employee'    // 角色
  location?: string             // 位置
  status: 'active' | 'inactive' // 状态
  created_at: string            // 创建时间 (ISO 8601)
  updated_at: string            // 更新时间 (ISO 8601)
  deleted_at?: string           // 删除时间 (软删除)
}
```

**字段说明**:
- `full_name`: 标准字段，推荐在新代码中使用
- `name`: `full_name` 的别名，为了向后兼容而保留，后端会同时返回两个字段
- 新员工创建时会自动获得 100 积分初始余额
- 初始密码为 "password123"（开发环境）

**关系**:
- 一对一: CreditBalance
- 一对多: CreditTransaction
- 一对一: ShoppingCart
- 一对多: Redemption

---

### CreditBalance (积分余额)

```typescript
interface CreditBalance {
  id: string              // 积分余额 ID (UUID)
  user_id: string         // 用户 ID (外键)
  current_balance: number // 当前余额
  total_earned: number    // 总获得积分
  total_spent: number     // 总消费积分
  updated_at: string      // 更新时间 (ISO 8601)
}
```

**关系**:
- 多对一: User

---

### CreditTransaction (积分交易)

```typescript
interface CreditTransaction {
  id: string                                // 交易 ID (UUID)
  user_id: string                           // 用户 ID (外键)
  transaction_type: 'earn' | 'spend' | 'adjust'  // 交易类型
  amount: number                            // 交易金额
  balance_after: number                     // 交易后余额
  reason: string                            // 交易原因
  reference_id?: string                     // 关联 ID
  reference_type?: string                   // 关联类型
  created_at: string                        // 创建时间 (ISO 8601)
}
```

**关系**:
- 多对一: User

---

### Product (产品)

```typescript
interface Product {
  id: string                    // 产品 ID (UUID)
  name: string                  // 产品名称
  description?: string          // 产品描述
  points_required: number       // 所需积分
  category: string              // 产品类别
  image_s3_path?: string        // 图片 S3 路径
  stock_quantity: number        // 库存数量
  status: 'active' | 'inactive' // 状态
  created_at: string            // 创建时间 (ISO 8601)
  updated_at: string            // 更新时间 (ISO 8601)
  deleted_at?: string           // 删除时间 (软删除)
}
```

**关系**:
- 一对多: CartItem
- 一对多: RedemptionItem

---

### ShoppingCart (购物车)

```typescript
interface ShoppingCart {
  id: string         // 购物车 ID (UUID)
  user_id: string    // 用户 ID (外键)
  created_at: string // 创建时间 (ISO 8601)
  updated_at: string // 更新时间 (ISO 8601)
}
```

**关系**:
- 多对一: User
- 一对多: CartItem

---

### CartItem (购物车项)

```typescript
interface CartItem {
  id: string              // 购物车项 ID (UUID)
  cart_id: string         // 购物车 ID (外键)
  product_id: string      // 产品 ID (外键)
  quantity: number        // 数量
  points_per_item: number // 单价积分
  added_at: string        // 添加时间 (ISO 8601)
}
```

**关系**:
- 多对一: ShoppingCart
- 多对一: Product

---

### Redemption (兑换订单)

```typescript
interface Redemption {
  id: string                                    // 兑换订单 ID (UUID)
  user_id: string                               // 用户 ID (外键)
  total_points: number                          // 总积分
  total_items: number                           // 总商品数
  status: 'pending' | 'confirmed' | 'cancelled' // 订单状态
  created_at: string                            // 创建时间 (ISO 8601)
  updated_at: string                            // 更新时间 (ISO 8601)
}
```

**关系**:
- 多对一: User
- 一对多: RedemptionItem

---

### RedemptionItem (兑换项)

```typescript
interface RedemptionItem {
  id: string              // 兑换项 ID (UUID)
  redemption_id: string   // 兑换订单 ID (外键)
  product_id: string      // 产品 ID (外键)
  product_name: string    // 产品名称（冗余存储）
  quantity: number        // 数量
  points_per_item: number // 单价积分
  total_points: number    // 总积分
}
```

**关系**:
- 多对一: Redemption
- 多对一: Product

---

## 前端 TypeScript 类型定义

完整的前端类型定义位于 `frontend/src/types/index.ts`，包括：

- `User`: 用户类型
- `Product`: 产品类型
- `CartItem`: 购物车项类型
- `CartSummary`: 购物车摘要类型
- `CreditBalance`: 积分余额类型
- `CreditTransaction`: 积分交易类型
- `Redemption`: 兑换订单类型
- `DashboardStats`: 仪表板统计类型
- `ApiResponse<T>`: API 响应类型
- `Pagination`: 分页类型

---

## 前端服务调用

### API 客户端

基础 API 客户端位于 `frontend/src/services/api.ts`：

```typescript
class ApiClient {
  async get<T>(endpoint: string): Promise<ApiResponse<T>>
  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>>
  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>>
  async delete<T>(endpoint: string): Promise<ApiResponse<T>>
}
```

### 服务模块

- `authService`: 认证服务 (`frontend/src/services/auth.ts`)
- `productService`: 产品服务 (`frontend/src/services/product.ts`)
- `cartService`: 购物车服务 (`frontend/src/services/cart.ts`)
- `creditService`: 积分服务 (`frontend/src/services/credit.ts`)
- `userService`: 用户服务 (`frontend/src/services/user.ts`)
  - `createEmployee()`: 创建新员工
  - `getEmployees()`: 获取员工列表
  - `updateEmployee()`: 更新员工信息
  - `adjustCredits()`: 调整员工积分（部分实现）
- `reportService`: 报告服务 (`frontend/src/services/report.ts`)

---

## 业务流程

### 员工创建流程

管理员通过系统创建新员工的完整流程：

```mermaid
sequenceDiagram
    participant Admin as 管理员
    participant WebApp as React 前端
    participant API as FastAPI 后端
    participant EmployeeService as EmployeeService
    participant Cognito as AWS Cognito
    participant DB as 数据库
    
    Admin->>WebApp: 填写员工信息表单
    WebApp->>WebApp: 前端验证（邮箱格式、必填字段）
    WebApp->>API: POST /api/users/
    
    API->>API: JWT 中间件验证管理员权限
    API->>EmployeeService: create_employee(employee_data)
    
    EmployeeService->>EmployeeService: 验证数据（ValidationService）
    EmployeeService->>DB: 检查邮箱是否已存在
    
    alt 邮箱已存在
        DB-->>EmployeeService: 邮箱重复
        EmployeeService-->>API: 抛出 409 Conflict 错误
        API-->>WebApp: 返回错误响应
        WebApp-->>Admin: 显示"邮箱已存在"
    else 邮箱可用
        EmployeeService->>EmployeeService: 生成 UUID 作为用户 ID
        EmployeeService->>DB: 创建用户记录
        DB-->>EmployeeService: 返回用户对象
        
        EmployeeService->>Cognito: 创建 Cognito 用户<br/>(初始密码: password123)
        Cognito-->>EmployeeService: 返回创建成功
        
        EmployeeService->>EmployeeService: 同步 Mock Cognito ID<br/>(仅开发环境)
        
        EmployeeService->>DB: 创建积分余额记录<br/>(初始 100 分)
        DB-->>EmployeeService: 返回积分余额
        
        EmployeeService-->>API: 返回完整用户对象
        API-->>WebApp: 返回成功响应
        WebApp->>WebApp: 刷新员工列表
        WebApp-->>Admin: 显示"员工创建成功"
    end
```

**流程说明**：

1. **前端验证**：
   - 邮箱格式验证
   - 必填字段检查（姓名、邮箱、部门、角色）
   - 使用 Ant Design Form 组件进行验证

2. **权限验证**：
   - JWT 中间件验证用户身份
   - 检查用户是否具有管理员权限
   - 非管理员用户会收到 403 Forbidden 错误

3. **数据验证**：
   - ValidationService 验证邮箱格式
   - 检查邮箱是否已在数据库中存在
   - 验证部门和角色的有效性

4. **用户创建**：
   - 生成 UUID 作为用户唯一标识
   - 在数据库中创建用户记录
   - 设置初始状态为 "active"

5. **Cognito 集成**：
   - 在 AWS Cognito 中创建用户
   - 设置初始密码为 "password123"（开发环境）
   - 开发环境使用 Mock Cognito 模拟

6. **积分初始化**：
   - 自动创建积分余额记录
   - 初始余额设置为 100 分
   - 记录在 CreditBalance 表中

7. **响应处理**：
   - 返回创建的员工信息
   - 前端刷新员工列表
   - 显示成功提示消息

---

## 附录

### 常见部门列表

- Finance (财务)
- Engineering (工程)
- Marketing (市场)
- Sales (销售)
- Design (设计)

### 常见产品类别

- Electronics (电子产品)
- Office Supplies (办公用品)
- Gift Cards (礼品卡)
- Books (书籍)
- Wellness (健康)

---

**文档结束**
