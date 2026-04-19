#!/usr/bin/env node

/**
 * 员工页面自动化测试脚本
 * 测试员工管理相关的所有 API 接口和业务逻辑
 *
 * 运行方式：
 *   node test-employee.js
 *
 * 前置条件：
 *   - C++ 后端运行在 http://127.0.0.1:8001
 *   - 数据库中存在 admin@awsomeshop.com / password123
 */

const BASE_URL = 'http://127.0.0.1:8002'

// ─── 测试框架 ────────────────────────────────────────────────────────────────

class Tester {
  constructor() {
    this.results = []
    this.adminToken = null
    this.employeeToken = null
    this.createdEmployeeId = null
  }

  async test(name, fn) {
    try {
      const result = await fn()
      this.results.push({ name, success: true, result })
      console.log(`  ✅ ${name}`)
      return result
    } catch (err) {
      this.results.push({ name, success: false, error: err.message })
      console.log(`  ❌ ${name}: ${err.message}`)
      return null
    }
  }

  assert(condition, message) {
    if (!condition) throw new Error(message)
  }

  assertEqual(actual, expected, label = '') {
    if (actual !== expected) {
      throw new Error(`${label} 期望 ${JSON.stringify(expected)}，实际 ${JSON.stringify(actual)}`)
    }
  }

  assertContains(obj, keys, label = '') {
    for (const key of keys) {
      if (!(key in obj)) throw new Error(`${label} 缺少字段: ${key}`)
    }
  }

  summary() {
    const total = this.results.length
    const passed = this.results.filter(r => r.success).length
    const failed = total - passed
    console.log('\n' + '═'.repeat(60))
    console.log('📊 测试结果汇总')
    console.log('═'.repeat(60))
    console.log(`总计: ${total}  ✅ 通过: ${passed}  ❌ 失败: ${failed}`)
    console.log(`成功率: ${((passed / total) * 100).toFixed(1)}%`)
    if (failed > 0) {
      console.log('\n失败详情:')
      this.results.filter(r => !r.success).forEach(r => {
        console.log(`  • ${r.name}: ${r.error}`)
      })
    }
    return failed === 0
  }
}

// ─── HTTP 工具 ───────────────────────────────────────────────────────────────

async function request(method, path, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const opts = { method, headers, signal: AbortSignal.timeout(5000) }
  if (body) opts.body = JSON.stringify(body)

  const res = await fetch(`${BASE_URL}${path}`, opts)
  const json = await res.json()
  return { status: res.status, ...json }
}

const get  = (path, token)       => request('GET',    path, null, token)
const post = (path, body, token) => request('POST',   path, body, token)
const put  = (path, body, token) => request('PUT',    path, body, token)
const del  = (path, token)       => request('DELETE', path, null, token)

// ─── 测试套件 ────────────────────────────────────────────────────────────────

const t = new Tester()

// ── 1. 认证 ──────────────────────────────────────────────────────────────────
async function testAuth() {
  console.log('\n🔐 1. 认证测试')

  await t.test('管理员登录', async () => {
    const res = await post('/api/auth/login', {
      email: 'admin@awsomeshop.com',
      password: 'password123'
    })
    t.assert(res.success, `登录失败: ${res.message}`)
    t.assert(res.data?.access_token, '未返回 access_token')
    t.assert(res.data?.user?.role === 'admin', `角色应为 admin，实际: ${res.data?.user?.role}`)
    t.adminToken = res.data.access_token
    return `token 获取成功，用户: ${res.data.user.name}`
  })

  await t.test('员工登录', async () => {
    const res = await post('/api/auth/login', {
      email: 'employee@awsomeshop.com',
      password: 'password123'
    })
    t.assert(res.success, `登录失败: ${res.message}`)
    t.assert(res.data?.user?.role === 'employee', `角色应为 employee，实际: ${res.data?.user?.role}`)
    t.employeeToken = res.data.access_token
    return `员工 token 获取成功`
  })

  await t.test('无效密码登录被拒绝', async () => {
    const res = await post('/api/auth/login', {
      email: 'admin@awsomeshop.com',
      password: 'wrongpassword'
    })
    t.assert(!res.success, '应该返回失败')
    t.assertEqual(res.status, 401, 'HTTP 状态码')
    return '正确返回 401'
  })

  await t.test('获取当前用户信息 (GET /api/auth/me)', async () => {
    const res = await get('/api/auth/me', t.adminToken)
    t.assert(res.success, res.message)
    t.assertContains(res.data, ['user'], '/api/auth/me 响应')
    t.assertContains(res.data.user, ['id', 'email', 'name', 'role'], 'user 对象')
    return `当前用户: ${res.data.user.name} (${res.data.user.role})`
  })

  await t.test('未认证请求被拒绝', async () => {
    const res = await get('/api/auth/me', null)
    t.assert(!res.success, '应该返回失败')
    t.assertEqual(res.status, 401, 'HTTP 状态码')
    return '正确返回 401'
  })
}

