import { apiClient } from './api'
import type { User, CreditBalance, CreditTransaction } from '@/types'

export class UserService {
  async getProfile(): Promise<User> {
    const response = await apiClient.get<{ user: User }>('/auth/me')
    
    if (response.success && response.data) {
      return response.data.user
    }
    
    throw new Error(response.message || '获取用户资料失败')
  }

  async updateProfile(userData: Partial<User>): Promise<User> {
    const response = await apiClient.put<{ user: User }>('/users/profile', userData)
    
    if (response.success && response.data) {
      return response.data.user
    }
    
    throw new Error(response.message || '更新用户资料失败')
  }

  async getCreditBalance(): Promise<CreditBalance> {
    const response = await apiClient.get<{ credit_summary: CreditBalance }>('/redemptions/credits/balance')
    
    if (response.success && response.data) {
      return response.data.credit_summary
    }
    
    throw new Error(response.message || '获取积分余额失败')
  }

  async getCreditTransactions(): Promise<CreditTransaction[]> {
    const response = await apiClient.get<{ transactions: CreditTransaction[] }>('/redemptions/credits/transactions')
    
    if (response.success && response.data) {
      return response.data.transactions
    }
    
    throw new Error(response.message || '获取积分交易记录失败')
  }

  async getEmployees(params?: {
    department?: string
    role?: string
    status?: string
    page?: number
    limit?: number
  }): Promise<{
    employees: User[]
    pagination: {
      page: number
      limit: number
      total: number
    }
  }> {
    const queryParams = new URLSearchParams()
    
    if (params?.department) queryParams.append('department', params.department)
    if (params?.role) queryParams.append('role', params.role)
    if (params?.status) queryParams.append('status', params.status)
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    
    const url = `/users/${queryParams.toString() ? `?${queryParams.toString()}` : ''}`
    const response = await apiClient.get<{
      employees: User[]
      pagination: {
        page: number
        limit: number
        total: number
      }
    }>(url)
    
    if (response.success && response.data) {
      return response.data
    }
    
    throw new Error(response.message || '获取员工列表失败')
  }

  // 兼容旧的调用方式
  async getUsers(params?: {
    department?: string
    role?: string
    status?: string
    page?: number
    limit?: number
  }) {
    return this.getEmployees(params)
  }

  async updateEmployee(id: string, userData: Partial<User>): Promise<User> {
    const response = await apiClient.put<{ user: User }>(`/users/${id}`, userData)
    
    if (response.success && response.data) {
      return response.data.user
    }
    
    throw new Error(response.message || '更新员工信息失败')
  }

  async adjustCredits(userId: string, adjustment: {
    type: 'earn' | 'spend' | 'adjust'
    amount: number
    reason: string
  }): Promise<void> {
    const response = await apiClient.post(`/redemptions/credits/adjust`, {
      user_id: userId,
      ...adjustment
    })
    
    if (!response.success) {
      throw new Error(response.message || '调整积分失败')
    }
  }

  /**
   * 创建新员工
   * @param employeeData 员工数据
   * @returns 创建的员工信息
   * @throws 邮箱已存在、权限不足等错误
   */
  async createEmployee(employeeData: {
    email: string
    full_name: string
    department: string
    role: string
    location?: string
  }): Promise<User> {
    const response = await apiClient.post<{ employee: User }>(
      '/users/',
      employeeData
    )
    
    if (response.success && response.data) {
      return response.data.employee
    }
    
    throw new Error(response.message || '创建员工失败')
  }
}

export const userService = new UserService()
