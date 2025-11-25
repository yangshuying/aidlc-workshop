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

  async getEmployees(): Promise<User[]> {
    const response = await apiClient.get<{ employees: User[] }>('/users/')
    
    if (response.success && response.data) {
      return response.data.employees
    }
    
    throw new Error(response.message || '获取员工列表失败')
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
}

export const userService = new UserService()
