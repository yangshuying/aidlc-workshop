"""
员工服务
处理员工管理相关业务逻辑
"""

from typing import List, Optional, Dict
from sqlalchemy.orm import Session
from ..models.user import User, CreditBalance
from .database_service import DatabaseService
from .validation_service import ValidationService
from .error_handler import ErrorHandler
from .cognito_service import cognito_service

class EmployeeService:
    
    def __init__(self, db: Session):
        self.db = db
        self.db_service = DatabaseService(User, db)
    
    def create_employee(self, employee_data: Dict) -> User:
        """创建员工"""
        # 验证数据
        errors = ValidationService.validate_user_data(employee_data)
        if errors:
            raise ErrorHandler.validation_error(errors)
        
        # 检查邮箱是否已存在
        existing = self.db.query(User).filter(User.email == employee_data["email"]).first()
        if existing:
            raise ErrorHandler.conflict_error("邮箱已存在")
        
        # 先生成用户 ID
        import uuid
        user_id = str(uuid.uuid4())
        employee_data["id"] = user_id
        employee_data["cognito_user_id"] = user_id  # 使用相同的 ID
        
        # 在数据库中创建用户记录
        user = self.db_service.create(employee_data)
        
        # 在 Cognito 中创建用户（使用数据库中的 ID）
        cognito_success = cognito_service.create_user(
            email=employee_data["email"],
            name=employee_data["full_name"],
            department=employee_data["department"],
            role=employee_data.get("role", "employee")
        )
        
        if not cognito_success:
            raise ErrorHandler.handle_database_error(Exception("Cognito 用户创建失败"))
        
        # 更新 Mock Cognito 用户的 ID 以匹配数据库
        from ..services.mock_cognito import mock_cognito
        from ..config import settings
        if settings.use_mock_cognito:
            cognito_user = mock_cognito.get_user(employee_data["email"])
            if cognito_user:
                cognito_user.user_id = user.id
        
        # 创建初始积分余额
        try:
            credit_balance = CreditBalance(
                user_id=user.id,
                current_balance=100,
                total_earned=100,
                total_spent=0
            )
            self.db.add(credit_balance)
            self.db.commit()
            self.db.refresh(credit_balance)
        except Exception as e:
            # 如果积分余额创建失败，记录错误但不影响用户创建
            print(f"警告: 创建积分余额失败: {str(e)}")
            # 尝试回滚并重新创建
            self.db.rollback()
            credit_balance = CreditBalance(
                user_id=user.id,
                current_balance=100,
                total_earned=100,
                total_spent=0
            )
            self.db.add(credit_balance)
            self.db.commit()
        
        return user
    
    def get_employee_by_id(self, user_id: str) -> Optional[User]:
        """根据ID获取员工"""
        return self.db_service.get_by_id(user_id)
    
    def get_employee_by_email(self, email: str) -> Optional[User]:
        """根据邮箱获取员工"""
        return self.db.query(User).filter(User.email == email).first()
    
    def get_employees(
        self,
        department: Optional[str] = None,
        role: Optional[str] = None,
        status: str = "active",
        skip: int = 0,
        limit: int = 20
    ) -> List[User]:
        """获取员工列表"""
        query = self.db.query(User)
        
        # 过滤条件
        if department:
            query = query.filter(User.department == department)
        
        if role:
            query = query.filter(User.role == role)
        
        if status:
            query = query.filter(User.status == status)
        
        # 排除软删除的记录
        query = query.filter(User.deleted_at.is_(None))
        
        return query.offset(skip).limit(limit).all()
    
    def count_employees(
        self,
        department: Optional[str] = None,
        role: Optional[str] = None,
        status: str = "active"
    ) -> int:
        """统计员工总数"""
        query = self.db.query(User)
        
        # 过滤条件
        if department:
            query = query.filter(User.department == department)
        
        if role:
            query = query.filter(User.role == role)
        
        if status:
            query = query.filter(User.status == status)
        
        # 排除软删除的记录
        query = query.filter(User.deleted_at.is_(None))
        
        return query.count()
    
    def update_employee(self, user_id: str, update_data: Dict) -> Optional[User]:
        """更新员工信息"""
        # 只验证提供的字段
        if update_data:
            # 创建一个只包含非空字段的验证数据
            validation_data = {}
            
            # 只验证提供的字段
            for field in ['email', 'full_name', 'department', 'role', 'status']:
                if field in update_data and update_data[field] is not None:
                    validation_data[field] = update_data[field]
            
            # 如果有需要验证的字段，才进行验证
            if validation_data:
                errors = ValidationService.validate_user_data(validation_data)
                if errors:
                    raise ErrorHandler.validation_error(errors)
        
        return self.db_service.update(user_id, update_data)
    
    def delete_employee(self, user_id: str) -> bool:
        """删除员工（软删除）"""
        employee = self.get_employee_by_id(user_id)
        if not employee:
            return False
        
        return self.db_service.soft_delete(user_id) is not None
    
    def get_departments(self) -> List[str]:
        """获取所有部门"""
        departments = self.db.query(User.department).distinct().all()
        return [dept[0] for dept in departments if dept[0]]
    
    def get_employee_credit_balance(self, user_id: str) -> Optional[CreditBalance]:
        """获取员工积分余额"""
        return self.db.query(CreditBalance).filter(CreditBalance.user_id == user_id).first()
