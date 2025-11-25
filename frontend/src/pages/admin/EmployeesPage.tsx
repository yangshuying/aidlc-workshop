import { useState } from 'react'
import { Card } from 'antd'
import EmployeeList from '@/components/user/EmployeeList'
import EmployeeForm from '@/components/user/EmployeeForm'
import { userService } from '@/services/user'
import { notificationService } from '@/services/notification'
import type { User } from '@/types'

export function EmployeesPage() {
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [formLoading, setFormLoading] = useState(false)

  const handleAdd = () => {
    setSelectedUser(null)
    setShowForm(true)
  }

  const handleEdit = (user: User) => {
    setSelectedUser(user)
    setShowForm(true)
  }

  const handleFormCancel = () => {
    setShowForm(false)
    setSelectedUser(null)
  }

  const handleFormSubmit = async (values: any) => {
    setFormLoading(true)
    try {
      if (selectedUser) {
        // 编辑员工
        await userService.updateUser(selectedUser.id, values)
        notificationService.success('员工信息更新成功')
      } else {
        // 添加员工
        await userService.createUser(values)
        notificationService.success('员工添加成功')
      }
      
      setShowForm(false)
      setSelectedUser(null)
      // 触发列表刷新
      window.location.reload()
    } catch (error) {
      notificationService.error(
        error instanceof Error ? error.message : '操作失败'
      )
    } finally {
      setFormLoading(false)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">员工管理</h1>
        <p className="text-gray-600">管理系统用户和权限</p>
      </div>

      <Card>
        <EmployeeList
          onEdit={handleEdit}
          onAdd={handleAdd}
        />
      </Card>

      <EmployeeForm
        visible={showForm}
        user={selectedUser}
        onSubmit={handleFormSubmit}
        onCancel={handleFormCancel}
        loading={formLoading}
      />
    </div>
  )
}

export default EmployeesPage
