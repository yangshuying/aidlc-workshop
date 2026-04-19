import { apiClient } from './api';
import type { DashboardStats, RedemptionData, ReportData } from '../types';

export const reportService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await apiClient.get('/reports/dashboard');
    if (response.success && response.data) {
      const s = response.data.dashboard_stats;
      // 将 C++ 后端的嵌套结构映射到前端期望的扁平结构
      return {
        totalUsers: s?.users?.total || 0,
        totalProducts: s?.products?.total || 0,
        totalRedemptions: s?.redemptions?.total || 0,
        totalPointsSpent: s?.points?.total_spent || 0,
        users: s?.users,
        products: s?.products,
        redemptions: s?.redemptions,
        points: s?.points,
      } as any;
    }
    throw new Error(response.message || '获取仪表板数据失败');
  },

  async getRecentActivities(): Promise<any[]> {
    const response = await apiClient.get('/reports/my-activity');
    if (response.success && response.data) {
      const activities = response.data.my_activity_report;
      // 确保返回数组，如果是对象则转换为空数组
      if (Array.isArray(activities)) {
        return activities;
      }
    }
    return [];
  },

  async getRedemptionData(period: 'week' | 'month' | 'year'): Promise<RedemptionData[]> {
    const response = await apiClient.get(`/reports/redemption-trends?period=${period}`);
    if (response.success && response.data) {
      return response.data.redemption_trends?.daily_data || [];
    }
    return [];
  },

  async getReportData(params: {
    type: 'redemptions' | 'users' | 'products';
    startDate?: string;
    endDate?: string;
  }): Promise<ReportData[]> {
    // 根据类型使用不同的端点
    let endpoint = '';
    switch (params.type) {
      case 'redemptions':
        endpoint = '/reports/redemption-trends';
        break;
      case 'products':
        endpoint = '/reports/popular-products';
        break;
      case 'users':
        endpoint = '/reports/department-stats';
        break;
      default:
        endpoint = '/reports/redemption-trends';
    }
    
    const response = await apiClient.get(endpoint);
    if (response.success && response.data) {
      // 根据不同端点返回不同的数据结构
      if (params.type === 'redemptions') {
        return response.data.redemption_trends?.daily_data || [];
      } else if (params.type === 'products') {
        return response.data.popular_products || [];
      } else if (params.type === 'users') {
        return response.data.department_stats || [];
      }
    }
    return [];
  },

  async exportReport(params: {
    type: 'redemptions' | 'users' | 'products';
    startDate?: string;
    endDate?: string;
  }): Promise<void> {
    // 暂时禁用导出功能，因为后端没有导出端点
    throw new Error('导出功能暂时不可用');
  },
};
