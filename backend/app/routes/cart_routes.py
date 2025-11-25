"""
购物车相关 API 路由
"""

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Dict
from sqlalchemy.orm import Session
from ..database import get_db
from ..services.cart_service import CartService
from ..services.error_handler import create_success_response, ErrorHandler
from ..middleware.jwt_middleware import get_current_user

router = APIRouter(prefix="/cart", tags=["购物车"])

class AddToCartRequest(BaseModel):
    product_id: str
    quantity: int = 1

class UpdateCartRequest(BaseModel):
    quantity: int

@router.get("/")
async def get_cart(
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """获取购物车内容"""
    cart_service = CartService(db)
    items = cart_service.get_cart_items(current_user["user_id"])
    total = cart_service.get_cart_total(current_user["user_id"])
    
    return create_success_response({
        "items": items,
        "summary": total
    })

@router.post("/items")
async def add_to_cart(
    request: AddToCartRequest,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """添加商品到购物车"""
    if request.quantity <= 0:
        raise ErrorHandler.validation_error({"quantity": ["数量必须大于0"]})
    
    cart_service = CartService(db)
    cart_service.add_to_cart(
        user_id=current_user["user_id"],
        product_id=request.product_id,
        quantity=request.quantity
    )
    
    return create_success_response(message="商品已添加到购物车")

@router.put("/items/{product_id}")
async def update_cart_item(
    product_id: str,
    request: UpdateCartRequest,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """更新购物车商品数量"""
    cart_service = CartService(db)
    
    if request.quantity < 0:
        raise ErrorHandler.validation_error({"quantity": ["数量不能为负数"]})
    
    result = cart_service.update_cart_item(
        user_id=current_user["user_id"],
        product_id=product_id,
        quantity=request.quantity
    )
    
    if request.quantity == 0 or result is None:
        message = "商品已从购物车移除"
    else:
        message = "购物车已更新"
    
    return create_success_response(message=message)

@router.delete("/items/{product_id}")
async def remove_from_cart(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """从购物车移除商品"""
    cart_service = CartService(db)
    
    if not cart_service.remove_from_cart(current_user["user_id"], product_id):
        raise ErrorHandler.not_found_error("购物车商品")
    
    return create_success_response(message="商品已从购物车移除")

@router.delete("/")
async def clear_cart(
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """清空购物车"""
    cart_service = CartService(db)
    cart_service.clear_cart(current_user["user_id"])
    
    return create_success_response(message="购物车已清空")
