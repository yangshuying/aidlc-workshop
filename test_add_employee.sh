#!/bin/bash

# 测试场景 1：正常添加员工
# 自动化测试脚本

BASE_URL="http://127.0.0.1:8000"
ADMIN_EMAIL="admin@awsomeshop.com"
ADMIN_PASSWORD="password123"

# 使用唯一的测试邮箱（使用真实域名格式 + 随机数）
RANDOM_NUM=$RANDOM
TEST_EMAIL="testemployee${RANDOM_NUM}@gmail.com"

echo "============================================================"
echo "测试场景 1：正常添加员工"
echo "============================================================"

# 步骤 1: 管理员登录
echo ""
echo "============================================================"
echo "步骤 1: 管理员登录系统"
echo "============================================================"

LOGIN_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"${ADMIN_EMAIL}\",\"password\":\"${ADMIN_PASSWORD}\"}")

echo "登录响应: ${LOGIN_RESPONSE}"

# 提取 access_token
ACCESS_TOKEN=$(echo "${LOGIN_RESPONSE}" | grep -o '"access_token":"[^"]*"' | cut -d'"' -f4)

if [ -z "$ACCESS_TOKEN" ]; then
    echo "❌ 失败: 无法获取 access token"
    exit 1
fi

echo "✅ 成功: 管理员登录成功"
echo "Token: ${ACCESS_TOKEN:0:50}..."

# 步骤 2: 获取当前员工列表
echo ""
echo "============================================================"
echo "步骤 2: 获取当前员工列表"
echo "============================================================"

LIST_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/users/" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")

echo "员工列表响应: ${LIST_RESPONSE}"

INITIAL_COUNT=$(echo "${LIST_RESPONSE}" | grep -o '"email"' | wc -l)
echo "✅ 成功: 当前员工数量: ${INITIAL_COUNT}"

# 步骤 3: 创建新员工
echo ""
echo "============================================================"
echo "步骤 3: 创建新员工"
echo "============================================================"
echo "员工信息:"
echo "  - 姓名: 测试员工"
echo "  - 邮箱: ${TEST_EMAIL}"
echo "  - 部门: Engineering"
echo "  - 角色: employee"
echo "  - 工作地点: Beijing"

CREATE_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/users/" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"${TEST_EMAIL}\",\"full_name\":\"测试员工\",\"department\":\"Engineering\",\"role\":\"employee\",\"location\":\"Beijing\"}")

echo "创建响应: ${CREATE_RESPONSE}"

# 检查是否成功
if echo "${CREATE_RESPONSE}" | grep -q '"success":true'; then
    echo "✅ 成功: 员工创建成功"
    
    # 提取员工 ID
    EMPLOYEE_ID=$(echo "${CREATE_RESPONSE}" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
    echo "  - ID: ${EMPLOYEE_ID}"
else
    echo "❌ 失败: 员工创建失败"
    echo "响应: ${CREATE_RESPONSE}"
    exit 1
fi

# 步骤 4: 验证员工出现在列表中
echo ""
echo "============================================================"
echo "步骤 4: 验证新员工出现在列表中"
echo "============================================================"

sleep 1  # 等待数据库更新

LIST_RESPONSE_AFTER=$(curl -s -X GET "${BASE_URL}/api/users/?limit=100" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")

NEW_COUNT=$(echo "${LIST_RESPONSE_AFTER}" | grep -o '"email"' | wc -l)
echo "更新后员工数量: ${NEW_COUNT}"

# 验证员工数量增加
if [ "$NEW_COUNT" -eq "$((INITIAL_COUNT + 1))" ]; then
    echo "✅ 成功: 员工数量正确增加"
else
    echo "❌ 失败: 员工数量不正确 (期望: $((INITIAL_COUNT + 1)), 实际: ${NEW_COUNT})"
fi

# 验证新员工在列表中
if echo "${LIST_RESPONSE_AFTER}" | grep -q "${TEST_EMAIL}"; then
    echo "✅ 成功: 新员工已出现在列表中"
else
    echo "❌ 失败: 新员工未在列表中找到"
    exit 1
fi

# 步骤 5: 验证新员工可以登录
echo ""
echo "============================================================"
echo "步骤 5: 验证新员工可以使用初始密码登录"
echo "============================================================"

EMPLOYEE_LOGIN_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"${TEST_EMAIL}\",\"password\":\"password123\"}")

echo "新员工登录响应: ${EMPLOYEE_LOGIN_RESPONSE}"

if echo "${EMPLOYEE_LOGIN_RESPONSE}" | grep -q '"success":true'; then
    echo "✅ 成功: 新员工登录成功"
    
    # 提取新员工的 token
    EMPLOYEE_TOKEN=$(echo "${EMPLOYEE_LOGIN_RESPONSE}" | grep -o '"access_token":"[^"]*"' | cut -d'"' -f4)
    
    # 验证积分余额
    BALANCE_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/redemptions/credits/balance" \
      -H "Authorization: Bearer ${EMPLOYEE_TOKEN}")
    
    echo "积分余额响应: ${BALANCE_RESPONSE}"
    
    # 检查初始积分
    CURRENT_BALANCE=$(echo "${BALANCE_RESPONSE}" | grep -o '"current_balance":[0-9]*' | cut -d':' -f2)
    TOTAL_EARNED=$(echo "${BALANCE_RESPONSE}" | grep -o '"total_earned":[0-9]*' | cut -d':' -f2)
    
    echo "  - 当前余额: ${CURRENT_BALANCE} 积分"
    echo "  - 总获得: ${TOTAL_EARNED} 积分"
    
    if [ "$CURRENT_BALANCE" = "100" ] && [ "$TOTAL_EARNED" = "100" ]; then
        echo "✅ 成功: 初始积分正确 (100 分)"
    else
        echo "❌ 失败: 初始积分不正确 (期望: 100, 实际: ${CURRENT_BALANCE})"
        echo "完整响应: ${BALANCE_RESPONSE}"
        exit 1
    fi
else
    echo "❌ 失败: 新员工登录失败"
    exit 1
fi

# 总结
echo ""
echo "============================================================"
echo "✅ 所有测试通过！"
echo "============================================================"
echo ""
echo "测试总结:"
echo "  - 管理员登录: ✅"
echo "  - 创建员工: ✅"
echo "  - 员工出现在列表: ✅"
echo "  - 新员工登录: ✅"
echo "  - 初始积分验证: ✅"
echo ""
echo "测试员工信息:"
echo "  - 邮箱: ${TEST_EMAIL}"
echo "  - 密码: password123"
echo "  - 初始积分: 100"
echo ""

exit 0
