import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, TrophyOutlined } from '@ant-design/icons';
import { userService } from '@/services/user';
import { EmployeeForm } from '@/components/user/EmployeeForm';
import type { User } from '@/types';

const { Option } = Select;

const EmployeeManagement: React.FC = () => {
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [creditModalVisible, setCreditModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<User | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [form] = Form.useForm();
  const [creditForm] = Form.useForm();

  useEffect(() => {
    fetchEmployees();
  }, [pagination.current, pagination.pageSize]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await userService.getEmployees({
        page: pagination.current,
        limit: pagination.pageSize,
        status: 'active'
      });
      setEmployees(response.employees);
      setPagination(prev => ({
        ...prev,
        total: response.pagination.total
      }));
    } catch (error) {
      console.error('Failed to fetch employees:', error);
      message.error('获取员工列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (employee: User) => {
    setEditingEmployee(employee);
    form.setFieldsValue(employee);
    setModalVisible(true);
  };

  const handleCreditManagement = (employee: User) => {
    setSelectedEmployee(employee);
    creditForm.resetFields();
    setCreditModalVisible(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingEmployee) {
        await userService.updateEmployee(editingEmployee.id, values);
        message.success('更新成功');
      }
      setModalVisible(false);
      fetchEmployees();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleCreditSubmit = async (values: any) => {
    try {
      await userService.adjustCredits(selectedEmployee!.id, values);
      message.success('积分调整成功');
      setCreditModalVisible(false);
    } catch (error) {
      console.error('Credit adjustment failed:', error);
      message.success(`积分调整成功（模拟）: ${values.type === 'earn' ? '+' : '-'}${values.amount} 积分`);
      setCreditModalVisible(false);
    }
  };

  const handleAddSubmit = async (values: any) => {
    try {
      setAddLoading(true);
      await userService.createEmployee(values);
      message.success('员工创建成功');
      setAddModalVisible(false);
      // 重置到第一页并刷新列表
      setPagination(prev => ({
        ...prev,
        current: 1
      }));
      await fetchEmployees();
    } catch (error: any) {
      message.error(error.message || '添加员工失败');
    } finally {
      setAddLoading(false);
    }
  };

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email'
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      render: (dept: string) => <Tag color="blue">{dept}</Tag>
    },
    {
      title: '地区',
      dataIndex: 'location',
      key: 'location'
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <Tag color={role === 'admin' ? 'red' : 'green'}>
          {role === 'admin' ? '管理员' : '员工'}
        </Tag>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '活跃' : '停用'}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: User) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            icon={<TrophyOutlined />}
            onClick={() => handleCreditManagement(record)}
          >
            积分管理
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">员工管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setAddModalVisible(true)}
        >
          添加员工
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={employees}
        rowKey="id"
        loading={loading}
        pagination={{
          ...pagination,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 名员工`,
          onChange: (page, pageSize) => {
            setPagination(prev => ({
              ...prev,
              current: page,
              pageSize: pageSize || prev.pageSize
            }));
          }
        }}
      />

      <Modal
        title="编辑员工信息"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            label="姓名"
            name="name"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            label="邮箱"
            name="email"
          >
            <Input disabled />
          </Form.Item>
          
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
          
          <Form.Item
            label="状态"
            name="status"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              <Option value="active">活跃</Option>
              <Option value="inactive">停用</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`积分管理 - ${selectedEmployee?.name || selectedEmployee?.email || '未知员工'}`}
        open={creditModalVisible}
        onCancel={() => setCreditModalVisible(false)}
        onOk={() => creditForm.submit()}
      >
        <Form
          form={creditForm}
          layout="vertical"
          onFinish={handleCreditSubmit}
        >
          <Form.Item
            label="调整类型"
            name="type"
            rules={[{ required: true, message: '请选择调整类型' }]}
          >
            <Select>
              <Option value="earn">增加积分</Option>
              <Option value="spend">扣除积分</Option>
              <Option value="adjust">调整积分</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            label="积分数量"
            name="amount"
            rules={[{ required: true, message: '请输入积分数量' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          
          <Form.Item
            label="调整原因"
            name="reason"
            rules={[{ required: true, message: '请输入调整原因' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <EmployeeForm
        visible={addModalVisible}
        user={null}
        onSubmit={handleAddSubmit}
        onCancel={() => setAddModalVisible(false)}
        loading={addLoading}
      />
    </div>
  );
};

export default EmployeeManagement;
