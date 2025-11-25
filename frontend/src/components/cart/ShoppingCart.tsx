import { useState, useEffect } from 'react'
import { Card, Button, Empty, Divider, Space, Modal } from 'antd'
import { ShoppingCartOutlined, ClearOutlined, CheckOutlined } from '@ant-design/icons'
import { cartService } from '@/services/cart'
import { notificationService } from '@/services/notification'
import { formatPoints } from '@/utils'
import CartItem from './CartItem'
import type { CartItem as CartItemType, CartSummary } from '@/types'

interface ShoppingCartProps {
  onCheckout?: (items: CartItemType[], summary: CartSummary) => void
}

export function ShoppingCart({ onCheckout }: ShoppingCartProps) {
  const [items, setItems] = useState<CartItemType[]>([])
  const [summary, setSummary] = useState<CartSummary>({
    total_items: 0,
    total_points: 0,
    item_count: 0,
  })
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    loadCart()
  }, [])

  const loadCart = async () => {
    setLoading(true)
    try {
      const cartData = await cartService.getCart()
      setItems(cartData.items)
      setSummary(cartData.summary)
    } catch (error) {
      notificationService.error(
        error instanceof Error ? error.message : '加载购物车失败'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateQuantity = async (productId: string, quantity: number) => {
    setActionLoading(productId)
    try {
      await cartService.updateCartItem(productId, quantity)
      await loadCart() // 重新加载购物车
      notificationService.success('购物车已更新')
    } catch (error) {
      notificationService.error(
        error instanceof Error ? error.message : '更新失败'
      )
    } finally {
      setActionLoading(null)
    }
  }

  const handleRemoveItem = async (productId: string) => {
    setActionLoading(productId)
    try {
      await cartService.removeFromCart(productId)
      await loadCart() // 重新加载购物车
      notificationService.success('商品已移除')
    } catch (error) {
      notificationService.error(
        error instanceof Error ? error.message : '移除失败'
      )
    } finally {
      setActionLoading(null)
    }
  }

  const handleClearCart = () => {
    Modal.confirm({
      title: '确认清空购物车',
      content: '您确定要清空购物车中的所有商品吗？此操作不可撤销。',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          await cartService.clearCart()
          await loadCart()
          notificationService.success('购物车已清空')
        } catch (error) {
          notificationService.error(
            error instanceof Error ? error.message : '清空失败'
          )
        }
      },
    })
  }

  const handleCheckout = () => {
    if (items.length === 0) {
      notificationService.warning('购物车为空')
      return
    }

    onCheckout?.(items, summary)
  }

  if (loading) {
    return (
      <Card loading={true}>
        <div className="h-64" />
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShoppingCartOutlined />
            购物车
          </h1>
          <p className="text-gray-600">
            {summary.item_count > 0 
              ? `共 ${summary.item_count} 种商品，${summary.total_items} 件`
              : '购物车为空'
            }
          </p>
        </div>

        {items.length > 0 && (
          <Button
            icon={<ClearOutlined />}
            onClick={handleClearCart}
            danger
          >
            清空购物车
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <Card>
          <Empty
            description="购物车为空"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button type="primary" href="/products">
              去购物
            </Button>
          </Empty>
        </Card>
      ) : (
        <>
          <Card>
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={item.product_id}>
                  <CartItem
                    item={item}
                    loading={actionLoading === item.product_id}
                    onUpdateQuantity={(quantity) => 
                      handleUpdateQuantity(item.product_id, quantity)
                    }
                    onRemove={() => handleRemoveItem(item.product_id)}
                  />
                  {index < items.length - 1 && <Divider />}
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-lg">
                <span>商品总数:</span>
                <span className="font-medium">{summary.total_items} 件</span>
              </div>
              <div className="flex justify-between items-center text-xl">
                <span className="font-bold">总计积分:</span>
                <span className="font-bold text-blue-600">
                  {formatPoints(summary.total_points)} 积分
                </span>
              </div>
              <Divider />
              <Space className="w-full" direction="vertical" size="middle">
                <Button
                  type="primary"
                  size="large"
                  icon={<CheckOutlined />}
                  onClick={handleCheckout}
                  className="w-full"
                >
                  立即兑换
                </Button>
              </Space>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}

export default ShoppingCart
