import { useEffect } from 'react'
import { Modal, Form, Input, Select, Switch } from 'antd'
import { DEPARTMENTS } from '@/constants'
import type { User } from '@/types'

const { Option } = Select

interface EmployeeFormProps {
  visible: boolean
  user?: User | null
  onSubmit: (values: any) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

export function EmployeeForm({ 
  visible, 
  user, 
  onSubmit, 
  onCancel, 
  loading = false 
}: EmployeeFormProps) {
  const [form] = Form.useForm()
  const isEditing = !!user

  useEffect(() => {
    if (visible) {
      if (user) {
        form.setFieldsValue({
          ...user,
          full_name: user.name,
          status: user.status === 'active',
        })
      } else {
        form.resetFields()
      }
    }
  }, [visible, user, form])

  const handleSubmit = async (values: any) => {
    const submitData = {
      ...values,
      full_name: values.full_name,
    }
    
    // 如果是编辑模式，处理 status 字段
    if (isEditing && values.status !== undefined) {
      submitData.status = values.status ? 'active' : 'inactive'
    } else {
      // 创建模式下删除 status 字段
      delete submitData.status
    }

    await onSubmit(submitData)
  }

  return (
    <Modal
      title={isEditing ? '编辑员工' : '添加员工'}
      open={visible}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      width={600}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        preserve={false}
      >
        <Form.Item
          name="full_name"
          label="姓名"
          rules={[{ required: true, message: '请输入姓名' }]}
        >
          <Input placeholder="请输入员工姓名" />
        </Form.Item>

        <Form.Item
          name="email"
          label="邮箱地址"
          rules={[
            { required: true, message: '请输入邮箱地址' },
            { type: 'email', message: '请输入有效的邮箱地址' },
          ]}
        >
          <Input 
            placeholder="请输入邮箱地址" 
            disabled={isEditing} // 编辑时不允许修改邮箱
          />
        </Form.Item>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item
            name="department"
            label="部门"
            rules={[{ required: true, message: '请选择部门' }]}
          >
            <Select placeholder="请选择部门">
              {DEPARTMENTS.map(dept => (
                <Option key={dept} value={dept}>
                  {dept}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select placeholder="请选择角色">
              <Option value="employee">员工</Option>
              <Option value="admin">管理员</Option>
            </Select>
          </Form.Item>
        </div>

        <Form.Item name="location" label="工作地点">
          <Input placeholder="请输入工作地点（可选）" />
        </Form.Item>

        {isEditing && (
          <Form.Item
            name="status"
            label="账户状态"
            valuePropName="checked"
          >
            <Switch
              checkedChildren="活跃"
              unCheckedChildren="非活跃"
            />
          </Form.Item>
        )}
      </Form>
    </Modal>
  )
}

export default EmployeeForm
