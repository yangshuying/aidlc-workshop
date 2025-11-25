"""
兑换相关 API 路由
"""

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from typing import Optional, Dict
from sqlalchemy.orm import Session
from ..database import get_db
from ..services.redemption_service import RedemptionService
from ..services.credit_service import CreditService
from ..services.error_handler import create_success_response, ErrorHandler
from ..middleware.jwt_middleware import get_current_user, require_admin

router = APIRouter(prefix="/redemptions", tags=["兑换"])

class CreditAdjustRequest(BaseModel):
    user_id: str
    amount: int
    reason: str

@router.post("/")
async def create_redemption(
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """创建兑换订单（从购物车）"""
    redemption_service = RedemptionService(db)
    redemption = redemption_service.create_redemption_from_cart(current_user["user_id"])
    
    return create_success_response({
        "redemption": {
            "id": redemption.id,
            "total_points": redemption.total_points,
            "total_items": redemption.total_items,
            "status": redemption.status,
            "created_at": redemption.created_at.isoformat()
        }
    }, "兑换订单创建成功")

@router.get("/")
async def get_user_redemptions(
    status: Optional[str] = Query(None, description="订单状态"),
    page: int = Query(1, ge=1, description="页码"),
    limit: int = Query(20, ge=1, le=100, description="每页数量"),
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """获取用户兑换记录"""
    skip = (page - 1) * limit
    redemption_service = RedemptionService(db)
    redemptions = redemption_service.get_user_redemptions(
        user_id=current_user["user_id"],
        status=status,
        skip=skip,
        limit=limit
    )
    
    return create_success_response({
        "redemptions": [
            {
                "id": r.id,
                "total_points": r.total_points,
                "total_items": r.total_items,
                "status": r.status,
                "created_at": r.created_at.isoformat(),
                "updated_at": r.updated_at.isoformat()
            }
            for r in redemptions
        ],
        "pagination": {
            "page": page,
            "limit": limit,
            "total": len(redemptions)
        }
    })

@router.get("/{redemption_id}")
async def get_redemption_details(
    redemption_id: str,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """获取兑换订单详情"""
    redemption_service = RedemptionService(db)
    details = redemption_service.get_redemption_details(redemption_id)
    
    if not details:
        raise ErrorHandler.not_found_error("兑换订单")
    
    # 检查权限：用户只能查看自己的订单，管理员可以查看所有
    if (current_user.get("role") != "admin" and 
        details["redemption"]["user_id"] != current_user["user_id"]):
        raise ErrorHandler.forbidden_error("无权查看此订单")
    
    return create_success_response(details)

@router.put("/{redemption_id}/confirm")
async def confirm_redemption(
    redemption_id: str,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(require_admin)
):
    """确认兑换订单（管理员）"""
    redemption_service = RedemptionService(db)
    redemption = redemption_service.confirm_redemption(redemption_id)
    
    if not redemption:
        raise ErrorHandler.not_found_error("兑换订单")
    
    return create_success_response({
        "redemption": {
            "id": redemption.id,
            "status": redemption.status,
            "updated_at": redemption.updated_at.isoformat()
        }
    }, "兑换订单已确认")

@router.put("/{redemption_id}/cancel")
async def cancel_redemption(
    redemption_id: str,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """取消兑换订单"""
    redemption_service = RedemptionService(db)
    
    # 检查权限：用户只能取消自己的订单，管理员可以取消所有
    if current_user.get("role") != "admin":
        details = redemption_service.get_redemption_details(redemption_id)
        if not details or details["redemption"]["user_id"] != current_user["user_id"]:
            raise ErrorHandler.forbidden_error("无权取消此订单")
    
    redemption = redemption_service.cancel_redemption(redemption_id)
    
    if not redemption:
        raise ErrorHandler.not_found_error("兑换订单")
    
    return create_success_response({
        "redemption": {
            "id": redemption.id,
            "status": redemption.status,
            "updated_at": redemption.updated_at.isoformat()
        }
    }, "兑换订单已取消")

@router.get("/credits/balance")
async def get_credit_balance(
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """获取积分余额"""
    credit_service = CreditService(db)
    summary = credit_service.get_credit_summary(current_user["user_id"])
    
    return create_success_response({
        "credit_summary": summary
    })

@router.get("/credits/transactions")
async def get_credit_transactions(
    transaction_type: Optional[str] = Query(None, description="交易类型"),
    page: int = Query(1, ge=1, description="页码"),
    limit: int = Query(20, ge=1, le=100, description="每页数量"),
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """获取积分交易记录"""
    skip = (page - 1) * limit
    credit_service = CreditService(db)
    transactions = credit_service.get_user_transactions(
        user_id=current_user["user_id"],
        transaction_type=transaction_type,
        skip=skip,
        limit=limit
    )
    
    return create_success_response({
        "transactions": [
            {
                "id": t.id,
                "transaction_type": t.transaction_type,
                "amount": t.amount,
                "balance_after": t.balance_after,
                "reason": t.reason,
                "created_at": t.created_at.isoformat()
            }
            for t in transactions
        ],
        "pagination": {
            "page": page,
            "limit": limit,
            "total": len(transactions)
        }
    })

@router.post("/credits/adjust")
async def adjust_user_credits(
    request: CreditAdjustRequest,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(require_admin)
):
    """调整用户积分（管理员）"""
    credit_service = CreditService(db)
    transaction = credit_service.adjust_credits(
        user_id=request.user_id,
        amount=request.amount,
        reason=request.reason,
        admin_id=current_user["user_id"]
    )
    
    return create_success_response({
        "transaction": {
            "id": transaction.id,
            "amount": transaction.amount,
            "balance_after": transaction.balance_after,
            "reason": transaction.reason
        }
    }, "积分调整成功")
