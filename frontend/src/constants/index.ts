// API 基础配置
export const API_BASE_URL = '/api'

// 本地存储键名
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  USER_INFO: 'user_info',
} as const

// 路由路径
export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  PRODUCTS: '/products',
  CART: '/cart',
  PROFILE: '/profile',
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    PRODUCTS: '/admin/products',
    EMPLOYEES: '/admin/employees',
    REPORTS: '/admin/reports',
  },
} as const

// 用户角色
export const USER_ROLES = {
  ADMIN: 'admin',
  EMPLOYEE: 'employee',
} as const

// 部门列表
export const DEPARTMENTS = [
  'Finance',
  'Engineering', 
  'Marketing',
  'Sales',
  'Design',
] as const

// 产品状态
export const PRODUCT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
} as const

// 兑换状态
export const REDEMPTION_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
} as const
