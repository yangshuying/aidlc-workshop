"""
产品相关数据模型
"""

from sqlalchemy import Column, String, Integer, DateTime, Text
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from ..database import Base

class Product(Base):
    __tablename__ = "products"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    description = Column(Text)
    points_required = Column(Integer, nullable=False)
    category = Column(String, nullable=False)
    image_s3_path = Column(String)
    stock_quantity = Column(Integer, default=0)
    status = Column(String, default='active')  # active, inactive
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    deleted_at = Column(DateTime)
    
    # 关系
    cart_items = relationship("CartItem", back_populates="product")
    redemption_items = relationship("RedemptionItem", back_populates="product")
