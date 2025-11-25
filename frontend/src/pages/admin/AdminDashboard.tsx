import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Table, Button, Tag } from 'antd';
import { UserOutlined, ShoppingOutlined, TrophyOutlined, DollarOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { reportService } from '@/services/reportService';
import type { DashboardStats } from '@/types';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const data = await reportService.getDashboardStats();
      setStats(data);
      
      // 获取最近活动数据
      const activities = await reportService.getRecentActivities();
      setRecentActivities(activities);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // 可以显示错误提示给用户
    } finally {
      setLoading(false);
    }
  };

  const activityColumns = [
    {
      title: '用户',
      dataIndex: 'user',
      key: 'user'
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action'
    },
    {
      title: '积分',
      dataIndex: 'points',
      key: 'points',
      render: (points: number) => points > 0 ? `${points} 积分` : '-'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'completed' ? 'green' : 'blue'}>
          {status === 'completed' ? '已完成' : '活跃'}
        </Tag>
      )
    },
    {
      title: '时间',
      dataIndex: 'time',
      key: 'time'
    }
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">管理仪表板</h1>
      
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总用户数"
              value={stats?.users?.total || 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总产品数"
              value={stats?.products?.total || 0}
              prefix={<ShoppingOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总兑换次数"
              value={stats?.redemptions?.total || 0}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总积分消耗"
              value={stats?.points?.total_spent || 0}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#eb2f96' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card 
            title="最近活动"
            extra={<Button type="link">查看全部</Button>}
          >
            <Table
              columns={activityColumns}
              dataSource={recentActivities}
              rowKey="id"
              pagination={false}
              loading={loading}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="快速操作">
            <div className="space-y-3">
              <Button 
                type="primary" 
                block
                onClick={() => navigate('/admin/products')}
              >
                添加新产品
              </Button>
              <Button 
                block
                onClick={() => navigate('/admin/employees')}
              >
                用户管理
              </Button>
              <Button 
                block
                onClick={() => navigate('/admin/employees')}
              >
                积分管理
              </Button>
              <Button 
                block
                onClick={() => navigate('/reports')}
              >
                生成报告
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;
