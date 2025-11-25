"""
验证服务
提供数据验证功能
"""

import re
from typing import Dict, List, Any, Optional
from email_validator import validate_email, EmailNotValidError

class ValidationService:
    
    @staticmethod
    def validate_email_format(email: str) -> bool:
        """验证邮箱格式"""
        try:
            validate_email(email)
            return True
        except EmailNotValidError:
            return False
    
    @staticmethod
    def validate_department(department: str) -> bool:
        """验证部门名称"""
        valid_departments = {'Finance', 'Engineering', 'Marketing', 'Sales', 'Design'}
        return department in valid_departments
    
    @staticmethod
    def validate_role(role: str) -> bool:
        """验证用户角色"""
        valid_roles = {'admin', 'employee'}
        return role in valid_roles
    
    @staticmethod
    def validate_status(status: str) -> bool:
        """验证状态"""
        valid_statuses = {'active', 'inactive'}
        return status in valid_statuses
    
    @staticmethod
    def validate_transaction_type(transaction_type: str) -> bool:
        """验证交易类型"""
        valid_types = {'earn', 'spend', 'adjust'}
        return transaction_type in valid_types
    
    @staticmethod
    def validate_redemption_status(status: str) -> bool:
        """验证兑换状态"""
        valid_statuses = {'pending', 'confirmed', 'cancelled'}
        return status in valid_statuses
    
    @staticmethod
    def validate_positive_integer(value: int) -> bool:
        """验证正整数"""
        return isinstance(value, int) and value > 0
    
    @staticmethod
    def validate_non_negative_integer(value: int) -> bool:
        """验证非负整数"""
        return isinstance(value, int) and value >= 0
    
    @staticmethod
    def validate_required_fields(data: Dict[str, Any], required_fields: List[str]) -> List[str]:
        """验证必填字段"""
        missing_fields = []
        for field in required_fields:
            if field not in data or data[field] is None or data[field] == "":
                missing_fields.append(field)
        return missing_fields
    
    @staticmethod
    def validate_user_data(data: Dict[str, Any]) -> Dict[str, List[str]]:
        """验证用户数据"""
        errors = {}
        
        # 必填字段验证
        required_fields = ['email', 'full_name', 'department', 'role']
        missing = ValidationService.validate_required_fields(data, required_fields)
        if missing:
            errors['missing_fields'] = missing
        
        # 邮箱格式验证 - 只在邮箱存在时验证
        if 'email' in data and data['email'] and not ValidationService.validate_email_format(data['email']):
            errors['email'] = ['邮箱格式无效']
        
        # 部门验证
        if 'department' in data and data['department'] and not ValidationService.validate_department(data['department']):
            errors['department'] = ['无效的部门']
        
        # 角色验证
        if 'role' in data and data['role'] and not ValidationService.validate_role(data['role']):
            errors['role'] = ['无效的角色']
        
        # 状态验证
        if 'status' in data and data['status'] and not ValidationService.validate_status(data['status']):
            errors['status'] = ['无效的状态']
        
        return errors
    
    @staticmethod
    def validate_product_data(data: Dict[str, Any]) -> Dict[str, List[str]]:
        """验证产品数据"""
        errors = {}
        
        # 只验证提供的必填字段
        provided_required_fields = []
        all_required_fields = ['name', 'points_required', 'category']
        
        for field in all_required_fields:
            if field in data:
                provided_required_fields.append(field)
        
        # 如果提供了必填字段，检查是否为空
        missing = []
        for field in provided_required_fields:
            if not data[field] or data[field] == "":
                missing.append(field)
        
        if missing:
            errors['missing_fields'] = missing
        
        # 积分验证
        if 'points_required' in data and data['points_required'] is not None:
            if not ValidationService.validate_positive_integer(data['points_required']):
                errors['points_required'] = ['积分必须是正整数']
        
        # 库存验证
        if 'stock_quantity' in data and data['stock_quantity'] is not None:
            if not ValidationService.validate_non_negative_integer(data['stock_quantity']):
                errors['stock_quantity'] = ['库存必须是非负整数']
        
        return errors
