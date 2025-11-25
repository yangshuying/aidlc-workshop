"""
产品类别服务
处理产品分类相关逻辑
"""

from typing import List, Dict
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..models.product import Product

class CategoryService:
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_all_categories(self) -> List[Dict]:
        """获取所有类别及其产品数量"""
        categories = self.db.query(
            Product.category,
            func.count(Product.id).label('product_count')
        ).filter(
            Product.status == 'active',
            Product.deleted_at.is_(None)
        ).group_by(Product.category).all()
        
        return [
            {
                "name": category,
                "product_count": count
            }
            for category, count in categories
        ]
    
    def get_category_products(self, category: str, skip: int = 0, limit: int = 20) -> List[Product]:
        """获取指定类别的产品"""
        return self.db.query(Product).filter(
            Product.category == category,
            Product.status == 'active',
            Product.deleted_at.is_(None)
        ).offset(skip).limit(limit).all()
    
    def get_category_stats(self, category: str) -> Dict:
        """获取类别统计信息"""
        stats = self.db.query(
            func.count(Product.id).label('total_products'),
            func.sum(Product.stock_quantity).label('total_stock'),
            func.avg(Product.points_required).label('avg_points')
        ).filter(
            Product.category == category,
            Product.status == 'active',
            Product.deleted_at.is_(None)
        ).first()
        
        return {
            "category": category,
            "total_products": stats.total_products or 0,
            "total_stock": stats.total_stock or 0,
            "average_points": round(float(stats.avg_points or 0), 2)
        }