// ── 2. 员工列表 ───────────────────────────────────────────────────────────────
async function testEmployeeList() {
  console.log('\n👥 2. 员工列表测试')

  await t.test('管理员获取员工列表 (GET /api/users)', async () => {
    const res = await get('/api/users', t.adminToken)
    t.assert(res.success, res.message)
    t.assert(Array.isArray(res.data.employees), 'employees 应为数组')
    t.assert(res.data.employees.length > 0, '员工列表不应为空')
    t.assertContains(res.data, ['employees', 'pagination'], '响应结构')
    const emp = res.data.employees[0]
    t.assertContains(emp, ['id', 'email', 'name', 'department', 'role', 'status'], '员工字段')
    return `共 ${res.data.employees.length} 名员工`
  })

  await t.test('员工无权访问员工列表', async () => {
    const res = await get('/api/users', t.employeeToken)
    t.assert(!res.success, '普通员工不应能访问员工列表')
    t.assertEqual(res.status, 403, 'HTTP 状态码')
    return '正确返回 403'
  })

  await t.test('未认证无法访问员工列表', async () => {
    const res = await get('/api/users', null)
    t.assert(!res.success, '未认证不应能访问')
    t.assertEqual(res.status, 401, 'HTTP 状态码')
    return '正确返回 401'
  })

  await t.test('按部门过滤员工列表', async () => {
    const res = await get('/api/users?department=Engineering', t.adminToken)
    t.assert(res.success, res.message)
    t.assert(Array.isArray(res.data.employees), 'employees 应为数组')
    const allEngineering = res.data.employees.every(e => e.department === 'Engineering')
    t.assert(allEngineering, '所有员工应属于 Engineering 部门')
    return `Engineering 部门员工: ${res.data.employees.length} 名`
  })

  await t.test('分页参数生效', async () => {
    const res = await get('/api/users?page=1&limit=3', t.adminToken)
    t.assert(res.success, res.message)
    t.assert(res.data.employees.length <= 3, `每页最多 3 条，实际: ${res.data.employees.length}`)
    t.assertEqual(res.data.pagination.limit, 3, 'pagination.limit')
    return `第 1 页，每页 3 条，实际返回 ${res.data.employees.length} 条`
  })
}

// ── 3. 员工个人资料 ───────────────────────────────────────────────────────────
async function testEmployeeProfile() {
  console.log('\n👤 3. 员工个人资料测试')

  await t.test('获取个人资料 (GET /api/users/profile)', async () => {
    const res = await get('/api/users/profile', t.adminToken)
    t.assert(res.success, res.message)
    t.assertContains(res.data, ['user'], '响应结构应包含 user 包装')
    t.assertContains(res.data.user, ['id', 'email', 'name', 'department', 'role', 'credit_balance'], 'user 字段')
    t.assert(typeof res.data.user.credit_balance === 'number', 'credit_balance 应为数字')
    return `积分余额: ${res.data.user.credit_balance}`
  })

  await t.test('员工获取自己的资料', async () => {
    const res = await get('/api/users/profile', t.employeeToken)
    t.assert(res.success, res.message)
    t.assert(res.data.user.role === 'employee', '角色应为 employee')
    return `员工资料获取成功: ${res.data.user.email}`
  })

  await t.test('更新个人资料 (PUT /api/users/profile)', async () => {
    const res = await put('/api/users/profile', { location: 'Shanghai' }, t.adminToken)
    t.assert(res.success, res.message)
    return '资料更新成功'
  })

  await t.test('获取部门列表 (GET /api/users/departments/list)', async () => {
    const res = await get('/api/users/departments/list', t.adminToken)
    t.assert(res.success, res.message)
    t.assert(Array.isArray(res.data.departments), 'departments 应为数组')
    t.assert(res.data.departments.length > 0, '部门列表不应为空')
    return `部门列表: ${res.data.departments.join(', ')}`
  })
}

