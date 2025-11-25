"""
Cognito 本地模拟服务
用于本地开发和测试
"""

import uuid
import hashlib
from datetime import datetime, timedelta
from typing import Dict, List, Optional
from jose import jwt
from ..config import settings

class MockCognitoUser:
    def __init__(self, username: str, email: str, name: str, department: str, role: str):
        self.username = username
        self.email = email
        self.name = name
        self.department = department
        self.role = role
        self.user_id = str(uuid.uuid4())
        self.status = "CONFIRMED"
        self.created_at = datetime.utcnow()

class MockCognitoService:
    def __init__(self):
        self.users: Dict[str, MockCognitoUser] = {}
        self.groups = {"admin", "employee"}
        self.user_groups: Dict[str, str] = {}
        
        # 创建默认用户
        self._create_default_users()
    
    def _create_default_users(self):
        """创建默认测试用户"""
        # 管理员用户 - 使用固定ID与数据库匹配
        admin_user = MockCognitoUser(
            username="admin@awsomeshop.com",
            email="admin@awsomeshop.com", 
            name="系统管理员",
            department="Engineering",
            role="admin"
        )
        admin_user.user_id = "admin-001"  # 固定ID与数据库匹配
        self.users[admin_user.email] = admin_user
        self.user_groups[admin_user.email] = "admin"
        
        # 员工用户
        employee_user = MockCognitoUser(
            username="employee@awsomeshop.com",
            email="employee@awsomeshop.com",
            name="测试员工",
            department="Marketing", 
            role="employee"
        )
        self.users[employee_user.email] = employee_user
        self.user_groups[employee_user.email] = "employee"
    
    def authenticate_user(self, email: str, password: str) -> Optional[Dict]:
        """模拟用户认证"""
        user = self.users.get(email)
        if not user:
            return None
        
        # 简单密码验证 (实际应用中应该使用哈希)
        if password == "password123":  # 测试密码
            return {
                "user_id": user.user_id,
                "sub": user.user_id,  # 添加 sub 字段作为备用
                "username": user.username,
                "email": user.email,
                "name": user.name,
                "department": user.department,
                "role": user.role,
                "groups": [self.user_groups.get(email, "employee")]
            }
        return None
    
    def create_user(self, email: str, name: str, department: str, role: str = "employee") -> MockCognitoUser:
        """创建新用户"""
        if email in self.users:
            raise ValueError("用户已存在")
        
        user = MockCognitoUser(
            username=email,
            email=email,
            name=name,
            department=department,
            role=role
        )
        
        self.users[email] = user
        self.user_groups[email] = role
        return user
    
    def get_user(self, email: str) -> Optional[MockCognitoUser]:
        """获取用户信息"""
        return self.users.get(email)
    
    def list_users(self) -> List[MockCognitoUser]:
        """获取所有用户"""
        return list(self.users.values())
    
    def update_user(self, email: str, **kwargs) -> Optional[MockCognitoUser]:
        """更新用户信息"""
        user = self.users.get(email)
        if not user:
            return None
        
        for key, value in kwargs.items():
            if hasattr(user, key):
                setattr(user, key, value)
        
        return user
    
    def delete_user(self, email: str) -> bool:
        """删除用户"""
        if email in self.users:
            del self.users[email]
            if email in self.user_groups:
                del self.user_groups[email]
            return True
        return False
    
    def generate_jwt_token(self, user_data: Dict) -> str:
        """生成 JWT 令牌"""
        payload = {
            "sub": user_data["user_id"],
            "user_id": user_data["user_id"],  # 确保包含 user_id
            "email": user_data["email"],
            "name": user_data["name"],
            "department": user_data["department"],
            "role": user_data["role"],
            "groups": user_data.get("groups", [user_data["role"]]),
            "exp": datetime.utcnow() + timedelta(minutes=settings.jwt_expire_minutes),
            "iat": datetime.utcnow(),
            "iss": "mock-cognito"
        }
        
        return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)
    
    def verify_jwt_token(self, token: str) -> Optional[Dict]:
        """验证 JWT 令牌"""
        try:
            payload = jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])
            return payload
        except jwt.JWTError:
            return None

# 全局模拟服务实例
mock_cognito = MockCognitoService()
