"""
AWS Cognito 服务
处理用户认证和管理
"""

import boto3
from typing import Dict, Optional
from botocore.exceptions import ClientError
from ..config import settings
from .mock_cognito import mock_cognito

class CognitoService:
    
    def __init__(self):
        if not settings.use_mock_cognito:
            self.cognito_client = boto3.client('cognito-idp', region_name=settings.aws_region)
            self.user_pool_id = settings.cognito_user_pool_id
            self.client_id = settings.cognito_client_id
    
    def authenticate_user(self, email: str, password: str) -> Optional[Dict]:
        """用户认证"""
        if settings.use_mock_cognito:
            return mock_cognito.authenticate_user(email, password)
        
        try:
            response = self.cognito_client.admin_initiate_auth(
                UserPoolId=self.user_pool_id,
                ClientId=self.client_id,
                AuthFlow='ADMIN_NO_SRP_AUTH',
                AuthParameters={
                    'USERNAME': email,
                    'PASSWORD': password
                }
            )
            
            # 获取用户信息
            user_info = self.get_user_info(email)
            if user_info:
                user_info['access_token'] = response['AuthenticationResult']['AccessToken']
                return user_info
            
        except ClientError as e:
            print(f"认证失败: {e}")
            return None
    
    def get_user_info(self, email: str) -> Optional[Dict]:
        """获取用户信息"""
        if settings.use_mock_cognito:
            user = mock_cognito.get_user(email)
            if user:
                return {
                    "user_id": user.user_id,
                    "email": user.email,
                    "name": user.name,
                    "department": user.department,
                    "role": user.role
                }
            return None
        
        try:
            response = self.cognito_client.admin_get_user(
                UserPoolId=self.user_pool_id,
                Username=email
            )
            
            # 解析用户属性
            attributes = {attr['Name']: attr['Value'] for attr in response['UserAttributes']}
            
            return {
                "user_id": response['Username'],
                "email": attributes.get('email'),
                "name": attributes.get('name'),
                "department": attributes.get('custom:department'),
                "role": self._get_user_role(email)
            }
            
        except ClientError:
            return None
    
    def create_user(self, email: str, name: str, department: str, role: str = "employee") -> bool:
        """创建用户"""
        if settings.use_mock_cognito:
            try:
                mock_cognito.create_user(email, name, department, role)
                return True
            except ValueError:
                return False
        
        try:
            self.cognito_client.admin_create_user(
                UserPoolId=self.user_pool_id,
                Username=email,
                UserAttributes=[
                    {'Name': 'email', 'Value': email},
                    {'Name': 'name', 'Value': name},
                    {'Name': 'custom:department', 'Value': department},
                    {'Name': 'email_verified', 'Value': 'true'}
                ],
                TemporaryPassword='TempPass123!',
                MessageAction='SUPPRESS'
            )
            
            # 添加到用户组
            self._add_user_to_group(email, role)
            return True
            
        except ClientError as e:
            print(f"创建用户失败: {e}")
            return False
    
    def _get_user_role(self, email: str) -> str:
        """获取用户角色"""
        try:
            response = self.cognito_client.admin_list_groups_for_user(
                UserPoolId=self.user_pool_id,
                Username=email
            )
            
            groups = [group['GroupName'] for group in response['Groups']]
            return 'admin' if 'admin' in groups else 'employee'
            
        except ClientError:
            return 'employee'
    
    def _add_user_to_group(self, email: str, role: str):
        """添加用户到组"""
        try:
            self.cognito_client.admin_add_user_to_group(
                UserPoolId=self.user_pool_id,
                Username=email,
                GroupName=role
            )
        except ClientError as e:
            print(f"添加用户到组失败: {e}")
    
    def generate_token(self, user_data: Dict) -> str:
        """生成访问令牌"""
        if settings.use_mock_cognito:
            return mock_cognito.generate_jwt_token(user_data)
        
        # 在真实环境中，这通常由 Cognito 处理
        # 这里提供一个备用实现
        from jose import jwt
        from datetime import datetime, timedelta
        
        payload = {
            **user_data,
            "exp": datetime.utcnow() + timedelta(minutes=settings.jwt_expire_minutes),
            "iat": datetime.utcnow()
        }
        
        return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)

# 全局 Cognito 服务实例
cognito_service = CognitoService()
