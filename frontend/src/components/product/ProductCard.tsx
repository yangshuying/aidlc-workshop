import { Card, Button, Tag, Badge } from 'antd'
import { ShoppingCartOutlined, EyeOutlined } from '@ant-design/icons'
import { formatPoints } from '@/utils'
import type { Product } from '@/types'

const { Meta } = Card

interface ProductCardProps {
  product: Product
  onClick?: () => void
  onAddToCart?: (product: Product) => void
  showActions?: boolean
}

export function ProductCard({ 
  product, 
  onClick, 
  onAddToCart, 
  showActions = true 
}: ProductCardProps) {
  const isOutOfStock = product.stock_quantity === 0
  const isLowStock = product.stock_quantity > 0 && product.stock_quantity <= 5

  const actions = showActions ? [
    <Button
      key="view"
      type="text"
      icon={<EyeOutlined />}
      onClick={onClick}
    >
      查看详情
    </Button>,
    <Button
      key="cart"
      type="primary"
      icon={<ShoppingCartOutlined />}
      disabled={isOutOfStock}
      onClick={() => onAddToCart?.(product)}
    >
      加入购物车
    </Button>,
  ] : undefined

  return (
    <Badge.Ribbon 
      text={isOutOfStock ? '缺货' : isLowStock ? '库存紧张' : undefined}
      color={isOutOfStock ? 'red' : isLowStock ? 'orange' : undefined}
    >
      <Card
        hoverable
        className="h-full"
        cover={
          <div className="h-48 bg-gray-100 flex items-center justify-center">
            {product.image_s3_path ? (
              <img
                alt={product.name}
                src={product.image_s3_path}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="text-gray-400 text-4xl">📦</div>
            )}
          </div>
        }
        actions={actions}
      >
        <Meta
          title={
            <div className="flex justify-between items-start">
              <span className="truncate">{product.name}</span>
              <Tag color="blue">{product.category}</Tag>
            </div>
          }
          description={
            <div className="space-y-2">
              <p className="text-gray-600 text-sm line-clamp-2">
                {product.description || '暂无描述'}
              </p>
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-blue-600">
                  {formatPoints(product.points_required)} 积分
                </span>
                <span className="text-sm text-gray-500">
                  库存: {product.stock_quantity}
                </span>
              </div>
            </div>
          }
        />
      </Card>
    </Badge.Ribbon>
  )
}

export default ProductCard
