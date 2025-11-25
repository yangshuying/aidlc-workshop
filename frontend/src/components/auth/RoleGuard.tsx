import { Navigate } from 'react-router-dom'
import { Result, Button } from 'antd'
import { useAuth } from '@/contexts/AuthContext'
import { ROUTES, USER_ROLES } from '@/constants'

interface RoleGuardProps {
  children: React.ReactNode
  allowedRoles: string[]
  fallbackPath?: string
}

export function RoleGuard({ 
  children, 
  allowedRoles, 
  fallbackPath = ROUTES.DASHBOARD 
}: RoleGuardProps) {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <Result
        status="403"
        title="403"
        subTitle="抱歉，您没有权限访问此页面。"
        extra={
          <Button type="primary" onClick={() => window.history.back()}>
            返回
          </Button>
        }
      />
    )
  }

  return <>{children}</>
}

// 管理员专用路由保护
export function AdminGuard({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={[USER_ROLES.ADMIN]}>
      {children}
    </RoleGuard>
  )
}

// 员工和管理员都可访问的路由保护
export function EmployeeGuard({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={[USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE]}>
      {children}
    </RoleGuard>
  )
}

export default RoleGuard
