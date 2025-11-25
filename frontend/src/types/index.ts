// 用户相关类型
export interface User {
  id: string
  email: string
  name: string
  department: string
  role: 'admin' | 'employee'
  location?: string
  status: 'active' | 'inactive'
}

// 产品相关类型
export interface Product {
  id: string
  name: string
  description?: string
  points_required: number
  category: string
  image_s3_path?: string
  stock_quantity: number
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

// 购物车相关类型
export interface CartItem {
  product_id: string
  product_name: string
  points_per_item: number
  quantity: number
  total_points: number
  stock_available: number
  added_at: string
}

export interface CartSummary {
  total_items: number
  total_points: number
  item_count: number
}

// 积分相关类型
export interface CreditBalance {
  current_balance: number
  total_earned: number
  total_spent: number
  last_updated?: string
}

export interface CreditTransaction {
  id: string
  transaction_type: 'earn' | 'spend' | 'adjust'
  amount: number
  balance_after: number
  reason: string
  created_at: string
}

// 兑换相关类型
export interface Redemption {
  id: string
  total_points: number
  total_items: number
  status: 'pending' | 'confirmed' | 'cancelled'
  created_at: string
  updated_at: string
}

// 报告分析相关类型
export interface DashboardStats {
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

export interface RedemptionData {
  label: string
  count: number
  date: string
}

export interface ReportData {
  id: string
  date: string
  userName: string
  productName: string
  points: number
  status: string
}

// API 响应类型
export interface ApiResponse<T = any> {
  success: boolean
  message: string
  data?: T
}

// 分页类型
export interface Pagination {
  page: number
  limit: number
  total: number
}
