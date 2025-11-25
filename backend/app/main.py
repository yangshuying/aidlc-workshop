"""
AWSomeShop Backend - FastAPI 主应用
"""

import os
from pathlib import Path
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from .config import settings
from .database import init_db
from .routes import (
    auth_routes,
    product_routes,
    user_routes,
    cart_routes,
    redemption_routes,
    report_routes
)

# 创建 FastAPI 应用
app = FastAPI(
    title=settings.app_name,
    version=settings.version,
    description="AWSomeShop 员工积分兑换系统后端 API",
    docs_url="/docs" if settings.debug else None,
    redoc_url="/redoc" if settings.debug else None
)

# 配置 CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册 API 路由 (优先级高于静态文件)
app.include_router(auth_routes.router, prefix="/api")
app.include_router(product_routes.router, prefix="/api")
app.include_router(user_routes.router, prefix="/api")
app.include_router(cart_routes.router, prefix="/api")
app.include_router(redemption_routes.router, prefix="/api")
app.include_router(report_routes.router, prefix="/api")

# 配置静态文件服务
static_dir = Path(__file__).parent.parent / "static"
if static_dir.exists():
    app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")

@app.on_event("startup")
async def startup_event():
    """应用启动事件"""
    print(f"🚀 启动 {settings.app_name}")
    print(f"📊 调试模式: {settings.debug}")
    print(f"🔐 使用模拟 Cognito: {settings.use_mock_cognito}")
    
    # 尝试初始化数据库，但不要因为失败而停止应用
    try:
        init_db()
        print("✅ 数据库初始化完成")
    except Exception as e:
        print(f"⚠️ 数据库初始化失败: {e}")
        print("应用将继续运行，但数据库功能可能不可用")

@app.get("/api")
async def api_root():
    """API 根路径"""
    return {
        "message": f"欢迎使用 {settings.app_name} API",
        "version": settings.version,
        "docs_url": "/docs" if settings.debug else "文档已禁用",
        "status": "运行中"
    }

@app.get("/api/health")
async def health_check():
    """健康检查"""
    return {
        "status": "healthy",
        "timestamp": "2024-01-01T00:00:00Z",
        "version": settings.version
    }

# SPA 路由处理 - 必须在最后定义
@app.get("/{full_path:path}")
async def serve_spa(request: Request, full_path: str):
    """
    处理 SPA 路由 - 对于非 API 路径返回 index.html
    """
    # 如果是 API 路径，返回 404
    if full_path.startswith("api"):
        raise HTTPException(status_code=404, detail="API endpoint not found")
    
    # 检查是否是静态资源
    static_file_path = static_dir / full_path
    if static_file_path.exists() and static_file_path.is_file():
        return FileResponse(static_file_path)
    
    # 对于所有其他路径，返回 index.html (SPA 路由)
    index_file = static_dir / "index.html"
    if index_file.exists():
        return FileResponse(index_file)
    
    # 如果没有前端文件，返回简单的 API 信息
    return {
        "message": f"{settings.app_name} API Server",
        "version": settings.version,
        "api_docs": "/docs" if settings.debug else "disabled"
    }

# 全局异常处理
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """HTTP 异常处理"""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "message": exc.detail,
            "status_code": exc.status_code
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """通用异常处理"""
    print(f"未处理的异常: {exc}")
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "message": "服务器内部错误",
            "status_code": 500
        }
    )
