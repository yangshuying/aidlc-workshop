import { useState, useEffect } from 'react'
import { Card, Form, Input, Select, Button, Avatar, Descriptions, Space, Divider } from 'antd'
import { UserOutlined, EditOutlined, SaveOutlined, CloseOutlined } from '@ant-design/icons'
import { useAuth } from '@/contexts/AuthContext'
import { userService } from '@/services/user'
import { notificationService } from '@/services/notification'
import { DEPARTMENTS } from '@/constants'
import { formatDate } from '@/utils'
import CreditBalance from '@/components/credit/CreditBalance'
import type { User } from '@/types'

const { Option } = Select

export function UserProfile() {
  const { user: currentUser } = useAuth()
  const [user, setUser] = useState<User | null>(null)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    if (currentUser) {
      setUser(currentUser)
      form.setFieldsValue(currentUser)
    }
  }, [currentUser, form])

  const handleEdit = () => {
    setEditing(true)
    form.setFieldsValue(user)
  }

  const handleCancel = () => {
    setEditing(false)
    form.setFieldsValue(user)
  }

  const handleSave = async (values: Partial<User>) => {
    if (!user) return

    setLoading(true)
    try {
      const updatedUser = await userService.updateUser(user.id, values)
      setUser(updatedUser)
      setEditing(false)
      notificationService.success('个人信息更新成功')
    } catch (error) {
      notificationService.error(
        error instanceof Error ? error.message : '更新失败'
      )
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return <Card loading={true} />
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">个人资料</h1>
        <p className="text-gray-600">查看和编辑您的个人信息</p>
      </div>

      {/* 积分余额 */}
      <CreditBalance userId={user.id} />

      {/* 基本信息 */}
      <Card
        title="基本信息"
        extra={
          !editing ? (
            <Button icon={<EditOutlined />} onClick={handleEdit}>
              编辑
            </Button>
          ) : (
            <Space>
              <Button icon={<CloseOutlined />} onClick={handleCancel}>
                取消
              </Button>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                loading={loading}
                onClick={() => form.submit()}
              >
                保存
              </Button>
            </Space>
          )
        }
      >
        <div className="flex gap-6">
          <div className="flex-shrink-0">
            <Avatar size={80} icon={<UserOutlined />} />
          </div>

          <div className="flex-1">
            {editing ? (
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSave}
                className="max-w-md"
              >
                <Form.Item
                  name="name"
                  label="姓名"
                  rules={[{ required: true, message: '请输入姓名' }]}
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  name="department"
                  label="部门"
                  rules={[{ required: true, message: '请选择部门' }]}
                >
                  <Select>
                    {DEPARTMENTS.map(dept => (
                      <Option key={dept} value={dept}>
                        {dept}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item name="location" label="工作地点">
                  <Input />
                </Form.Item>
              </Form>
            ) : (
              <Descriptions column={1} size="middle">
                <Descriptions.Item label="姓名">
                  {user.name}
                </Descriptions.Item>
                <Descriptions.Item label="邮箱">
                  {user.email}
                </Descriptions.Item>
                <Descriptions.Item label="部门">
                  {user.department}
                </Descriptions.Item>
                <Descriptions.Item label="角色">
                  {user.role === 'admin' ? '管理员' : '员工'}
                </Descriptions.Item>
                <Descriptions.Item label="工作地点">
                  {user.location || '未设置'}
                </Descriptions.Item>
                <Descriptions.Item label="状态">
                  {user.status === 'active' ? '活跃' : '非活跃'}
                </Descriptions.Item>
              </Descriptions>
            )}
          </div>
        </div>
      </Card>

      {/* 账户信息 */}
      <Card title="账户信息">
        <Descriptions column={2} size="middle">
          <Descriptions.Item label="用户ID">
            {user.id}
          </Descriptions.Item>
          <Descriptions.Item label="注册时间">
            {formatDate(new Date().toISOString())}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  )
}

export default UserProfile
