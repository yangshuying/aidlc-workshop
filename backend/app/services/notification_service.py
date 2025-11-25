"""
通知服务
处理系统通知和消息
"""

from typing import Dict, List, Optional
from datetime import datetime
import json

class NotificationService:
    
    def __init__(self):
        self.notifications: List[Dict] = []
    
    def create_notification(
        self, 
        user_id: str, 
        title: str, 
        message: str, 
        notification_type: str = "info"
    ) -> Dict:
        """创建通知"""
        notification = {
            "id": f"notif_{len(self.notifications) + 1}",
            "user_id": user_id,
            "title": title,
            "message": message,
            "type": notification_type,  # info, success, warning, error
            "read": False,
            "created_at": datetime.utcnow().isoformat()
        }
        
        self.notifications.append(notification)
        return notification
    
    def get_user_notifications(self, user_id: str, unread_only: bool = False) -> List[Dict]:
        """获取用户通知"""
        user_notifications = [n for n in self.notifications if n["user_id"] == user_id]
        
        if unread_only:
            user_notifications = [n for n in user_notifications if not n["read"]]
        
        return sorted(user_notifications, key=lambda x: x["created_at"], reverse=True)
    
    def mark_as_read(self, notification_id: str) -> bool:
        """标记通知为已读"""
        for notification in self.notifications:
            if notification["id"] == notification_id:
                notification["read"] = True
                return True
        return False
    
    def send_credit_earned_notification(self, user_id: str, amount: int, reason: str):
        """发送积分获得通知"""
        return self.create_notification(
            user_id=user_id,
            title="积分获得",
            message=f"您获得了 {amount} 积分。原因: {reason}",
            notification_type="success"
        )
    
    def send_credit_spent_notification(self, user_id: str, amount: int, product_name: str):
        """发送积分消费通知"""
        return self.create_notification(
            user_id=user_id,
            title="积分消费",
            message=f"您消费了 {amount} 积分兑换 {product_name}",
            notification_type="info"
        )
    
    def send_redemption_confirmed_notification(self, user_id: str, redemption_id: str):
        """发送兑换确认通知"""
        return self.create_notification(
            user_id=user_id,
            title="兑换确认",
            message=f"您的兑换订单 {redemption_id} 已确认",
            notification_type="success"
        )
    
    def send_low_stock_notification(self, admin_user_ids: List[str], product_name: str, stock: int):
        """发送库存不足通知给管理员"""
        notifications = []
        for admin_id in admin_user_ids:
            notification = self.create_notification(
                user_id=admin_id,
                title="库存警告",
                message=f"产品 {product_name} 库存不足，当前库存: {stock}",
                notification_type="warning"
            )
            notifications.append(notification)
        return notifications

# 全局通知服务实例
notification_service = NotificationService()
