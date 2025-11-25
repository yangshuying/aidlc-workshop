import { message, notification } from 'antd'

export type NotificationType = 'success' | 'error' | 'info' | 'warning'

export class NotificationService {
  // 简单消息提示
  showMessage(type: NotificationType, content: string) {
    message[type](content)
  }

  // 详细通知
  showNotification(
    type: NotificationType,
    title: string,
    description?: string,
    duration: number = 4.5
  ) {
    notification[type]({
      message: title,
      description,
      duration,
      placement: 'topRight',
    })
  }

  // 成功消息
  success(content: string) {
    this.showMessage('success', content)
  }

  // 错误消息
  error(content: string) {
    this.showMessage('error', content)
  }

  // 信息消息
  info(content: string) {
    this.showMessage('info', content)
  }

  // 警告消息
  warning(content: string) {
    this.showMessage('warning', content)
  }

  // 成功通知
  successNotification(title: string, description?: string) {
    this.showNotification('success', title, description)
  }

  // 错误通知
  errorNotification(title: string, description?: string) {
    this.showNotification('error', title, description)
  }
}

export const notificationService = new NotificationService()
