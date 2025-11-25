"""
购物车和兑换相关数据模型
"""

from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from ..database import Base

class ShoppingCart(Base):
    __tablename__ = "shopping_carts"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # 关系
    user = relationship("User", back_populates="shopping_cart")
    items = relationship("CartItem", back_populates="cart", cascade="all, delete-orphan")

class CartItem(Base):
    __tablename__ = "cart_items"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    cart_id = Column(String, ForeignKey("shopping_carts.id"), nullable=False)
    product_id = Column(String, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    points_per_item = Column(Integer, nullable=False)
    added_at = Column(DateTime, default=datetime.utcnow)
    
    # 关系
    cart = relationship("ShoppingCart", back_populates="items")
    product = relationship("Product", back_populates="cart_items")

class Redemption(Base):
    __tablename__ = "redemptions"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    total_points = Column(Integer, nullable=False)
    total_items = Column(Integer, nullable=False)
    status = Column(String, nullable=False)  # pending, confirmed, cancelled
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # 关系
    user = relationship("User", back_populates="redemptions")
    items = relationship("RedemptionItem", back_populates="redemption", cascade="all, delete-orphan")

class RedemptionItem(Base):
    __tablename__ = "redemption_items"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    redemption_id = Column(String, ForeignKey("redemptions.id"), nullable=False)
    product_id = Column(String, ForeignKey("products.id"), nullable=False)
    product_name = Column(String, nullable=False)
    quantity = Column(Integer, nullable=False)
    points_per_item = Column(Integer, nullable=False)
    total_points = Column(Integer, nullable=False)
    
    # 关系
    redemption = relationship("Redemption", back_populates="items")
    product = relationship("Product", back_populates="redemption_items")
