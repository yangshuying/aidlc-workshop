"""
产品服务
处理产品相关业务逻辑
"""

from typing import List, Optional, Dict
from sqlalchemy.orm import Session
from ..models.product import Product
from .database_service import DatabaseService
from .validation_service import ValidationService
from .error_handler import ErrorHandler

class ProductService:
    
    def __init__(self, db: Session):
        self.db = db
        self.db_service = DatabaseService(Product, db)
    
    def create_product(self, product_data: Dict) -> Product:
        """创建产品"""
        # 验证数据
        errors = ValidationService.validate_product_data(product_data)
        if errors:
            raise ErrorHandler.validation_error(errors)
        
        # 检查产品名称是否已存在
        existing = self.db.query(Product).filter(Product.name == product_data["name"]).first()
        if existing:
            raise ErrorHandler.conflict_error("产品名称已存在")
        
        return self.db_service.create(product_data)
    
    def get_product_by_id(self, product_id: str) -> Optional[Product]:
        """根据ID获取产品"""
        return self.db_service.get_by_id(product_id)
    
    def get_products(
        self, 
        category: Optional[str] = None,
        status: str = "active",
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 20
    ) -> List[Product]:
        """获取产品列表"""
        query = self.db.query(Product)
        
        # 过滤条件
        if category:
            query = query.filter(Product.category == category)
        
        if status:
            query = query.filter(Product.status == status)
        
        if search:
            query = query.filter(Product.name.contains(search))
        
        # 排除软删除的记录 - 修复 NULL 处理
        query = query.filter(Product.deleted_at == None)
        
        return query.offset(skip).limit(limit).all()
    
    def update_product(self, product_id: str, update_data: Dict) -> Optional[Product]:
        """更新产品"""
        # 只验证提供的字段
        if update_data:
            # 创建一个只包含非空字段的验证数据
            validation_data = {}
            
            # 只验证必填字段如果它们被提供
            if 'name' in update_data:
                validation_data['name'] = update_data['name']
            if 'points_required' in update_data:
                validation_data['points_required'] = update_data['points_required']
            if 'category' in update_data:
                validation_data['category'] = update_data['category']
            
            # 如果有需要验证的字段，才进行验证
            if validation_data:
                errors = ValidationService.validate_product_data(validation_data)
                if errors:
                    raise ErrorHandler.validation_error(errors)
        
        return self.db_service.update(product_id, update_data)
    
    def delete_product(self, product_id: str) -> bool:
        """删除产品（软删除）"""
        product = self.get_product_by_id(product_id)
        if not product:
            return False
        
        return self.db_service.soft_delete(product_id) is not None
    
    def get_categories(self) -> List[str]:
        """获取所有产品类别"""
        categories = self.db.query(Product.category).distinct().all()
        return [cat[0] for cat in categories if cat[0]]
    
    def check_stock_availability(self, product_id: str, quantity: int) -> bool:
        """检查库存是否充足"""
        product = self.get_product_by_id(product_id)
        if not product:
            return False
        
        return product.stock_quantity >= quantity
    
    def update_stock(self, product_id: str, quantity_change: int) -> Optional[Product]:
        """更新库存"""
        product = self.get_product_by_id(product_id)
        if not product:
            return None
        
        new_stock = product.stock_quantity + quantity_change
        if new_stock < 0:
            raise ErrorHandler.insufficient_stock_error()
        
        return self.update_product(product_id, {"stock_quantity": new_stock})
