"""
积分服务
处理积分相关业务逻辑
"""

from typing import List, Optional, Dict
from sqlalchemy.orm import Session
from ..models.user import CreditBalance, CreditTransaction
from .error_handler import ErrorHandler
from .notification_service import notification_service

class CreditService:
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_user_balance(self, user_id: str) -> Optional[CreditBalance]:
        """获取用户积分余额"""
        return self.db.query(CreditBalance).filter(CreditBalance.user_id == user_id).first()
    
    def add_credits(self, user_id: str, amount: int, reason: str, admin_id: str = None) -> CreditTransaction:
        """添加积分"""
        if amount <= 0:
            raise ErrorHandler.validation_error({"amount": ["积分数量必须大于0"]})
        
        # 获取或创建积分余额
        balance = self.get_user_balance(user_id)
        if not balance:
            balance = CreditBalance(
                user_id=user_id,
                current_balance=0,
                total_earned=0,
                total_spent=0
            )
            self.db.add(balance)
            self.db.flush()
        
        # 更新余额
        balance.current_balance += amount
        balance.total_earned += amount
        
        # 创建交易记录
        transaction = CreditTransaction(
            user_id=user_id,
            transaction_type="earn",
            amount=amount,
            balance_after=balance.current_balance,
            reason=reason,
            reference_id=admin_id,
            reference_type="admin_add"
        )
        self.db.add(transaction)
        self.db.commit()
        
        # 发送通知
        notification_service.send_credit_earned_notification(user_id, amount, reason)
        
        return transaction
    
    def deduct_credits(self, user_id: str, amount: int, reason: str, reference_id: str = None) -> CreditTransaction:
        """扣除积分"""
        if amount <= 0:
            raise ErrorHandler.validation_error({"amount": ["积分数量必须大于0"]})
        
        balance = self.get_user_balance(user_id)
        if not balance or balance.current_balance < amount:
            raise ErrorHandler.insufficient_credits_error()
        
        # 更新余额
        balance.current_balance -= amount
        balance.total_spent += amount
        
        # 创建交易记录
        transaction = CreditTransaction(
            user_id=user_id,
            transaction_type="spend",
            amount=-amount,
            balance_after=balance.current_balance,
            reason=reason,
            reference_id=reference_id,
            reference_type="deduction"
        )
        self.db.add(transaction)
        self.db.commit()
        
        return transaction
    
    def adjust_credits(self, user_id: str, amount: int, reason: str, admin_id: str = None) -> CreditTransaction:
        """调整积分（可正可负）"""
        balance = self.get_user_balance(user_id)
        if not balance:
            balance = CreditBalance(
                user_id=user_id,
                current_balance=0,
                total_earned=0,
                total_spent=0
            )
            self.db.add(balance)
            self.db.flush()
        
        # 检查调整后余额不能为负
        new_balance = balance.current_balance + amount
        if new_balance < 0:
            raise ErrorHandler.validation_error({"amount": ["调整后积分余额不能为负数"]})
        
        # 更新余额
        balance.current_balance = new_balance
        if amount > 0:
            balance.total_earned += amount
        else:
            balance.total_spent += abs(amount)
        
        # 创建交易记录
        transaction = CreditTransaction(
            user_id=user_id,
            transaction_type="adjust",
            amount=amount,
            balance_after=balance.current_balance,
            reason=reason,
            reference_id=admin_id,
            reference_type="admin_adjust"
        )
        self.db.add(transaction)
        self.db.commit()
        
        # 发送通知
        if amount > 0:
            notification_service.send_credit_earned_notification(user_id, amount, reason)
        
        return transaction
    
    def get_user_transactions(
        self, 
        user_id: str, 
        transaction_type: Optional[str] = None,
        skip: int = 0,
        limit: int = 20
    ) -> List[CreditTransaction]:
        """获取用户积分交易记录"""
        query = self.db.query(CreditTransaction).filter(CreditTransaction.user_id == user_id)
        
        if transaction_type:
            query = query.filter(CreditTransaction.transaction_type == transaction_type)
        
        return query.order_by(CreditTransaction.created_at.desc()).offset(skip).limit(limit).all()
    
    def get_credit_summary(self, user_id: str) -> Dict:
        """获取积分汇总信息"""
        balance = self.get_user_balance(user_id)
        
        if not balance:
            return {
                "current_balance": 0,
                "total_earned": 0,
                "total_spent": 0,
                "transaction_count": 0
            }
        
        transaction_count = self.db.query(CreditTransaction).filter(
            CreditTransaction.user_id == user_id
        ).count()
        
        return {
            "current_balance": balance.current_balance,
            "total_earned": balance.total_earned,
            "total_spent": balance.total_spent,
            "transaction_count": transaction_count,
            "last_updated": balance.updated_at.isoformat()
        }
