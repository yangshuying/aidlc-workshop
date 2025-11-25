import { apiClient } from './api'
import { storage } from '@/utils'
import { STORAGE_KEYS } from '@/constants'
import type { User } from '@/types'

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResponse {
  access_token: string
  token_type: string
  user: User
}

export class AuthService {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/login', credentials)
    
    if (response.success && response.data) {
      // 存储令牌和用户信息 - token直接存储，不进行JSON编码
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, response.data.access_token)
      storage.set(STORAGE_KEYS.USER_INFO, response.data.user)
      return response.data
    }
    
    throw new Error(response.message || '登录失败')
  }

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout')
    } catch (error) {
      console.error('Logout API call failed:', error)
    } finally {
      // 清除本地存储
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
      storage.remove(STORAGE_KEYS.USER_INFO)
    }
  }

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<{ user: User }>('/auth/me')
    
    if (response.success && response.data) {
      // 更新本地存储的用户信息
      storage.set(STORAGE_KEYS.USER_INFO, response.data.user)
      return response.data.user
    }
    
    throw new Error(response.message || '获取用户信息失败')
  }

  getStoredUser(): User | null {
    return storage.get(STORAGE_KEYS.USER_INFO)
  }

  getStoredToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
  }

  isAuthenticated(): boolean {
    return !!this.getStoredToken()
  }
}

export const authService = new AuthService()
