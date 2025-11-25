"""
数据库服务
提供通用的数据库操作方法
"""

from typing import Type, TypeVar, Generic, Optional, List
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from ..database import Base

T = TypeVar('T', bound=Base)

class DatabaseService(Generic[T]):
    def __init__(self, model: Type[T], db: Session):
        self.model = model
        self.db = db
    
    def create(self, obj_data: dict) -> T:
        """创建新记录"""
        try:
            db_obj = self.model(**obj_data)
            self.db.add(db_obj)
            self.db.commit()
            self.db.refresh(db_obj)
            return db_obj
        except SQLAlchemyError as e:
            self.db.rollback()
            raise e
    
    def get_by_id(self, obj_id: str) -> Optional[T]:
        """根据ID获取记录"""
        return self.db.query(self.model).filter(self.model.id == obj_id).first()
    
    def get_all(self, skip: int = 0, limit: int = 100) -> List[T]:
        """获取所有记录"""
        return self.db.query(self.model).offset(skip).limit(limit).all()
    
    def update(self, obj_id: str, update_data: dict) -> Optional[T]:
        """更新记录"""
        try:
            db_obj = self.get_by_id(obj_id)
            if not db_obj:
                return None
            
            for field, value in update_data.items():
                if hasattr(db_obj, field):
                    setattr(db_obj, field, value)
            
            self.db.commit()
            self.db.refresh(db_obj)
            return db_obj
        except SQLAlchemyError as e:
            self.db.rollback()
            raise e
    
    def delete(self, obj_id: str) -> bool:
        """删除记录"""
        try:
            db_obj = self.get_by_id(obj_id)
            if not db_obj:
                return False
            
            self.db.delete(db_obj)
            self.db.commit()
            return True
        except SQLAlchemyError as e:
            self.db.rollback()
            raise e
    
    def soft_delete(self, obj_id: str) -> Optional[T]:
        """软删除记录"""
        from datetime import datetime
        return self.update(obj_id, {"deleted_at": datetime.utcnow()})
    
    def count(self) -> int:
        """获取记录总数"""
        return self.db.query(self.model).count()
    
    def exists(self, obj_id: str) -> bool:
        """检查记录是否存在"""
        return self.db.query(self.model).filter(self.model.id == obj_id).first() is not None
