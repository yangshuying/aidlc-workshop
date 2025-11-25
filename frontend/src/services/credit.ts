import { apiClient } from './api'
import type { CreditBalance, CreditTransaction } from '@/types'

export interface CreditSummary {
  credit_summary: CreditBalance
}

export class CreditService {
  async getCreditBalance(): Promise<CreditBalance> {
    const response = await apiClient.get<CreditSummary>('/redemptions/credits/balance')
    
    if (response.success && response.data) {
      return response.data.credit_summary
    }
    
    throw new Error(response.message || '获取积分余额失败')
  }

  async getCreditTransactions(page: number = 1, limit: number = 20): Promise<{
    transactions: CreditTransaction[]
    pagination: { page: number; limit: number; total: number }
  }> {
    const response = await apiClient.get<{
      transactions: CreditTransaction[]
      pagination: { page: number; limit: number; total: number }
    }>(`/redemptions/credits/transactions?page=${page}&limit=${limit}`)
    
    if (response.success && response.data) {
      return response.data
    }
    
    throw new Error(response.message || '获取积分交易记录失败')
  }

  async adjustUserCredits(userId: string, amount: number, reason: string): Promise<void> {
    const response = await apiClient.post('/redemptions/credits/adjust', {
      user_id: userId,
      amount,
      reason
    })
    
    if (!response.success) {
      throw new Error(response.message || '积分调整失败')
    }
  }
}

export const creditService = new CreditService()
