import { Modal } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'

interface LogoutConfirmProps {
  onConfirm: () => void
  onCancel?: () => void
}

export function LogoutConfirm({ onConfirm, onCancel }: LogoutConfirmProps) {
  const showConfirm = () => {
    Modal.confirm({
      title: '确认登出',
      icon: <ExclamationCircleOutlined />,
      content: '您确定要退出登录吗？',
      okText: '确认',
      cancelText: '取消',
      onOk: onConfirm,
      onCancel: onCancel,
    })
  }

  return { showConfirm }
}

export const useLogoutConfirm = (onLogout: () => void) => {
  const showLogoutConfirm = () => {
    Modal.confirm({
      title: '确认登出',
      icon: <ExclamationCircleOutlined />,
      content: '您确定要退出登录吗？',
      okText: '确认',
      cancelText: '取消',
      onOk: onLogout,
    })
  }

  return showLogoutConfirm
}

export default LogoutConfirm
