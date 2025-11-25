import { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Spin } from 'antd'
import { 
  UserOutlined, 
  ShoppingOutlined, 
  TrophyOutlined, 
  DollarOutlined 
} from '@ant-design/icons'
import { reportService, type DashboardStats } from '@/services/report'
import { notificationService } from '@/services/notification'
import { formatPoints } from '@/utils'

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadDashboardStats()
  }, [])

  const loadDashboardStats = async () => {
    setLoading(true)
    try {
      const dashboardStats = await reportService.getDashboardStats()
      setStats(dashboardStats)
    } catch (error) {
      notificationService.error(
        error instanceof Error ? error.message : '加载仪表板数据失败'
      )
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Spin size="large" />
      </div>
    )
  }

  if (!stats) {
    return null
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">管理仪表板</h1>
        <p className="text-gray-600">系统运营数据概览</p>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总用户数"
              value={stats.users.total}
              prefix={<UserOutlined />}
              suffix={
                <div className="text-sm text-gray-500">
                  活跃: {stats.users.active}
                </div>
              }
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总产品数"
              value={stats.products.total}
              prefix={<ShoppingOutlined />}
              suffix={
                <div className="text-sm text-gray-500">
                  上架: {stats.products.active}
                </div>
              }
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总兑换数"
              value={stats.redemptions.total}
              prefix={<TrophyOutlined />}
              suffix={
                <div className="text-sm text-gray-500">
                  待处理: {stats.redemptions.pending}
                </div>
              }
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总消费积分"
              value={stats.points.total_spent}
              formatter={(value) => formatPoints(Number(value))}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="用户统计" className="h-64">
            <div className="space-y-4">
              <div className="flex justify-between">
                <span>活跃用户</span>
                <span className="font-medium text-green-600">
                  {stats.users.active} / {stats.users.total}
                </span>
              </div>
              <div className="flex justify-between">
                <span>非活跃用户</span>
                <span className="font-medium text-red-600">
                  {stats.users.inactive}
                </span>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="产品统计" className="h-64">
            <div className="space-y-4">
              <div className="flex justify-between">
                <span>上架产品</span>
                <span className="font-medium text-green-600">
                  {stats.products.active} / {stats.products.total}
                </span>
              </div>
              <div className="flex justify-between">
                <span>下架产品</span>
                <span className="font-medium text-red-600">
                  {stats.products.inactive}
                </span>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card title="兑换统计">
            <Row gutter={16}>
              <Col span={8}>
                <Statistic
                  title="总兑换订单"
                  value={stats.redemptions.total}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="待处理订单"
                  value={stats.redemptions.pending}
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="已完成订单"
                  value={stats.redemptions.completed}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard
