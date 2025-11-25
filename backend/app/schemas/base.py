"""
基础 Pydantic 模式
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class BaseSchema(BaseModel):
    """基础模式"""
    class Config:
        from_attributes = True

class ResponseSchema(BaseModel):
    """API 响应模式"""
    success: bool
    message: str
    data: Optional[dict] = None

class PaginationSchema(BaseModel):
    """分页模式"""
    page: int = 1
    limit: int = 20
    total: int = 0
    pages: int = 0
