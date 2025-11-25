"""
路由模块初始化
"""

from . import (
    auth_routes,
    product_routes,
    user_routes,
    cart_routes,
    redemption_routes,
    report_routes
)

__all__ = [
    "auth_routes",
    "product_routes", 
    "user_routes",
    "cart_routes",
    "redemption_routes",
    "report_routes"
]
