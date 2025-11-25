"""
分析服务
提供数据分析和统计功能
"""

from typing import Dict, List
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import datetime, timedelta
from ..models.user import User, CreditTransaction
from ..models.product import Product
from ..models.shopping import Redemption, RedemptionItem

class AnalyticsService:
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_dashboard_stats(self) -> Dict:
        """获取仪表板统计数据"""
        # 用户统计
        total_users = self.db.query(User).filter(User.deleted_at.is_(None)).count()
        active_users = self.db.query(User).filter(
            and_(User.status == 'active', User.deleted_at.is_(None))
        ).count()
        
        # 产品统计
        total_products = self.db.query(Product).filter(Product.deleted_at.is_(None)).count()
        active_products = self.db.query(Product).filter(
            and_(Product.status == 'active', Product.deleted_at.is_(None))
        ).count()
        
        # 兑换统计
        total_redemptions = self.db.query(Redemption).count()
        pending_redemptions = self.db.query(Redemption).filter(
            Redemption.status == 'pending'
        ).count()
        
        # 积分统计
        total_points_spent = self.db.query(func.sum(Redemption.total_points)).filter(
            Redemption.status.in_(['confirmed', 'pending'])
        ).scalar() or 0
        
        return {
            "users": {
                "total": total_users,
                "active": active_users,
                "inactive": total_users - active_users
            },
            "products": {
                "total": total_products,
                "active": active_products,
                "inactive": total_products - active_products
            },
            "redemptions": {
                "total": total_redemptions,
                "pending": pending_redemptions,
                "completed": total_redemptions - pending_redemptions
            },
            "points": {
                "total_spent": total_points_spent
            }
        }
    
    def get_redemption_trends(self, days: int = 30) -> Dict:
        """获取兑换趋势数据"""
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)
        
        # 按日期统计兑换
        daily_redemptions = self.db.query(
            func.date(Redemption.created_at).label('date'),
            func.count(Redemption.id).label('count'),
            func.sum(Redemption.total_points).label('points')
        ).filter(
            Redemption.created_at >= start_date
        ).group_by(
            func.date(Redemption.created_at)
        ).all()
        
        return {
            "period": f"{days} days",
            "daily_data": [
                {
                    "date": str(item.date),
                    "redemption_count": item.count,
                    "points_spent": item.points or 0
                }
                for item in daily_redemptions
            ]
        }
    
    def get_popular_products(self, limit: int = 10) -> List[Dict]:
        """获取热门产品"""
        popular_products = self.db.query(
            RedemptionItem.product_id,
            RedemptionItem.product_name,
            func.sum(RedemptionItem.quantity).label('total_quantity'),
            func.count(RedemptionItem.id).label('redemption_count')
        ).join(
            Redemption, RedemptionItem.redemption_id == Redemption.id
        ).filter(
            Redemption.status.in_(['confirmed', 'pending'])
        ).group_by(
            RedemptionItem.product_id, RedemptionItem.product_name
        ).order_by(
            func.sum(RedemptionItem.quantity).desc()
        ).limit(limit).all()
        
        return [
            {
                "product_id": item.product_id,
                "product_name": item.product_name,
                "total_quantity": item.total_quantity,
                "redemption_count": item.redemption_count
            }
            for item in popular_products
        ]
    
    def get_department_stats(self) -> List[Dict]:
        """获取部门统计"""
        dept_stats = self.db.query(
            User.department,
            func.count(User.id).label('user_count'),
            func.sum(CreditTransaction.amount).label('total_credits')
        ).outerjoin(
            CreditTransaction, User.id == CreditTransaction.user_id
        ).filter(
            User.deleted_at.is_(None)
        ).group_by(
            User.department
        ).all()
        
        return [
            {
                "department": item.department,
                "user_count": item.user_count,
                "total_credits_used": abs(item.total_credits or 0)
            }
            for item in dept_stats
        ]
    
    def get_user_activity_report(self, user_id: str) -> Dict:
        """获取用户活动报告"""
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            return {}
        
        # 兑换统计
        redemption_stats = self.db.query(
            func.count(Redemption.id).label('total_redemptions'),
            func.sum(Redemption.total_points).label('total_points_spent'),
            func.sum(Redemption.total_items).label('total_items')
        ).filter(
            Redemption.user_id == user_id
        ).first()
        
        # 最近兑换
        recent_redemptions = self.db.query(Redemption).filter(
            Redemption.user_id == user_id
        ).order_by(
            Redemption.created_at.desc()
        ).limit(5).all()
        
        return {
            "user": {
                "id": user.id,
                "name": user.full_name,
                "department": user.department,
                "role": user.role
            },
            "statistics": {
                "total_redemptions": redemption_stats.total_redemptions or 0,
                "total_points_spent": redemption_stats.total_points_spent or 0,
                "total_items_redeemed": redemption_stats.total_items or 0
            },
            "recent_redemptions": [
                {
                    "id": r.id,
                    "total_points": r.total_points,
                    "total_items": r.total_items,
                    "status": r.status,
                    "created_at": r.created_at.isoformat()
                }
                for r in recent_redemptions
            ]
        }