// ── 4. 创建员工 ───────────────────────────────────────────────────────────────
async function testCreateEmployee() {
  console.log('\n➕ 4. 创建员工测试')

  await t.test('管理员创建新员工 (POST /api/users)', async () => {
    const timestamp = Date.now()
    const res = await post('/api/users', {
      email: `test_emp_${timestamp}@awsomeshop.com`,
      full_name: `测试员工_${timestamp}`,
      department: 'Engineering',
      role: 'employee',
      location: 'Beijing'
    }, t.adminToken)
    t.assert(res.success, res.message)
    t.assertContains(res.data, ['employee'], '响应应包含 employee')
    t.assert(res.data.employee.id, '应返回新员工 ID')
    t.createdEmployeeId = res.data.employee.id
    return `新员工 ID: ${t.createdEmployeeId}`
  })

  await t.test('普通员工无权创建员工', async () => {
    const res = await post('/api/users', {
      email: 'unauthorized@test.com',
      full_name: '未授权测试',
      department: 'Engineering',
      role: 'employee'
    }, t.employeeToken)
    t.assert(!res.success, '普通员工不应能创建员工')
    t.assertEqual(res.status, 403, 'HTTP 状态码')
    return '正确返回 403'
  })

  await t.test('缺少必填字段时创建失败', async () => {
    const res = await post('/api/users', {
      email: 'incomplete@test.com'
      // 缺少 full_name, department
    }, t.adminToken)
    // 应该失败（数据库约束或业务校验）
    t.assert(!res.success || res.status >= 400, '缺少必填字段应返回错误')
    return '缺少字段时正确返回错误'
  })
}

// ── 5. 更新员工 ───────────────────────────────────────────────────────────────
async function testUpdateEmployee() {
  console.log('\n✏️  5. 更新员工测试')

  await t.test('管理员更新员工信息 (PUT /api/users/{id})', async () => {
    if (!t.createdEmployeeId) {
      throw new Error('依赖创建员工测试，跳过')
    }
    const res = await put(`/api/users/${t.createdEmployeeId}`, {
      department: 'Marketing',
      location: 'Shanghai',
      status: 'active'
    }, t.adminToken)
    t.assert(res.success, res.message)
    return `员工 ${t.createdEmployeeId} 更新成功`
  })

  await t.test('更新不存在的员工返回 404', async () => {
    const res = await put('/api/users/nonexistent-id-12345', {
      department: 'Marketing'
    }, t.adminToken)
    t.assert(!res.success, '应该返回失败')
    t.assertEqual(res.status, 404, 'HTTP 状态码')
    return '正确返回 404'
  })

  await t.test('员工只能更新自己的信息', async () => {
    // 员工尝试更新管理员账户
    const adminRes = await get('/api/auth/me', t.adminToken)
    const adminId = adminRes.data?.user?.id
    if (!adminId) throw new Error('无法获取管理员 ID')

    const res = await put(`/api/users/${adminId}`, {
      department: 'Sales'
    }, t.employeeToken)
    t.assert(!res.success, '员工不应能修改其他人信息')
    t.assertEqual(res.status, 403, 'HTTP 状态码')
    return '正确返回 403'
  })
}

