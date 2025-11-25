import React from 'react'
import { Card as AntCard, CardProps as AntCardProps } from 'antd'
import { cn } from '@/utils'

interface CardProps extends AntCardProps {
  children: React.ReactNode
}

export function Card({ className, children, ...props }: CardProps) {
  return (
    <AntCard
      className={cn('shadow-sm', className)}
      {...props}
    >
      {children}
    </AntCard>
  )
}

export default Card
