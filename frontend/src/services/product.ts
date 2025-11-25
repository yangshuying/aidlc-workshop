import { apiClient } from './api'
import type { Product, ApiResponse, Pagination } from '@/types'

export interface ProductFilters {
  category?: string
  search?: string
  status?: string
  page?: number
  limit?: number
}

export interface ProductListResponse {
  products: Product[]
  pagination: Pagination
}

export class ProductService {
  async getProducts(filters: ProductFilters = {}): Promise<Product[]> {
    const params = new URLSearchParams()
    if (filters.category) params.append('category', filters.category)
    if (filters.search) params.append('search', filters.search)
    if (filters.status) params.append('status', filters.status)
    if (filters.page) params.append('page', filters.page.toString())
    if (filters.limit) params.append('limit', filters.limit.toString())

    const queryString = params.toString()
    const url = queryString ? `/products?${queryString}` : '/products/'
    const response = await apiClient.get<ProductListResponse>(url)
    
    if (response.success && response.data) {
      return response.data.products
    }

    throw new Error(response.message || '获取产品列表失败')
  }

  async getProduct(id: string): Promise<Product> {
    const response = await apiClient.get<{ product: Product }>(`/products/${id}`)

    if (response.success && response.data) {
      return response.data.product
    }

    throw new Error(response.message || '获取产品详情失败')
  }

  async getCategories(): Promise<string[]> {
    const response = await apiClient.get<{ categories: Array<{ name: string }> }>(
      '/products/categories/list'
    )

    if (response.success && response.data) {
      return response.data.categories.map(cat => cat.name)
    }

    throw new Error(response.message || '获取产品类别失败')
  }

  async createProduct(productData: Partial<Product>): Promise<Product> {
    const response = await apiClient.post<{ product: Product }>('/products/', productData)

    if (response.success && response.data) {
      return response.data.product
    }

    throw new Error(response.message || '创建产品失败')
  }

  async updateProduct(id: string, productData: Partial<Product>): Promise<Product> {
    const response = await apiClient.put<{ product: Product }>(`/products/${id}`, productData)

    if (response.success && response.data) {
      return response.data.product
    }

    throw new Error(response.message || '更新产品失败')
  }

  async deleteProduct(id: string): Promise<void> {
    const response = await apiClient.delete(`/products/${id}`)

    if (!response.success) {
      throw new Error(response.message || '删除产品失败')
    }
  }
}

export const productService = new ProductService()
