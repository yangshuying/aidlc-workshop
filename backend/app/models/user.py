"""
用户相关数据模型
"""

from sqlalchemy import Column, String, Integer, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from ..database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    cognito_user_id = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False)
    full_name = Column(String, nullable=False)
    
    @property
    def name(self):
        """为兼容性提供 name 属性"""
        return self.full_name
    department = Column(String, nullable=False)  # Finance, Engineering, Marketing, Sales, Design
    role = Column(String, nullable=False)  # admin, employee
    location = Column(String)
    status = Column(String, default='active')  # active, inactive
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    deleted_at = Column(DateTime)
    
    # 关系
    credit_balance = relationship("CreditBalance", back_populates="user", uselist=False)
    credit_transactions = relationship("CreditTransaction", back_populates="user")
    shopping_cart = relationship("ShoppingCart", back_populates="user", uselist=False)
    redemptions = relationship("Redemption", back_populates="user")

class CreditBalance(Base):
    __tablename__ = "credit_balances"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    current_balance = Column(Integer, default=100)
    total_earned = Column(Integer, default=100)
    total_spent = Column(Integer, default=0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # 关系
    user = relationship("User", back_populates="credit_balance")

class CreditTransaction(Base):
    __tablename__ = "credit_transactions"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    transaction_type = Column(String, nullable=False)  # earn, spend, adjust
    amount = Column(Integer, nullable=False)
    balance_after = Column(Integer, nullable=False)
    reason = Column(String, nullable=False)
    reference_id = Column(String)
    reference_type = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # 关系
    user = relationship("User", back_populates="credit_transactions")
