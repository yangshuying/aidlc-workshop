"""
JWT 认证中间件
"""

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from typing import Optional, Dict
from ..config import settings
from ..services.mock_cognito import mock_cognito

security = HTTPBearer()

class JWTMiddleware:
    
    @staticmethod
    def verify_token(token: str) -> Optional[Dict]:
        """验证 JWT 令牌"""
        try:
            if settings.use_mock_cognito:
                # 使用模拟 Cognito 服务
                return mock_cognito.verify_jwt_token(token)
            else:
                # 使用真实 JWT 验证
                payload = jwt.decode(
                    token, 
                    settings.jwt_secret_key, 
                    algorithms=[settings.jwt_algorithm]
                )
                return payload
        except JWTError:
            return None
    
    @staticmethod
    def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Dict:
        """获取当前用户"""
        token = credentials.credentials
        payload = JWTMiddleware.verify_token(token)
        
        if payload is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="无效的认证令牌",
                headers={"WWW-Authenticate": "Bearer"}
            )
        
        # 确保 user_id 字段存在
        if "user_id" not in payload:
            if "sub" in payload:
                payload["user_id"] = payload["sub"]
            else:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="令牌缺少用户ID",
                    headers={"WWW-Authenticate": "Bearer"}
                )
        
        return payload
    
    @staticmethod
    def require_role(required_role: str):
        """要求特定角色"""
        def role_checker(current_user: Dict = Depends(JWTMiddleware.get_current_user)):
            user_role = current_user.get("role")
            if user_role != required_role:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="权限不足"
                )
            return current_user
        return role_checker
    
    @staticmethod
    def require_admin(current_user: Dict = Depends(lambda: JWTMiddleware.get_current_user)):
        """要求管理员权限"""
        if current_user.get("role") != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="需要管理员权限"
            )
        return current_user

# 便捷的依赖注入函数
get_current_user = JWTMiddleware.get_current_user

def require_admin(current_user: Dict = Depends(get_current_user)):
    """要求管理员权限"""
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="需要管理员权限"
        )
    return current_user
