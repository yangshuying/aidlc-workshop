import { useState, useEffect } from 'react'
import { Table, Button, Tag, Space, Input, Select, Modal } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons'
import { userService } from '@/services/user'
import { notificationService } from '@/services/notification'
import { formatDate } from '@/utils'
import { DEPARTMENTS } from '@/constants'
import type { User } from '@/types'
import type { ColumnsType } from 'antd/es/table'

const { Search } = Input
const { Option } = Select

interface EmployeeListProps {
  onEdit?: (user: User) => void
  onAdd?: () => void
}

export function EmployeeList({ onEdit, onAdd }: EmployeeListProps) {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  })
  const [filters, setFilters] = useState({
    department: undefined as string | undefined,
    role: undefined as string | undefined,
    status: 'active' as string,
  })

  useEffect(() => {
    loadUsers()
  }, [pagination.current, pagination.pageSize, filters])

  const loadUsers = async () => {
    setLoading(true)
    try {
      const response = await userService.getUsers({
        ...filters,
        page: pagination.current,
        limit: pagination.pageSize,
      })
      
      setUsers(response.employees)
      setPagination(prev => ({
        ...prev,
        total: response.pagination.total,
      }))
    } catch (error) {
      notificationService.error(
        error instanceof Error ? error.message : '加载员工列表失败'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = (user: User) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除员工 ${user.name} 吗？此操作不可撤销。`,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          await userService.deleteUser(user.id)
          notificationService.success('员工删除成功')
          loadUsers()
        } catch (error) {
          notificationService.error(
            error instanceof Error ? error.message : '删除失败'
          )
        }
      },
    })
  }

  const columns: ColumnsType<User> = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: User) => (
        <div>
          <div className="font-medium">{name}</div>
          <div className="text-sm text-gray-500">{record.email}</div>
        </div>
      ),
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      filters: DEPARTMENTS.map(dept => ({ text: dept, value: dept })),
      filteredValue: filters.department ? [filters.department] : null,
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <Tag color={role === 'admin' ? 'red' : 'blue'}>
          {role === 'admin' ? '管理员' : '员工'}
        </Tag>
      ),
      filters: [
        { text: '管理员', value: 'admin' },
        { text: '员工', value: 'employee' },
      ],
      filteredValue: filters.role ? [filters.role] : null,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '活跃' : '非活跃'}
        </Tag>
      ),
      filters: [
        { text: '活跃', value: 'active' },
        { text: '非活跃', value: 'inactive' },
      ],
      filteredValue: filters.status ? [filters.status] : null,
    },
    {
      title: '工作地点',
      dataIndex: 'location',
      key: 'location',
      render: (location: string) => location || '-',
    },
    {
      title: '操作',
      key: 'actions',
      render: (_, record: User) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => onEdit?.(record)}
          >
            编辑
          </Button>
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ]

  const handleTableChange = (paginationConfig: any, filtersConfig: any) => {
    setPagination(prev => ({
      ...prev,
      current: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
    }))

    setFilters({
      department: filtersConfig.department?.[0],
      role: filtersConfig.role?.[0],
      status: filtersConfig.status?.[0] || 'active',
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex gap-4">
          <Search
            placeholder="搜索员工姓名或邮箱"
            allowClear
            style={{ width: 300 }}
            onSearch={(value) => {
              // TODO: 实现搜索功能
              console.log('搜索:', value)
            }}
          />
        </div>
        
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={onAdd}
        >
          添加员工
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={users}
        rowKey="id"
        loading={loading}
        pagination={{
          ...pagination,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
        }}
        onChange={handleTableChange}
      />
    </div>
  )
}

export default EmployeeList
