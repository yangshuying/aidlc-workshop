import { useState, useEffect } from 'react'
import { Card, Statistic, Row, Col, Spin } from 'antd'
import { WalletOutlined, TrophyOutlined, ShoppingOutlined } from '@ant-design/icons'
import { formatPoints } from '@/utils'
import type { CreditBalance as CreditBalanceType } from '@/types'

interface CreditBalanceProps {
  userId?: string
  showDetails?: boolean
}

export function CreditBalance({ userId, showDetails = true }: CreditBalanceProps) {
  const [balance, setBalance] = useState<CreditBalanceType | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadBalance()
  }, [userId])

  const loadBalance = async () => {
    setLoading(true)
    try {
      // 调用 API 获取积分余额
      const token = localStorage.getItem('access_token')
      const response = await fetch('/api/users/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.data.credit_balance) {
          setBalance({
            current_balance: data.data.credit_balance.current_balance || 0,
            total_earned: data.data.credit_balance.total_earned || 0,
            total_spent: data.data.credit_balance.total_spent || 0,
          })
        }
      }
    } catch (error) {
      console.error('加载积分余额失败:', error)
      // 设置默认值
      setBalance({
        current_balance: 0,
        total_earned: 0,
        total_spent: 0,
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <Spin size="large" className="w-full flex justify-center py-8" />
      </Card>
    )
  }

  if (!balance) {
    return null
  }

  return (
    <Card title="我的积分" className="w-full">
      <Row gutter={16}>
        <Col span={showDetails ? 8 : 24}>
          <Statistic
            title="可用积分"
            value={balance.current_balance}
            formatter={(value) => formatPoints(Number(value))}
            prefix={<WalletOutlined className="text-blue-600" />}
            valueStyle={{ color: '#1890ff', fontSize: showDetails ? '24px' : '32px' }}
          />
        </Col>
        
        {showDetails && (
          <>
            <Col span={8}>
              <Statistic
                title="累计获得"
                value={balance.total_earned}
                formatter={(value) => formatPoints(Number(value))}
                prefix={<TrophyOutlined className="text-green-600" />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Col>
            
            <Col span={8}>
              <Statistic
                title="累计消费"
                value={balance.total_spent}
                formatter={(value) => formatPoints(Number(value))}
                prefix={<ShoppingOutlined className="text-orange-600" />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Col>
          </>
        )}
      </Row>
    </Card>
  )
}

export default CreditBalance