// ── 6. 积分管理 ───────────────────────────────────────────────────────────────
async function testCreditManagement() {
  console.log('\n💰 6. 积分管理测试')

  await t.test('获取积分余额 (GET /api/redemptions/credits/balance)', async () => {
    const res = await get('/api/redemptions/credits/balance', t.adminToken)
    t.assert(res.success, res.message)
    t.assertContains(res.data, ['credit_summary'], '响应结构')
    t.assertContains(res.data.credit_summary, ['current_balance', 'total_earned', 'total_spent'], 'credit_summary 字段')
    t.assert(typeof res.data.credit_summary.current_balance === 'number', 'current_balance 应为数字')
    return `当前积分: ${res.data.credit_summary.current_balance}`
  })

  await t.test('积分余额与 /api/users/profile 一致', async () => {
    const [balanceRes, profileRes] = await Promise.all([
      get('/api/redemptions/credits/balance', t.adminToken),
      get('/api/users/profile', t.adminToken)
    ])
    t.assert(balanceRes.success && profileRes.success, '两个接口都应成功')
    const balanceFromCredit = balanceRes.data.credit_summary.current_balance
    const balanceFromProfile = profileRes.data.user.credit_balance
    t.assertEqual(balanceFromCredit, balanceFromProfile, '两个接口的积分余额')
    return `积分一致: ${balanceFromCredit}`
  })

  await t.test('获取积分交易记录 (GET /api/redemptions/credits/transactions)', async () => {
    const res = await get('/api/redemptions/credits/transactions', t.adminToken)
    t.assert(res.success, res.message)
    t.assert(Array.isArray(res.data.transactions), 'transactions 应为数组')
    t.assertContains(res.data, ['transactions', 'pagination'], '响应结构')
    return `共 ${res.data.transactions.length} 条交易记录`
  })

  await t.test('管理员调整员工积分 (POST /api/redemptions/credits/adjust)', async () => {
    if (!t.createdEmployeeId) throw new Error('依赖创建员工测试，跳过')
    const res = await post('/api/redemptions/credits/adjust', {
      user_id: t.createdEmployeeId,
      amount: 100,
      reason: '自动化测试：积分奖励'
    }, t.adminToken)
    t.assert(res.success, res.message)
    t.assertContains(res.data, ['transaction'], '响应应包含 transaction')
    t.assertEqual(res.data.transaction.amount, 100, 'amount')
    return `积分调整成功，新余额: ${res.data.transaction.balance_after}`
  })

  await t.test('普通员工无权调整积分', async () => {
    const res = await post('/api/redemptions/credits/adjust', {
      user_id: t.createdEmployeeId || 'any-id',
      amount: 100,
      reason: '未授权调整'
    }, t.employeeToken)
    t.assert(!res.success, '普通员工不应能调整积分')
    t.assertEqual(res.status, 403, 'HTTP 状态码')
    return '正确返回 403'
  })
}

