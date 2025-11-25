import { useState, useEffect } from 'react'
import { Row, Col, Spin, Empty, Pagination } from 'antd'
import { productService, type ProductFilters } from '@/services/product'
import { notificationService } from '@/services/notification'
import ProductCard from './ProductCard'
import type { Product } from '@/types'

interface ProductListProps {
  filters?: ProductFilters
  onProductSelect?: (product: Product) => void
}

export function ProductList({ filters = {}, onProductSelect }: ProductListProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 12,
    total: 0,
  })

  const loadProducts = async (currentFilters: ProductFilters) => {
    setLoading(true)
    try {
      const response = await productService.getProducts({
        ...currentFilters,
        page: pagination.current,
        limit: pagination.pageSize,
      })
      
      setProducts(response.products)
      setPagination(prev => ({
        ...prev,
        total: response.pagination.total,
      }))
    } catch (error) {
      notificationService.error(
        error instanceof Error ? error.message : '加载产品失败'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts(filters)
  }, [filters, pagination.current, pagination.pageSize])

  const handlePageChange = (page: number, pageSize?: number) => {
    setPagination(prev => ({
      ...prev,
      current: page,
      pageSize: pageSize || prev.pageSize,
    }))
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Spin size="large" />
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <Empty
        description="暂无产品"
        className="py-12"
      />
    )
  }

  return (
    <div>
      <Row gutter={[16, 16]}>
        {products.map(product => (
          <Col key={product.id} xs={24} sm={12} md={8} lg={6}>
            <ProductCard
              product={product}
              onClick={() => onProductSelect?.(product)}
            />
          </Col>
        ))}
      </Row>

      {pagination.total > pagination.pageSize && (
        <div className="flex justify-center mt-8">
          <Pagination
            current={pagination.current}
            pageSize={pagination.pageSize}
            total={pagination.total}
            showSizeChanger
            showQuickJumper
            showTotal={(total, range) =>
              `第 ${range[0]}-${range[1]} 条，共 ${total} 条`
            }
            onChange={handlePageChange}
          />
        </div>
      )}
    </div>
  )
}

export default ProductList
