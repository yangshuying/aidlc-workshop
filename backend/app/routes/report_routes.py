"""
报告分析相关 API 路由
"""

from fastapi import APIRouter, Depends, Query
from typing import Dict
from sqlalchemy.orm import Session
from ..database import get_db
from ..services.analytics_service import AnalyticsService
from ..services.error_handler import create_success_response, ErrorHandler
from ..middleware.jwt_middleware import get_current_user, require_admin

router = APIRouter(prefix="/reports", tags=["报告分析"])

@router.get("/dashboard")
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: Dict = Depends(require_admin)
):
    """获取仪表板统计数据（管理员）"""
    analytics_service = AnalyticsService(db)
    stats = analytics_service.get_dashboard_stats()
    
    return create_success_response({
        "dashboard_stats": stats
    })

@router.get("/redemption-trends")
async def get_redemption_trends(
    days: int = Query(30, ge=1, le=365, description="统计天数"),
    db: Session = Depends(get_db),
    current_user: Dict = Depends(require_admin)
):
    """获取兑换趋势报告（管理员）"""
    analytics_service = AnalyticsService(db)
    trends = analytics_service.get_redemption_trends(days)
    
    return create_success_response({
        "redemption_trends": trends
    })

@router.get("/popular-products")
async def get_popular_products(
    limit: int = Query(10, ge=1, le=50, description="返回数量"),
    db: Session = Depends(get_db),
    current_user: Dict = Depends(require_admin)
):
    """获取热门产品报告（管理员）"""
    analytics_service = AnalyticsService(db)
    products = analytics_service.get_popular_products(limit)
    
    return create_success_response({
        "popular_products": products
    })

@router.get("/department-stats")
async def get_department_stats(
    db: Session = Depends(get_db),
    current_user: Dict = Depends(require_admin)
):
    """获取部门统计报告（管理员）"""
    analytics_service = AnalyticsService(db)
    stats = analytics_service.get_department_stats()
    
    return create_success_response({
        "department_stats": stats
    })

@router.get("/user-activity/{user_id}")
async def get_user_activity_report(
    user_id: str,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """获取用户活动报告"""
    # 用户只能查看自己的报告，管理员可以查看所有
    if current_user.get("role") != "admin" and current_user.get("user_id") != user_id:
        raise ErrorHandler.forbidden_error("只能查看自己的活动报告")
    
    analytics_service = AnalyticsService(db)
    report = analytics_service.get_user_activity_report(user_id)
    
    if not report:
        raise ErrorHandler.not_found_error("用户")
    
    return create_success_response({
        "user_activity_report": report
    })

@router.get("/my-activity")
async def get_my_activity_report(
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """获取当前用户活动报告"""
    analytics_service = AnalyticsService(db)
    report = analytics_service.get_user_activity_report(current_user["user_id"])
    
    return create_success_response({
        "my_activity_report": report
    })
