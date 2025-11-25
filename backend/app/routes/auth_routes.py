"""
认证相关 API 路由
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Dict
from ..services.cognito_service import cognito_service
from ..services.error_handler import create_success_response, ErrorHandler
from ..middleware.jwt_middleware import get_current_user

router = APIRouter(prefix="/auth", tags=["认证"])

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict

@router.post("/login", response_model=Dict)
async def login(request: LoginRequest):
    """用户登录"""
    user_data = cognito_service.authenticate_user(request.email, request.password)
    
    if not user_data:
        raise ErrorHandler.unauthorized_error("邮箱或密码错误")
    
    # 生成访问令牌
    access_token = cognito_service.generate_token(user_data)
    
    return create_success_response({
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user_data["user_id"],
            "email": user_data["email"],
            "name": user_data.get("name", user_data.get("full_name", "")),
            "department": user_data["department"],
            "role": user_data["role"]
        }
    }, "登录成功")

@router.get("/me")
async def get_current_user_info(current_user: Dict = Depends(get_current_user)):
    """获取当前用户信息"""
    return create_success_response({
        "user": {
            "id": current_user["user_id"],
            "email": current_user["email"],
            "name": current_user.get("name", current_user.get("full_name", "")),
            "department": current_user["department"],
            "role": current_user["role"]
        }
    })

@router.post("/logout")
async def logout(current_user: Dict = Depends(get_current_user)):
    """用户登出"""
    # 在实际应用中，这里可能需要将令牌加入黑名单
    return create_success_response(message="登出成功")

@router.post("/refresh")
async def refresh_token(current_user: Dict = Depends(get_current_user)):
    """刷新访问令牌"""
    # 生成新的访问令牌
    new_token = cognito_service.generate_token(current_user)
    
    return create_success_response({
        "access_token": new_token,
        "token_type": "bearer"
    }, "令牌刷新成功")