// ── 7. 购物车积分校验 ─────────────────────────────────────────────────────────
async function testCartCreditValidation() {
  console.log('\n🛒 7. 购物车积分校验测试')

  let adminBalance = 0

  await t.test('获取管理员当前积分余额', async () => {
    const res = await get('/api/redemptions/credits/balance', t.adminToken)
    t.assert(res.success, res.message)
    adminBalance = res.data.credit_summary.current_balance
    t.assert(adminBalance > 0, `积分余额应大于 0，实际: ${adminBalance}`)
    return `当前积分: ${adminBalance}`
  })

  await t.test('添加商品到购物车', async () => {
    // 先清空购物车
    await del('/api/cart', t.adminToken)
    const res = await post('/api/cart/items', {
      product_id: 'prod-002',  // Coffee Mug, 15 积分
      quantity: 1
    }, t.adminToken)
    t.assert(res.success, res.message)
    return '添加 Coffee Mug (15积分) 成功'
  })

  await t.test('购物车总积分 ≤ 余额时可以结账', async () => {
    const cartRes = await get('/api/cart', t.adminToken)
    t.assert(cartRes.success, cartRes.message)
    const totalPoints = cartRes.data.summary.total_points
    t.assert(totalPoints <= adminBalance, `购物车 ${totalPoints} 积分应 ≤ 余额 ${adminBalance}`)
    return `购物车 ${totalPoints} 积分 ≤ 余额 ${adminBalance}，可以结账`
  })

  await t.test('积分不足时兑换被拒绝', async () => {
    // 先清空购物车，添加超出余额的商品
    await del('/api/cart', t.adminToken)
    // 添加大量商品使总积分超出余额
    const quantity = Math.ceil(adminBalance / 15) + 10  // 确保超出余额
    await post('/api/cart/items', {
      product_id: 'prod-002',
      quantity: Math.min(quantity, 99)  // 不超过库存
    }, t.adminToken)

    const cartRes = await get('/api/cart', t.adminToken)
    const totalPoints = cartRes.data.summary.total_points

    if (totalPoints > adminBalance) {
      const res = await post('/api/redemptions', {}, t.adminToken)
      t.assert(!res.success, '积分不足时应拒绝兑换')
      return `积分不足 (需要 ${totalPoints}，余额 ${adminBalance})，正确拒绝`
    } else {
      return `库存限制，无法测试积分不足场景（跳过）`
    }
  })

  // 恢复购物车到正常状态
  await del('/api/cart', t.adminToken)
  await post('/api/cart/items', { product_id: 'prod-002', quantity: 1 }, t.adminToken)
}

// ── 8. 删除员工 ───────────────────────────────────────────────────────────────
async function testDeleteEmployee() {
  console.log('\n🗑️  8. 删除员工测试')

  await t.test('管理员软删除员工 (DELETE /api/users/{id})', async () => {
    if (!t.createdEmployeeId) throw new Error('依赖创建员工测试，跳过')
    const res = await del(`/api/users/${t.createdEmployeeId}`, t.adminToken)
    t.assert(res.success, res.message)
    return `员工 ${t.createdEmployeeId} 已软删除`
  })

  await t.test('删除后员工状态变为 inactive', async () => {
    if (!t.createdEmployeeId) throw new Error('依赖创建员工测试，跳过')
    // 用管理员查询，inactive 员工不在默认列表中
    const res = await get('/api/users?status=inactive', t.adminToken)
    t.assert(res.success, res.message)
    const found = res.data.employees.some(e => e.id === t.createdEmployeeId)
    t.assert(found, '被删除的员工应出现在 inactive 列表中')
    return '员工状态已变为 inactive'
  })

  await t.test('普通员工无权删除员工', async () => {
    const res = await del('/api/users/some-employee-id', t.employeeToken)
    t.assert(!res.success, '普通员工不应能删除员工')
    t.assertEqual(res.status, 403, 'HTTP 状态码')
    return '正确返回 403'
  })
}

// ─── 主入口 ──────────────────────────────────────────────────────────────────

async function main() {
  console.log('═'.repeat(60))
  console.log('🧪 AWSomeShop 员工页面自动化测试')
  console.log(`📡 后端地址: ${BASE_URL}`)
  console.log('═'.repeat(60))

  // 检查后端是否可达
  try {
    const health = await get('/api/health')
    if (!health.success) throw new Error('health check failed')
    console.log(`\n✅ 后端健康检查通过 (version: ${health.data?.version})`)
  } catch (err) {
    console.error(`\n❌ 无法连接后端 ${BASE_URL}，请先启动 C++ 后端`)
    console.error('   cd cpp-backend && ./build/awsomeshop-server')
    process.exit(1)
  }

  await testAuth()
  await testEmployeeList()
  await testEmployeeProfile()
  await testCreateEmployee()
  await testUpdateEmployee()
  await testCreditManagement()
  await testCartCreditValidation()
  await testDeleteEmployee()

  const ok = t.summary()
  console.log(ok ? '\n🎉 所有测试通过！' : '\n⚠️  存在失败的测试，请检查。')
  process.exit(ok ? 0 : 1)
}

main().catch(err => {
  console.error('测试运行异常:', err)
  process.exit(1)
})
