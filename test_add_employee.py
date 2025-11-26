#!/usr/bin/env python3
"""
测试场景 1：正常添加员工
自动化测试脚本
"""

import requests
import json
import sys
from datetime import datetime

# 配置
BASE_URL = "http://127.0.0.1:8000"
ADMIN_EMAIL = "admin@awsomeshop.com"
ADMIN_PASSWORD = "password123"

# 测试数据
TEST_EMPLOYEE = {
    "email": f"test-{datetime.now().strftime('%Y%m%d%H%M%S')}@example.com",
    "full_name": "测试员工",
    "department": "Engineering",
    "role": "employee",
    "location": "Beijing"
}

def print_step(step_num, description):
    """打印测试步骤"""
    print(f"\n{'='*60}")
    print(f"步骤 {step_num}: {description}")
    print('='*60)

def print_result(success, message):
    """打印测试结果"""
    status = "✅ 成功" if success else "❌ 失败"
    print(f"{status}: {message}")

def test_add_employee():
    """执行添加员工测试"""
    
    # 步骤 1: 管理员登录
    print_step(1, "管理员登录系统")
    try:
        login_response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={
                "email": ADMIN_EMAIL,
                "password": ADMIN_PASSWORD
            }
        )
        
        if login_response.status_code != 200:
            print_result(False, f"登录失败: {login_response.text}")
            return False
        
        login_data = login_response.json()
        if not login_data.get("success"):
            print_result(False, f"登录失败: {login_data.get('message')}")
            return False
        
        access_token = login_data["data"]["access_token"]
        print_result(True, f"管理员登录成功，获取到 Token")
        
    except Exception as e:
        print_result(False, f"登录异常: {str(e)}")
        return False
    
    # 步骤 2: 获取当前员工列表（用于后续验证）
    print_step(2, "获取当前员工列表")
    try:
        headers = {"Authorization": f"Bearer {access_token}"}
        list_response = requests.get(f"{BASE_URL}/api/users/", headers=headers)
        
        if list_response.status_code != 200:
            print_result(False, f"获取员工列表失败: {list_response.text}")
            return False
        
        list_data = list_response.json()
        initial_count = len(list_data.get("data", {}).get("employees", []))
        print_result(True, f"当前员工数量: {initial_count}")
        
    except Exception as e:
        print_result(False, f"获取员工列表异常: {str(e)}")
        return False
    
    # 步骤 3: 创建新员工
    print_step(3, "创建新员工")
    print(f"员工信息:")
    print(f"  - 姓名: {TEST_EMPLOYEE['full_name']}")
    print(f"  - 邮箱: {TEST_EMPLOYEE['email']}")
    print(f"  - 部门: {TEST_EMPLOYEE['department']}")
    print(f"  - 角色: {TEST_EMPLOYEE['role']}")
    print(f"  - 工作地点: {TEST_EMPLOYEE['location']}")
    
    try:
        create_response = requests.post(
            f"{BASE_URL}/api/users/",
            headers=headers,
            json=TEST_EMPLOYEE
        )
        
        if create_response.status_code != 200:
            print_result(False, f"创建员工失败 (HTTP {create_response.status_code}): {create_response.text}")
            return False
        
        create_data = create_response.json()
        if not create_data.get("success"):
            print_result(False, f"创建员工失败: {create_data.get('message')}")
            return False
        
        created_employee = create_data["data"]["employee"]
        print_result(True, f"员工创建成功")
        print(f"  - ID: {created_employee['id']}")
        print(f"  - 状态: {created_employee['status']}")
        
    except Exception as e:
        print_result(False, f"创建员工异常: {str(e)}")
        return False
    
    # 步骤 4: 验证员工出现在列表中
    print_step(4, "验证新员工出现在列表中")
    try:
        list_response = requests.get(f"{BASE_URL}/api/users/", headers=headers)
        
        if list_response.status_code != 200:
            print_result(False, f"获取员工列表失败: {list_response.text}")
            return False
        
        list_data = list_response.json()
        employees = list_data.get("data", {}).get("employees", [])
        new_count = len(employees)
        
        # 验证员工数量增加
        if new_count != initial_count + 1:
            print_result(False, f"员工数量不正确: 期望 {initial_count + 1}, 实际 {new_count}")
            return False
        
        # 验证新员工在列表中
        found = False
        for emp in employees:
            if emp["email"] == TEST_EMPLOYEE["email"]:
                found = True
                print_result(True, f"新员工已出现在列表中")
                print(f"  - 姓名: {emp['full_name']}")
                print(f"  - 邮箱: {emp['email']}")
                print(f"  - 部门: {emp['department']}")
                print(f"  - 角色: {emp['role']}")
                print(f"  - 工作地点: {emp.get('location', 'N/A')}")
                print(f"  - 状态: {emp['status']}")
                break
        
        if not found:
            print_result(False, "新员工未在列表中找到")
            return False
        
    except Exception as e:
        print_result(False, f"验证员工列表异常: {str(e)}")
        return False
    
    # 步骤 5: 验证新员工可以登录
    print_step(5, "验证新员工可以使用初始密码登录")
    try:
        employee_login_response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={
                "email": TEST_EMPLOYEE["email"],
                "password": "password123"
            }
        )
        
        if employee_login_response.status_code != 200:
            print_result(False, f"新员工登录失败: {employee_login_response.text}")
            return False
        
        employee_login_data = employee_login_response.json()
        if not employee_login_data.get("success"):
            print_result(False, f"新员工登录失败: {employee_login_data.get('message')}")
            return False
        
        print_result(True, "新员工登录成功")
        
        # 验证积分余额
        employee_token = employee_login_data["data"]["access_token"]
        employee_headers = {"Authorization": f"Bearer {employee_token}"}
        
        balance_response = requests.get(
            f"{BASE_URL}/api/redemptions/credits/balance",
            headers=employee_headers
        )
        
        if balance_response.status_code == 200:
            balance_data = balance_response.json()
            if balance_data.get("success"):
                balance = balance_data["data"]
                print(f"  - 当前余额: {balance.get('current_balance', 0)} 积分")
                print(f"  - 总获得: {balance.get('total_earned', 0)} 积分")
                print(f"  - 总消费: {balance.get('total_spent', 0)} 积分")
                
                if balance.get('current_balance') == 100:
                    print_result(True, "初始积分正确 (100 分)")
                else:
                    print_result(False, f"初始积分不正确: 期望 100, 实际 {balance.get('current_balance')}")
        
    except Exception as e:
        print_result(False, f"验证新员工登录异常: {str(e)}")
        return False
    
    return True

if __name__ == "__main__":
    print("\n" + "="*60)
    print("测试场景 1：正常添加员工")
    print("="*60)
    
    success = test_add_employee()
    
    print("\n" + "="*60)
    if success:
        print("✅ 所有测试通过！")
        print("="*60)
        sys.exit(0)
    else:
        print("❌ 测试失败！")
        print("="*60)
        sys.exit(1)
