import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Button, Input, Select, Spin, message } from 'antd';
import { ShoppingCartOutlined, SearchOutlined } from '@ant-design/icons';
import { productService } from '@/services/product';
import { cartService } from '@/services/cart';
import { useAuth } from '@/contexts/AuthContext';
import type { Product } from '@/types';

const { Search } = Input;
const { Option } = Select;

const ProductsPage: React.FC = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState<string>('all');

  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      fetchProducts();
      fetchCategories();
    }
  }, [isAuthenticated, authLoading]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.getProducts();
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      message.error('获取产品列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const cats = await productService.getCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const handleAddToCart = async (productId: string, productName: string) => {
    try {
      await cartService.addToCart(productId, 1);
      message.success(`${productName} 已添加到购物车`);
    } catch (error) {
      console.error('Failed to add to cart:', error);
      message.error('添加到购物车失败');
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = category === 'all' || product.category === category;
    return matchesSearch && matchesCategory;
  });

  // 如果认证还在加载中，显示加载状态
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spin size="large" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">产品目录</h1>
      
      <div className="mb-6 flex gap-4">
        <Search
          placeholder="搜索产品..."
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          onSearch={setSearchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: 300 }}
        />
        <Select
          value={category}
          onChange={setCategory}
          size="large"
          style={{ width: 180 }}
        >
          <Option value="all">全部分类</Option>
          {categories.map(cat => (
            <Option key={cat} value={cat}>{cat}</Option>
          ))}
        </Select>
      </div>

      <Row gutter={[16, 16]}>
        {filteredProducts.map((product) => (
          <Col xs={24} sm={12} md={8} lg={6} key={product.id}>
            <Card
              hoverable
              cover={
                <div className="h-48 bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-500">产品图片</span>
                </div>
              }
              actions={[
                <Button
                  type="primary"
                  icon={<ShoppingCartOutlined />}
                  onClick={() => handleAddToCart(product.id, product.name)}
                  disabled={product.stock_quantity === 0}
                >
                  {product.points_required} 积分
                </Button>
              ]}
            >
              <Card.Meta
                title={product.name}
                description={
                  <div>
                    <p className="text-gray-600 mb-2">{product.description}</p>
                    <p className="text-sm text-gray-500">库存: {product.stock_quantity}</p>
                  </div>
                }
              />
            </Card>
          </Col>
        ))}
      </Row>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">没有找到匹配的产品</p>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
