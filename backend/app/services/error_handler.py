"""
错误处理服务
统一的错误处理和响应格式
"""

from typing import Dict, Any, Optional
from fastapi import HTTPException, status
from fastapi.responses import JSONResponse

class APIError(Exception):
    """自定义API错误"""
    def __init__(self, message: str, status_code: int = 400, details: Optional[Dict] = None):
        self.message = message
        self.status_code = status_code
        self.details = details or {}
        super().__init__(self.message)

class ErrorHandler:
    
    @staticmethod
    def create_error_response(
        message: str, 
        status_code: int = 400, 
        details: Optional[Dict] = None
    ) -> JSONResponse:
        """创建错误响应"""
        content = {
            "success": False,
            "message": message,
            "details": details or {}
        }
        return JSONResponse(status_code=status_code, content=content)
    
    @staticmethod
    def validation_error(errors: Dict[str, Any]) -> HTTPException:
        """验证错误"""
        return HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={
                "message": "数据验证失败",
                "errors": errors
            }
        )
    
    @staticmethod
    def not_found_error(resource: str = "资源") -> HTTPException:
        """资源未找到错误"""
        return HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{resource}未找到"
        )
    
    @staticmethod
    def unauthorized_error(message: str = "未授权访问") -> HTTPException:
        """未授权错误"""
        return HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=message,
            headers={"WWW-Authenticate": "Bearer"}
        )
    
    @staticmethod
    def forbidden_error(message: str = "权限不足") -> HTTPException:
        """权限不足错误"""
        return HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=message
        )
    
    @staticmethod
    def conflict_error(message: str = "资源冲突") -> HTTPException:
        """资源冲突错误"""
        return HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=message
        )
    
    @staticmethod
    def insufficient_credits_error() -> HTTPException:
        """积分不足错误"""
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="积分余额不足"
        )
    
    @staticmethod
    def insufficient_stock_error() -> HTTPException:
        """库存不足错误"""
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="商品库存不足"
        )
    
    @staticmethod
    def handle_database_error(error: Exception) -> HTTPException:
        """处理数据库错误"""
        return HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="数据库操作失败"
        )

def create_success_response(data: Any = None, message: str = "操作成功") -> Dict[str, Any]:
    """创建成功响应"""
    response = {
        "success": True,
        "message": message
    }
    if data is not None:
        response["data"] = data
    return response
