import { useState } from 'react'
import { Card, Button, InputNumber, Tag, Descriptions, Image, Space } from 'antd'
import { ShoppingCartOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { formatPoints, formatDate } from '@/utils'
import type { Product } from '@/types'

interface ProductDetailProps {
  product: Product
  onAddToCart?: (product: Product, quantity: number) => void
  onBack?: () => void
  loading?: boolean
}

export function ProductDetail({ 
  product, 
  onAddToCart, 
  onBack, 
  loading = false 
}: ProductDetailProps) {
  const [quantity, setQuantity] = useState(1)

  const isOutOfStock = product.stock_quantity === 0
  const maxQuantity = Math.min(product.stock_quantity, 10) // 限制最大购买数量

  const handleAddToCart = () => {
    if (onAddToCart && quantity > 0) {
      onAddToCart(product, quantity)
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      {onBack && (
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={onBack}
          className="mb-4"
        >
          返回列表
        </Button>
      )}

      <Card>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 产品图片 */}
          <div className="space-y-4">
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
              {product.image_s3_path ? (
                <Image
                  src={product.image_s3_path}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-6xl">
                  📦
                </div>
              )}
            </div>
          </div>

          {/* 产品信息 */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-2xl font-bold">{product.name}</h1>
                <Tag color="blue">{product.category}</Tag>
                {product.status === 'inactive' && (
                  <Tag color="red">已下架</Tag>
                )}
              </div>
              <p className="text-gray-600 text-lg">
                {product.description || '暂无详细描述'}
              </p>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {formatPoints(product.points_required)} 积分
              </div>
              <div className="text-sm text-gray-600">
                库存数量: {product.stock_quantity} 件
              </div>
            </div>

            {/* 购买操作 */}
            {!isOutOfStock && product.status === 'active' && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium">购买数量:</span>
                  <InputNumber
                    min={1}
                    max={maxQuantity}
                    value={quantity}
                    onChange={(value) => setQuantity(value || 1)}
                    className="w-24"
                  />
                  <span className="text-sm text-gray-500">
                    (最多 {maxQuantity} 件)
                  </span>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>总计:</span>
                  <span className="text-lg font-bold text-blue-600">
                    {formatPoints(product.points_required * quantity)} 积分
                  </span>
                </div>

                <Space>
                  <Button
                    type="primary"
                    size="large"
                    icon={<ShoppingCartOutlined />}
                    loading={loading}
                    onClick={handleAddToCart}
                  >
                    加入购物车
                  </Button>
                </Space>
              </div>
            )}

            {isOutOfStock && (
              <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                <div className="text-red-600 font-medium">商品暂时缺货</div>
                <div className="text-red-500 text-sm">请关注库存更新</div>
              </div>
            )}

            {/* 产品详细信息 */}
            <Descriptions title="产品信息" column={1} size="small">
              <Descriptions.Item label="产品ID">
                {product.id}
              </Descriptions.Item>
              <Descriptions.Item label="类别">
                {product.category}
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={product.status === 'active' ? 'green' : 'red'}>
                  {product.status === 'active' ? '上架中' : '已下架'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {formatDate(product.created_at)}
              </Descriptions.Item>
              <Descriptions.Item label="更新时间">
                {formatDate(product.updated_at)}
              </Descriptions.Item>
            </Descriptions>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default ProductDetail
