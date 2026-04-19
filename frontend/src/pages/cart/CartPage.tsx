import React, { useEffect, useState } from 'react';
import { Card, List, Button, InputNumber, Empty, Divider, message } from 'antd';
import { DeleteOutlined, ShoppingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { cartService } from '@/services/cart';
import { useAuth } from '@/contexts/AuthContext';
import type { CartItem, CartSummary } from '@/types';

const CartPage: React.FC = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartSummary, setCartSummary] = useState<CartSummary | null>(null);
  const [userBalance, setUserBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCartData();
    fetchUserBalance();
  }, []);

  const fetchUserBalance = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch('/api/users/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          // C++ 后端: data.data.user.credit_balance
          // Python 后端: data.data.credit_balance
          const balance =
            data.data.user?.credit_balance ??
            data.data.credit_balance?.current_balance ??
            data.data.credit_balance ??
            0;
          setUserBalance(typeof balance === 'number' ? balance : 0);
        }
      }
    } catch (error) {
      console.error('Failed to fetch user balance:', error);
    }
  };

  useEffect(() => {
    fetchCartData();
  }, []);

  const fetchCartData = async () => {
    try {
      setLoading(true);
      // 只调用一次getCart，然后从结果中提取items和summary
      const cart = await cartService.getCart();
      setCartItems(cart.items);
      setCartSummary(cart.summary);
    } catch (error) {
      console.error('Failed to fetch cart data:', error);
      // 设置空状态
      setCartItems([]);
      setCartSummary({
        total_items: 0,
        total_points: 0,
        item_count: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    try {
      await cartService.updateCartItem(productId, quantity);
      await fetchCartData();
      message.success('购物车已更新');
    } catch (error) {
      message.error('更新失败');
    }
  };

  const removeItem = async (productId: string) => {
    try {
      await cartService.removeCartItem(productId);
      await fetchCartData();
      message.success('商品已移除');
    } catch (error) {
      message.error('移除失败');
    }
  };

  const handleCheckout = async () => {
    try {
      await cartService.checkout();
      message.success('兑换成功！');
      await fetchCartData();
    } catch (error) {
      message.error('兑换失败');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">加载中...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">购物车</h1>
      
      {cartItems.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="购物车为空"
          className="mt-12"
        >
          <Button 
            type="primary" 
            icon={<ShoppingOutlined />}
            onClick={() => navigate('/products')}
          >
            去购物
          </Button>
        </Empty>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card title="购物车商品">
              <List
                dataSource={cartItems}
                renderItem={(item) => (
                  <List.Item
                    actions={[
                      <InputNumber
                        min={1}
                        max={item.stock_available}
                        value={item.quantity}
                        onChange={(value) => updateQuantity(item.product_id, value || 1)}
                      />,
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => removeItem(item.product_id)}
                      />
                    ]}
                  >
                    <List.Item.Meta
                      title={item.product_name}
                      description={
                        <div>
                          <p>单价: {item.points_per_item} 积分</p>
                          <p>小计: {item.total_points} 积分</p>
                          <p className="text-gray-500">库存: {item.stock_available}</p>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>
          </div>
          
          <div>
            <Card title="订单摘要">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>商品种类:</span>
                  <span>{cartSummary?.total_items}</span>
                </div>
                <div className="flex justify-between">
                  <span>商品数量:</span>
                  <span>{cartSummary?.item_count}</span>
                </div>
                <Divider />
                <div className="flex justify-between text-lg font-bold">
                  <span>总计:</span>
                  <span className="text-red-500">{cartSummary?.total_points} 积分</span>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-gray-500 mb-2">
                    当前积分余额: {userBalance.toLocaleString()} 积分
                  </p>
                  <Button
                    type="primary"
                    size="large"
                    block
                    onClick={handleCheckout}
                    disabled={!cartSummary || cartSummary.total_points > userBalance}
                  >
                    {cartSummary && cartSummary.total_points > userBalance ? '积分不足' : '立即兑换'}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
