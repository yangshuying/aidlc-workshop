import { useState } from 'react'
import { Button, InputNumber, Space, Tag, Image } from 'antd'
import { DeleteOutlined, WarningOutlined } from '@ant-design/icons'
import { formatPoints, formatDate } from '@/utils'
import type { CartItem as CartItemType } from '@/types'

interface CartItemProps {
  item: CartItemType
  loading?: boolean
  onUpdateQuantity: (quantity: number) => void
  onRemove: () => void
}

export function CartItem({ item, loading = false, onUpdateQuantity, onRemove }: CartItemProps) {
  const [quantity, setQuantity] = useState(item.quantity)

  const isOutOfStock = item.stock_available === 0
  const isLowStock = item.stock_available > 0 && item.stock_available < item.quantity
  const maxQuantity = Math.min(item.stock_available, 10)

  const handleQuantityChange = (newQuantity: number | null) => {
    if (newQuantity && newQuantity > 0) {
      setQuantity(newQuantity)
      onUpdateQuantity(newQuantity)
    }
  }

  return (
    <div className="flex gap-4 p-4 bg-gray-50 rounded-lg">
      {/* 商品图片 */}
      <div className="flex-shrink-0">
        <div className="w-20 h-20 bg-white rounded-lg overflow-hidden">
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-2xl">
            📦
          </div>
        </div>
      </div>

      {/* 商品信息 */}
      <div className="flex-1 min-w-0">
        <div className="space-y-2">
          <div className="flex items-start justify-between">
            <h3 className="font-medium text-lg truncate pr-2">
              {item.product_name}
            </h3>
            <Button
              type="text"
              danger
              size="small"
              icon={<DeleteOutlined />}
              loading={loading}
              onClick={onRemove}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-blue-600 font-medium">
              {formatPoints(item.points_per_item)} 积分/件
            </span>
            {isOutOfStock && (
              <Tag color="red" icon={<WarningOutlined />}>
                缺货
              </Tag>
            )}
            {isLowStock && !isOutOfStock && (
              <Tag color="orange" icon={<WarningOutlined />}>
                库存不足
              </Tag>
            )}
          </div>

          <div className="text-sm text-gray-500">
            库存: {item.stock_available} 件 | 
            添加时间: {formatDate(item.added_at)}
          </div>
        </div>
      </div>

      {/* 数量和价格 */}
      <div className="flex-shrink-0 text-right space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">数量:</span>
          <InputNumber
            min={1}
            max={maxQuantity}
            value={quantity}
            onChange={handleQuantityChange}
            disabled={loading || isOutOfStock}
            size="small"
            className="w-16"
          />
        </div>

        <div className="text-lg font-bold text-blue-600">
          {formatPoints(item.total_points)} 积分
        </div>

        {isLowStock && (
          <div className="text-xs text-orange-600">
            库存仅剩 {item.stock_available} 件
          </div>
        )}
      </div>
    </div>
  )
}

export default CartItem
