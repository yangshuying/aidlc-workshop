import React, { useState, useEffect } from 'react'
import { Layout, Menu, Avatar, Dropdown, Badge, Drawer } from 'antd'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  ShoppingOutlined,
  ShoppingCartOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  BarChartOutlined,
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { ROUTES, USER_ROLES } from '@/constants'
import { notificationService } from '@/services/notification'
import { useBreakpoint } from '@/utils/responsive'

const { Header, Sider, Content } = Layout

interface AppLayoutProps {
  children: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { isMobile } = useBreakpoint()

  useEffect(() => {
    if (isMobile) {
      setCollapsed(true)
    }
  }, [isMobile])

  const handleLogout = async () => {
    try {
      await logout()
      notificationService.success('已成功登出')
      navigate(ROUTES.LOGIN)
    } catch (error) {
      notificationService.error('登出失败')
    }
  }

  const menuItems = [
    {
      key: ROUTES.DASHBOARD,
      icon: <DashboardOutlined />,
      label: '仪表板',
    },
    {
      key: ROUTES.PRODUCTS,
      icon: <ShoppingOutlined />,
      label: '产品目录',
    },
    {
      key: ROUTES.CART,
      icon: <ShoppingCartOutlined />,
      label: '购物车',
    },
    {
      key: ROUTES.PROFILE,
      icon: <UserOutlined />,
      label: '个人资料',
    },
    ...(user?.role === USER_ROLES.ADMIN
      ? [
          {
            key: '/dashboard',
            icon: <BarChartOutlined />,
            label: '数据仪表板',
          },
          {
            key: '/reports',
            icon: <BarChartOutlined />,
            label: '报告分析',
          },
          {
            key: 'admin',
            icon: <SettingOutlined />,
            label: '管理功能',
            children: [
              {
                key: ROUTES.ADMIN.DASHBOARD,
                label: '管理仪表板',
              },
              {
                key: ROUTES.ADMIN.PRODUCTS,
                label: '产品管理',
              },
              {
                key: ROUTES.ADMIN.EMPLOYEES,
                label: '员工管理',
              },
              {
                key: ROUTES.ADMIN.REPORTS,
                label: '报告分析',
              },
            ],
          },
        ]
      : []),
  ]

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
      onClick: () => navigate(ROUTES.PROFILE),
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ]

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key)
    if (isMobile) {
      setMobileMenuVisible(false)
    }
  }

  const siderContent = (
    <>
      <div className="h-16 flex items-center justify-center bg-blue-600 text-white font-bold text-lg">
        {collapsed && !isMobile ? 'AWS' : 'AWSomeShop'}
      </div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={handleMenuClick}
      />
    </>
  )

  return (
    <Layout className="min-h-screen">
      {isMobile ? (
        <Drawer
          title="AWSomeShop"
          placement="left"
          onClose={() => setMobileMenuVisible(false)}
          open={mobileMenuVisible}
          bodyStyle={{ padding: 0 }}
          width={250}
        >
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
          />
        </Drawer>
      ) : (
        <Sider trigger={null} collapsible collapsed={collapsed}>
          {siderContent}
        </Sider>
      )}
      
      <Layout>
        <Header className="bg-white px-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center">
            {React.createElement(
              isMobile ? MenuUnfoldOutlined : (collapsed ? MenuUnfoldOutlined : MenuFoldOutlined),
              {
                className: 'text-lg cursor-pointer hover:text-blue-600',
                onClick: () => isMobile ? setMobileMenuVisible(true) : setCollapsed(!collapsed),
              }
            )}
          </div>
          <div className="flex items-center space-x-4">
            <Badge count={0} showZero={false}>
              <ShoppingCartOutlined className="text-lg cursor-pointer hover:text-blue-600" />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded">
                <Avatar size="small" icon={<UserOutlined />} />
                {!isMobile && <span className="text-sm">{user?.name}</span>}
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content className={`${isMobile ? 'm-2 p-4' : 'm-6 p-6'} bg-white rounded-lg shadow-sm`}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}

export default AppLayout
