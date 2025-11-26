"""
用户管理相关 API 路由
"""

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from typing import Optional, List, Dict
from sqlalchemy.orm import Session
from ..database import get_db
from ..services.employee_service import EmployeeService
from ..services.error_handler import create_success_response, ErrorHandler
from ..middleware.jwt_middleware import get_current_user, require_admin

router = APIRouter(prefix="/users", tags=["用户管理"])

class EmployeeCreate(BaseModel):
    email: str
    full_name: str
    department: str
    role: str = "employee"
    location: Optional[str] = None

class EmployeeUpdate(BaseModel):
    full_name: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = None

@router.get("/")
async def get_employees(
    department: Optional[str] = Query(None, description="部门"),
    role: Optional[str] = Query(None, description="角色"),
    status: str = Query("active", description="状态"),
    page: int = Query(1, ge=1, description="页码"),
    limit: int = Query(20, ge=1, le=100, description="每页数量"),
    db: Session = Depends(get_db),
    current_user: Dict = Depends(require_admin)
):
    """获取员工列表（管理员）"""
    skip = (page - 1) * limit
    employee_service = EmployeeService(db)
    
    # 获取员工列表
    employees = employee_service.get_employees(
        department=department,
        role=role,
        status=status,
        skip=skip,
        limit=limit
    )
    
    # 获取总数
    total = employee_service.count_employees(
        department=department,
        role=role,
        status=status
    )
    
    return create_success_response({
        "employees": [
            {
                "id": emp.id,
                "email": emp.email,
                "name": emp.full_name,  # 添加 name 字段
                "full_name": emp.full_name,
                "department": emp.department,
                "role": emp.role,
                "location": emp.location,
                "status": emp.status,
                "created_at": emp.created_at.isoformat()
            }
            for emp in employees
        ],
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total
        }
    })

@router.get("/profile")
async def get_current_user_profile(
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """获取当前用户资料"""
    user_id = current_user.get("user_id")
    employee_service = EmployeeService(db)
    
    employee = employee_service.get_employee_by_id(user_id)
    if not employee:
        raise ErrorHandler.not_found_error("用户")
    
    # 获取积分余额
    credit_balance = employee_service.get_employee_credit_balance(user_id)
    
    return create_success_response({
        "id": employee.id,
        "email": employee.email,
        "full_name": employee.full_name,
        "department": employee.department,
        "role": employee.role,
        "location": employee.location,
        "status": employee.status,
        "credit_balance": credit_balance,
        "created_at": employee.created_at.isoformat()
    })

@router.put("/profile")
async def update_current_user_profile(
    profile_data: dict,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """更新当前用户资料"""
    user_id = current_user.get("user_id")
    employee_service = EmployeeService(db)
    
    # 只允许更新特定字段
    allowed_fields = ["full_name", "location"]
    update_data = {k: v for k, v in profile_data.items() if k in allowed_fields}
    
    if not update_data:
        raise ErrorHandler.validation_error("没有可更新的字段")
    
    updated_employee = employee_service.update_employee(user_id, update_data)
    if not updated_employee:
        raise ErrorHandler.not_found_error("用户")
    
    return create_success_response({
        "message": "资料更新成功",
        "user": {
            "id": updated_employee.id,
            "email": updated_employee.email,
            "full_name": updated_employee.full_name,
            "department": updated_employee.department,
            "role": updated_employee.role,
            "location": updated_employee.location,
            "status": updated_employee.status
        }
    })
    
    return create_success_response({
        "employee": {
            "id": employee.id,
            "email": employee.email,
            "full_name": employee.full_name,
            "department": employee.department,
            "role": employee.role,
            "location": employee.location,
            "status": employee.status,
            "created_at": employee.created_at.isoformat(),
            "updated_at": employee.updated_at.isoformat(),
            "credit_balance": {
                "current_balance": credit_balance.current_balance if credit_balance else 0,
                "total_earned": credit_balance.total_earned if credit_balance else 0,
                "total_spent": credit_balance.total_spent if credit_balance else 0
            }
        }
    })

@router.post("/")
async def create_employee(
    employee_data: EmployeeCreate,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(require_admin)
):
    """创建员工（管理员）"""
    employee_service = EmployeeService(db)
    employee = employee_service.create_employee(employee_data.dict())
    
    return create_success_response({
        "employee": {
            "id": employee.id,
            "email": employee.email,
            "full_name": employee.full_name,
            "department": employee.department,
            "role": employee.role,
            "location": employee.location,
            "status": employee.status
        }
    }, "员工创建成功")

@router.put("/{user_id}")
async def update_employee(
    user_id: str,
    employee_data: EmployeeUpdate,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """更新员工信息"""
    employee_service = EmployeeService(db)
    
    # 用户只能更新自己的部分信息，管理员可以更新所有
    if current_user.get("role") != "admin":
        if current_user.get("user_id") != user_id:
            raise ErrorHandler.forbidden_error("只能更新自己的信息")
        
        # 普通用户不能更新状态
        if employee_data.status is not None:
            raise ErrorHandler.forbidden_error("无权更新状态")
    
    # 过滤掉 None 值
    update_data = {k: v for k, v in employee_data.dict().items() if v is not None}
    
    employee = employee_service.update_employee(user_id, update_data)
    if not employee:
        raise ErrorHandler.not_found_error("员工")
    
    return create_success_response({
        "employee": {
            "id": employee.id,
            "email": employee.email,
            "full_name": employee.full_name,
            "department": employee.department,
            "role": employee.role,
            "location": employee.location,
            "status": employee.status
        }
    }, "员工信息更新成功")

@router.delete("/{user_id}")
async def delete_employee(
    user_id: str,
    db: Session = Depends(get_db),
    current_user: Dict = Depends(require_admin)
):
    """删除员工（管理员）"""
    employee_service = EmployeeService(db)
    
    if not employee_service.delete_employee(user_id):
        raise ErrorHandler.not_found_error("员工")
    
    return create_success_response(message="员工删除成功")

@router.get("/departments/list")
async def get_departments(
    db: Session = Depends(get_db),
    current_user: Dict = Depends(get_current_user)
):
    """获取部门列表"""
    employee_service = EmployeeService(db)
    departments = employee_service.get_departments()
    
    return create_success_response({
        "departments": departments
    })
