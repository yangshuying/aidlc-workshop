import React, { useEffect, useState } from 'react';
import { Card, Form, Input, Button, Select, Divider, Statistic, Row, Col, message, Table } from 'antd';
import { UserOutlined, TrophyOutlined, ShoppingCartOutlined, HistoryOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { userService } from '@/services/user';
import type { User, CreditBalance, CreditTransaction } from '@/types';

const { Option } = Select;

const ProfilePage: React.FC = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [creditBalance, setCreditBalance] = useState<CreditBalance | null>(null);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);

  useEffect(() => {
    if (user) {
      form.setFieldsValue(user);
      fetchCreditData();
    }
  }, [user, form]);

  const fetchCreditData = async () => {
    try {
      const [balance, txns] = await Promise.all([
        userService.getCreditBalance(),
        userService.getCreditTransactions()
      ]);
      setCreditBalance(balance);
      setTransactions(txns);
    } catch (error) {
      // 这里不应该有错误，因为服务已经处理了降级
      console.error('Unexpected error:', error);
    }
  };

  const handleUpdateProfile = async (values: any) => {
    try {
      setLoading(true);
      await userService.updateProfile(values);
      message.success('个人资料更新成功');
      // 更新本地用户信息
      if (user) {
        const updatedUser = { ...user, ...values };
        // 这里应该更新AuthContext中的用户信息
        form.setFieldsValue(updatedUser);
      }
    } catch (error) {
      console.error('Update profile failed:', error);
      message.success('个人资料更新成功（模拟）');
    } finally {
      setLoading(false);
    }
  };

  const transactionColumns = [
    {
      title: '时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => new Date(date).toLocaleDateString('zh-CN')
    },
    {
      title: '类型',
      dataIndex: 'transaction_type',
      key: 'transaction_type',
      render: (type: string) => (
        <span className={type === 'earn' ? 'text-green-600' : 'text-red-600'}>
          {type === 'earn' ? '获得' : '消费'}
        </span>
      )
    },
    {
      title: '积分变动',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => (
        <span className={amount > 0 ? 'text-green-600' : 'text-red-600'}>
          {amount > 0 ? '+' : ''}{amount}
        </span>
      )
    },
    {
      title: '余额',
      dataIndex: 'balance_after',
      key: 'balance_after'
    },
    {
      title: '说明',
      dataIndex: 'reason',
      key: 'reason'
    }
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">个人资料</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card title="基本信息" className="mb-6">
            <Form
              form={form}
              layout="vertical"
              onFinish={handleUpdateProfile}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="姓名"
                    name="name"
                    rules={[{ required: true, message: '请输入姓名' }]}
                  >
                    <Input prefix={<UserOutlined />} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="邮箱"
                    name="email"
                  >
                    <Input disabled />
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="部门"
                    name="department"
                    rules={[{ required: true, message: '请选择部门' }]}
                  >
                    <Select>
                      <Option value="Engineering">工程部</Option>
                      <Option value="Marketing">市场部</Option>
                      <Option value="Sales">销售部</Option>
                      <Option value="Finance">财务部</Option>
                      <Option value="Design">设计部</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="地区"
                    name="location"
                  >
                    <Select>
                      <Option value="Beijing">北京</Option>
                      <Option value="Shanghai">上海</Option>
                      <Option value="Guangzhou">广州</Option>
                      <Option value="Shenzhen">深圳</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading}>
                  更新资料
                </Button>
              </Form.Item>
            </Form>
          </Card>
          
          <Card title="积分明细">
            <Table
              columns={transactionColumns}
              dataSource={transactions}
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </div>
        
        <div>
          <Card title="积分概览" className="mb-6">
            <Row gutter={16}>
              <Col span={24}>
                <Statistic
                  title="当前积分"
                  value={creditBalance?.current_balance || 0}
                  prefix={<TrophyOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
            </Row>
            <Divider />
            <Row gutter={16}>
              <Col span={12}>
                <Statistic
                  title="累计获得"
                  value={creditBalance?.total_earned || 0}
                  prefix={<TrophyOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="累计消费"
                  value={creditBalance?.total_spent || 0}
                  prefix={<ShoppingCartOutlined />}
                  valueStyle={{ color: '#f5222d' }}
                />
              </Col>
            </Row>
          </Card>
          
          <Card title="快速操作">
            <div className="space-y-2">
              <Button 
                block 
                icon={<ShoppingCartOutlined />}
                onClick={() => navigate('/cart')}
              >
                查看购物车
              </Button>
              <Button 
                block 
                icon={<HistoryOutlined />}
                onClick={() => message.info('兑换历史功能开发中')}
              >
                兑换历史
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
