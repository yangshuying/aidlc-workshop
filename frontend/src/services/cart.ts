import { apiClient } from './api'
import type { CartItem, CartSummary } from '@/types'

export interface CartResponse {
  items: CartItem[]
  summary: CartSummary
}

export class CartService {

  async getCart(): Promise<CartResponse> {
    const response = await apiClient.get<CartResponse>('/cart/')
    
    if (response.success && response.data) {
      return response.data
    }
    
    throw new Error(response.message || '获取购物车失败')
  }

  async getCartItems(): Promise<CartItem[]> {
    const cart = await this.getCart()
    return cart.items
  }

  async getCartSummary(): Promise<CartSummary> {
    const cart = await this.getCart()
    return cart.summary
  }

  async addToCart(productId: string, quantity: number = 1): Promise<void> {
    const response = await apiClient.post('/cart/items', {
      product_id: productId,
      quantity,
    })
    
    if (!response.success) {
      throw new Error(response.message || '添加到购物车失败')
    }
  }

  async updateCartItem(productId: string, quantity: number): Promise<void> {
    const response = await apiClient.put(`/cart/items/${productId}`, {
      quantity,
    })
    
    if (!response.success) {
      throw new Error(response.message || '更新购物车失败')
    }
  }

  async removeCartItem(productId: string): Promise<void> {
    const response = await apiClient.delete(`/cart/items/${productId}`)
    
    if (!response.success) {
      throw new Error(response.message || '删除购物车商品失败')
    }
  }

  async clearCart(): Promise<void> {
    const response = await apiClient.delete('/cart/')
    
    if (!response.success) {
      throw new Error(response.message || '清空购物车失败')
    }
  }

  async checkout(): Promise<{ redemption_id: string }> {
    const response = await apiClient.post<{ redemption_id: string }>('/redemptions/')
    
    if (response.success && response.data) {
      return response.data
    }
    
    throw new Error(response.message || '结账失败')
  }
}

export const cartService = new CartService()
