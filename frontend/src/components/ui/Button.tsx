import { Button as AntButton } from 'antd'
import { cn } from '@/utils'

interface ButtonProps {
  children?: React.ReactNode
  className?: string
  variant?: 'default' | 'primary' | 'ghost' | 'link'
  size?: 'small' | 'middle' | 'large'
  onClick?: () => void
  disabled?: boolean
  loading?: boolean
  htmlType?: 'button' | 'submit' | 'reset'
}

export function Button({ 
  className, 
  variant = 'default', 
  size = 'middle',
  ...props 
}: ButtonProps) {
  return (
    <AntButton
      className={cn('', className)}
      type={variant === 'primary' ? 'primary' : 'default'}
      size={size}
      {...props}
    />
  )
}

export default Button
