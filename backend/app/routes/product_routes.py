"""
产品相关 API 路由
"""

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from typing import Optional, List, Dict
from sqlalchemy.orm import Session
from ..database import get_db
from ..services.product_service import ProductService
from ..services.category_service import CategoryService
from ..services.error_handler import create_success_response, ErrorHandler
from ..middleware.jwt_middleware import get_current_user, require_admin

router = APIRouter(prefix="/products", tags=["产品"])

class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = None
    points_required: int
    category: str
    stock_quantity: int = 0

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    points_required: Optional[int] = None
    category: Optional[str] = None
    stock_quantity: Optional[int] = None
    status: Optional[str] = None

@router.get("/")
async def get_products(
    category: Optional[str] = Query(None, description="产品类别"),
    search: Optional[str] = Query(None, description="搜索关键词"),
    status: str = Query("active", description="产品状态"),
    page: int = Query(1, ge=1, description="页码"),
    limit: int = Query(20, ge=1, le=100, description="每页数量"),
    db: Session = Depends(get_db)
):
    """获取产品列表"""
    # 只显示活跃产品
    status = "active"
    
    skip = (page - 1) * limit
    product_service = ProductService(db)
    products = product_service.get_products(
        category=category,
        status=status,
        search=search,
        skip=skip,
        limit=limit
    )
    
    return create_success_response({
        "products": [
            {
                "id": p.id,
                "name": p.name,
                "description": p.description,
                "points_required": p.points_required,
                "category": p.category,
                "stock_quantity": p.stock_quantity,
                "status": p.status,
                "created_at": p.created_at.isoformat()
            }
            for p in products
        ],
        "pagination": {
            "page": page,
            "limit": limit,
            "total": len(products)
        }
    })

@router.get("/{product_id}")
async def get_product(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """获取单个产品详情"""
    product_service = ProductService(db)
    product = product_service.get_product_by_id(product_id)
    
    if not product:
        raise ErrorHandler.not_found_error("产品")
    
    # 非管理员只能查看活跃产品
    if current_user.get("role") != "admin" and product.status != "active":
        raise ErrorHandler.not_found_error("产品")
    
    return create_success_response({
        "product": {
            "id": product.id,
            "name": product.name,
            "description": product.description,
            "points_required": product.points_required,
            "category": product.category,
            "stock_quantity": product.stock_quantity,
            "status": product.status,
            "created_at": product.created_at.isoformat(),
            "updated_at": product.updated_at.isoformat()
        }
    })

@router.post("/")
async def create_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(require_admin)
):
    """创建产品（管理员）"""
    product_service = ProductService(db)
    product = product_service.create_product(product_data.dict())
    
    return create_success_response({
        "product": {
            "id": product.id,
            "name": product.name,
            "description": product.description,
            "points_required": product.points_required,
            "category": product.category,
            "stock_quantity": product.stock_quantity,
            "status": product.status
        }
    }, "产品创建成功")

@router.put("/{product_id}")
async def update_product(
    product_id: str,
    product_data: ProductUpdate,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(require_admin)
):
    """更新产品（管理员）"""
    product_service = ProductService(db)
    
    # 过滤掉 None 值
    update_data = {k: v for k, v in product_data.dict().items() if v is not None}
    
    product = product_service.update_product(product_id, update_data)
    if not product:
        raise ErrorHandler.not_found_error("产品")
    
    return create_success_response({
        "product": {
            "id": product.id,
            "name": product.name,
            "description": product.description,
            "points_required": product.points_required,
            "category": product.category,
            "stock_quantity": product.stock_quantity,
            "status": product.status
        }
    }, "产品更新成功")

@router.delete("/{product_id}")
async def delete_product(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(require_admin)
):
    """删除产品（管理员）"""
    product_service = ProductService(db)
    
    if not product_service.delete_product(product_id):
        raise ErrorHandler.not_found_error("产品")
    
    return create_success_response(message="产品删除成功")

@router.get("/categories/list")
async def get_categories(
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """获取产品类别列表"""
    category_service = CategoryService(db)
    categories = category_service.get_all_categories()
    
    return create_success_response({
        "categories": categories
    })
