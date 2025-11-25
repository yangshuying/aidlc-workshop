import { apiClient } from './api'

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

export class ReportService {
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await apiClient.get<{ dashboard_stats: DashboardStats }>('/reports/dashboard')
    
    if (response.success && response.data) {
      return response.data.dashboard_stats
    }
    
    throw new Error(response.message || '获取仪表板数据失败')
  }

  async getRedemptionTrends(days: number = 30) {
    const response = await apiClient.get(`/reports/redemption-trends?days=${days}`)
    
    if (response.success && response.data) {
      return response.data
    }
    
    throw new Error(response.message || '获取兑换趋势失败')
  }

  async getPopularProducts(limit: number = 10) {
    const response = await apiClient.get(`/reports/popular-products?limit=${limit}`)
    
    if (response.success && response.data) {
      return response.data
    }
    
    throw new Error(response.message || '获取热门产品失败')
  }

  async getDepartmentStats() {
    const response = await apiClient.get('/reports/department-stats')
    
    if (response.success && response.data) {
      return response.data
    }
    
    throw new Error(response.message || '获取部门统计失败')
  }
}

export const reportService = new ReportService()
