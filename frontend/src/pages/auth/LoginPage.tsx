import { useState } from 'react'
import { Form, Input, Button, Card, Typography, Alert } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { ROUTES } from '@/constants'
import { notificationService } from '@/services/notification'

const { Title, Text } = Typography

interface LoginForm {
  email: string
  password: string
}

export function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = (location.state as any)?.from?.pathname || ROUTES.DASHBOARD

  const handleSubmit = async (values: LoginForm) => {
    setLoading(true)
    setError(null)

    try {
      await login(values)
      notificationService.success('登录成功')
      navigate(from, { replace: true })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '登录失败'
      setError(errorMessage)
      notificationService.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Title level={2} className="text-blue-600">
            AWSomeShop
          </Title>
          <Text type="secondary">员工积分兑换系统</Text>
        </div>

        <Card className="shadow-lg">
          <Form
            name="login"
            onFinish={handleSubmit}
            autoComplete="off"
            size="large"
          >
            {error && (
              <Alert
                message={error}
                type="error"
                showIcon
                className="mb-4"
              />
            )}

            <Form.Item
              name="email"
              rules={[
                { required: true, message: '请输入邮箱地址' },
                { type: 'email', message: '请输入有效的邮箱地址' },
              ]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="邮箱地址"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="密码"
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                className="w-full"
              >
                登录
              </Button>
            </Form.Item>
          </Form>

          <div className="mt-4 text-center">
            <Text type="secondary" className="text-sm">
              测试账号：
            </Text>
            <div className="mt-2 space-y-1">
              <div className="text-xs text-gray-600">
                管理员: admin@awsomeshop.com / password123
              </div>
              <div className="text-xs text-gray-600">
                员工: employee@awsomeshop.com / password123
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default LoginPage
