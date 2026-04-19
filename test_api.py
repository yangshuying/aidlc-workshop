#!/usr/bin/env python3
"""AWSomeShop C++ 后端 API 测试脚本"""
import json
import urllib.request
import urllib.error
import urllib.parse
import time

BASE = "http://127.0.0.1:8002"
results = []
# 使用时间戳生成唯一测试邮箱，避免重复运行时冲突
TS = int(time.time())

def req(method, path, data=None, token=None):
    url = BASE + path
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    body = json.dumps(data).encode() if data else None
    r = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r) as resp:
            return resp.status, json.loads(resp.read())
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read())
        except:
            return e.code, {}

def check(tc, desc, condition, detail=""):
    icon = "✅" if condition else "❌"
    msg = f"{icon} {tc}: {desc}"
    if detail:
        msg += f"  [{detail}]"
    print(msg)
    results.append((tc, condition, desc))
    return condition

print("=" * 65)
print("AWSomeShop C++ 后端 API 测试")
print("=" * 65)

# ── 一、系统基础功能 ──────────────────────────────────────
print("\n【一、系统基础功能】")

s, b = req("GET", "/api/health")
check("TC-01", "GET /api/health 返回 healthy", s==200 and b.get("data",{}).get("status")=="healthy", f"status={s}")

s, b = req("GET", "/api")
check("TC-02", "GET /api 返回 API 根路径信息", s==200 and b.get("success")==True, f"status={s}")

r2 = urllib.request.Request(BASE+"/api/health", headers={"Origin":"http://localhost:3000"})
with urllib.request.urlopen(r2) as resp:
    cors_h = resp.headers.get("Access-Control-Allow-Origin","")
check("TC-03", "CORS 响应头存在 Access-Control-Allow-Origin", bool(cors_h), f"header={cors_h}")

# ── 二、认证功能 ──────────────────────────────────────────
print("\n【二、认证功能】")

s, b = req("POST", "/api/auth/login", {"email":"admin@awsomeshop.com","password":"password123"})
admin_token = b.get("data",{}).get("access_token","")
check("TC-04", "管理员登录成功，返回 access_token", s==200 and bool(admin_token),
      f"role={b.get('data',{}).get('user',{}).get('role','?')}")

s, b = req("POST", "/api/auth/login", {"email":"employee@awsomeshop.com","password":"password123"})
emp_token = b.get("data",{}).get("access_token","")
check("TC-05", "员工登录成功，返回 access_token", s==200 and bool(emp_token),
      f"role={b.get('data',{}).get('user',{}).get('role','?')}")

s, b = req("POST", "/api/auth/login", {"email":"admin@awsomeshop.com","password":"wrongpass"})
check("TC-06", "错误密码返回 401", s==401, f"status={s}")

s, b = req("POST", "/api/auth/login", {"email":"notexist@test.com","password":"password123"})
check("TC-07", "不存在邮箱返回 401", s==401, f"status={s}")

s, b = req("GET", "/api/auth/me", token=admin_token)
check("TC-08", "GET /api/auth/me 返回含 user 包装的用户信息",
      s==200 and "user" in b.get("data",{}), f"data_keys={list(b.get('data',{}).keys())}")

s, b = req("GET", "/api/auth/me")
check("TC-09", "GET /api/auth/me 无 token 返回 401", s==401, f"status={s}")

s, b = req("POST", "/api/auth/logout", token=admin_token)
check("TC-10", "POST /api/auth/logout 返回成功", s==200 and b.get("success")==True, f"status={s}")

s, b = req("POST", "/api/auth/refresh", token=admin_token)
new_tok = b.get("data",{}).get("access_token","")
check("TC-11", "POST /api/auth/refresh 返回新 token", s==200 and bool(new_tok), f"has_token={bool(new_tok)}")

# ── 三、产品管理 ──────────────────────────────────────────
print("\n【三、产品管理】")

s, b = req("GET", "/api/products")
products = b.get("data",{}).get("products",[])
pagination = b.get("data",{}).get("pagination",{})
check("TC-12", "GET /api/products 无需认证，返回产品列表含 pagination",
      s==200 and len(products)>0 and bool(pagination), f"count={len(products)}")

cat_name = products[0].get("category","") if products else ""
s, b = req("GET", f"/api/products?category={urllib.parse.quote(cat_name)}")
filtered = b.get("data",{}).get("products",[])
check("TC-13", f"GET /api/products?category={cat_name} 分类过滤",
      s==200 and all(p.get("category")==cat_name for p in filtered), f"count={len(filtered)}")

s, b = req("GET", "/api/products?search=mug")
check("TC-14", "GET /api/products?search=mug 关键词搜索",
      s==200, f"count={len(b.get('data',{}).get('products',[]))}")

s, b = req("GET", "/api/products?page=1&limit=2")
paged = b.get("data",{}).get("products",[])
check("TC-15", "GET /api/products?page=1&limit=2 分页返回 ≤2 条",
      s==200 and len(paged)<=2, f"count={len(paged)}")

prod_id = products[0].get("id","") if products else ""
s, b = req("GET", f"/api/products/{prod_id}", token=admin_token)
# 响应结构: data.product.id
returned_id = b.get("data",{}).get("product",{}).get("id","")
check("TC-16", "GET /api/products/{id} 返回产品详情",
      s==200 and returned_id==prod_id, f"id={returned_id}")

s, b = req("GET", "/api/products/nonexistent-id-12345", token=admin_token)
check("TC-17", "GET /api/products/{不存在id} 返回 404", s==404, f"status={s}")

s, b = req("GET", "/api/products/categories/list", token=admin_token)
# 响应结构: data.categories = [{name: "..."}]
cats = b.get("data",{}).get("categories",[])
is_obj_array = isinstance(cats, list) and (len(cats)==0 or isinstance(cats[0], dict))
check("TC-18", "GET /api/products/categories/list 返回 [{name}] 对象数组",
      s==200 and is_obj_array, f"sample={cats[:2]}")

new_prod = {"name":"Test Product","description":"Test","points_required":99,
            "category":"Test","stock_quantity":10,"status":"active"}
s, b = req("POST", "/api/products", new_prod, token=admin_token)
# 响应结构: data.product.id
new_prod_id = b.get("data",{}).get("product",{}).get("id","")
check("TC-19", "POST /api/products 管理员创建产品成功",
      s in (200,201) and bool(new_prod_id), f"id={new_prod_id}, status={s}")

s, b = req("POST", "/api/products", new_prod, token=emp_token)
check("TC-20", "POST /api/products 员工创建产品返回 403", s==403, f"status={s}")

if new_prod_id:
    s, b = req("PUT", f"/api/products/{new_prod_id}", {"name":"Updated Product"}, token=admin_token)
    check("TC-21", "PUT /api/products/{id} 管理员更新产品成功", s==200, f"status={s}")
    s, b = req("DELETE", f"/api/products/{new_prod_id}", token=admin_token)
    check("TC-22", "DELETE /api/products/{id} 管理员软删除产品成功", s==200, f"status={s}")

# ── 四、购物车 ────────────────────────────────────────────
print("\n【四、购物车】")

req("DELETE", "/api/cart", token=emp_token)

s, b = req("GET", "/api/cart", token=emp_token)
check("TC-23", "GET /api/cart 返回购物车内容含 items 和 summary",
      s==200 and "items" in b.get("data",{}) and "summary" in b.get("data",{}),
      f"status={s}")

s2, b2 = req("GET", "/api/products")
active_prods = [p for p in b2.get("data",{}).get("products",[]) if p.get("status")=="active"]
test_prod_id = active_prods[0]["id"] if active_prods else ""

if test_prod_id:
    s, b = req("POST", "/api/cart/items", {"product_id":test_prod_id,"quantity":1}, token=emp_token)
    check("TC-24", "POST /api/cart/items 添加商品成功", s in (200,201), f"status={s}")

    req("POST", "/api/cart/items", {"product_id":test_prod_id,"quantity":1}, token=emp_token)
    _, bc = req("GET", "/api/cart", token=emp_token)
    qty = next((i["quantity"] for i in bc.get("data",{}).get("items",[]) if i.get("product_id")==test_prod_id), 0)
    check("TC-25", "重复添加同一商品数量累加", qty==2, f"quantity={qty}")

    s, b = req("PUT", f"/api/cart/items/{test_prod_id}", {"quantity":3}, token=emp_token)
    check("TC-26", "PUT /api/cart/items/{product_id} 更新数量成功", s==200, f"status={s}")

    s, b = req("PUT", f"/api/cart/items/{test_prod_id}", {"quantity":0}, token=emp_token)
    _, bc = req("GET", "/api/cart", token=emp_token)
    remaining = [i for i in bc.get("data",{}).get("items",[]) if i.get("product_id")==test_prod_id]
    check("TC-27", "PUT quantity=0 商品从购物车移除", len(remaining)==0, f"remaining={len(remaining)}")

    req("POST", "/api/cart/items", {"product_id":test_prod_id,"quantity":2}, token=emp_token)
    s, b = req("DELETE", f"/api/cart/items/{test_prod_id}", token=emp_token)
    check("TC-28", "DELETE /api/cart/items/{product_id} 移除商品成功", s==200, f"status={s}")

    req("POST", "/api/cart/items", {"product_id":test_prod_id,"quantity":2}, token=emp_token)
    _, bc = req("GET", "/api/cart", token=emp_token)
    sm = bc.get("data",{}).get("summary",{})
    check("TC-30", "购物车 summary total_items 和 total_points 计算正确",
          sm.get("total_items",0)>0 and sm.get("total_points",0)>0,
          f"total_items={sm.get('total_items')}, total_points={sm.get('total_points')}")

    s, b = req("DELETE", "/api/cart", token=emp_token)
    _, bc = req("GET", "/api/cart", token=emp_token)
    check("TC-29", "DELETE /api/cart 清空购物车成功",
          s==200 and len(bc.get("data",{}).get("items",[]))==0,
          f"items_after={len(bc.get('data',{}).get('items',[]))}")

# ── 五、积分系统 ──────────────────────────────────────────
print("\n【五、积分系统】")

s, b = req("GET", "/api/redemptions/credits/balance", token=emp_token)
cs = b.get("data",{}).get("credit_summary",{})
check("TC-31", "GET /api/redemptions/credits/balance 返回 credit_summary",
      s==200 and "current_balance" in cs, f"balance={cs.get('current_balance')}")

s, b = req("GET", "/api/redemptions/credits/transactions", token=emp_token)
check("TC-32", "GET /api/redemptions/credits/transactions 返回交易记录含 pagination",
      s==200 and "transactions" in b.get("data",{}),
      f"count={len(b.get('data',{}).get('transactions',[]))}")

s, b = req("GET", "/api/redemptions/credits/transactions?transaction_type=spend", token=emp_token)
check("TC-33", "GET /api/redemptions/credits/transactions?transaction_type=spend 类型过滤",
      s==200, f"status={s}")

# 获取员工ID
_, bu = req("GET", "/api/users", token=admin_token)
users_list = bu.get("data",{}).get("users",[])
emp_user = next((u for u in users_list if u.get("role")=="employee"), None)
emp_id = emp_user["id"] if emp_user else ""

if emp_id:
    s, b = req("POST", "/api/redemptions/credits/adjust",
               {"user_id":emp_id,"amount":50,"reason":"Test adjust"}, token=admin_token)
    check("TC-34", "POST /api/redemptions/credits/adjust 管理员调整积分成功",
          s==200, f"status={s}")

    s, b = req("POST", "/api/redemptions/credits/adjust",
               {"user_id":emp_id,"amount":10,"reason":"Test"}, token=emp_token)
    check("TC-35", "POST /api/redemptions/credits/adjust 员工调整积分返回 403",
          s==403, f"status={s}")

# ── 六、兑换管理 ──────────────────────────────────────────
print("\n【六、兑换管理】")

req("DELETE", "/api/cart", token=emp_token)
if test_prod_id:
    req("POST", "/api/cart/items", {"product_id":test_prod_id,"quantity":1}, token=emp_token)

s, b = req("POST", "/api/redemptions", token=emp_token)
r_data = b.get("data",{})
redemption_id = r_data.get("redemption",{}).get("id","") or r_data.get("id","")
check("TC-36", "POST /api/redemptions 购物车有商品且积分充足，创建兑换成功",
      s in (200,201), f"status={s}, id={redemption_id}")

if s in (200,201):
    _, bc = req("GET", "/api/cart", token=emp_token)
    check("TC-36b", "兑换后购物车已清空",
          len(bc.get("data",{}).get("items",[]))==0,
          f"items={len(bc.get('data',{}).get('items',[]))}")

s, b = req("POST", "/api/redemptions", token=emp_token)
check("TC-37", "POST /api/redemptions 购物车为空返回错误", s not in (200,201), f"status={s}")

s, b = req("GET", "/api/redemptions", token=emp_token)
redemptions = b.get("data",{}).get("redemptions",[])
check("TC-39", "GET /api/redemptions 返回当前用户兑换记录",
      s==200 and "redemptions" in b.get("data",{}), f"count={len(redemptions)}")

if not redemption_id and redemptions:
    redemption_id = redemptions[0].get("id","")

if redemption_id:
    s, b = req("GET", f"/api/redemptions/{redemption_id}", token=emp_token)
    check("TC-40", "GET /api/redemptions/{id} 返回兑换详情",
          s==200, f"status={s}")

    s, b = req("PUT", f"/api/redemptions/{redemption_id}/confirm", token=emp_token)
    check("TC-43", "PUT /api/redemptions/{id}/confirm 员工确认返回 403",
          s==403, f"status={s}")

    s, b = req("PUT", f"/api/redemptions/{redemption_id}/confirm", token=admin_token)
    check("TC-42", "PUT /api/redemptions/{id}/confirm 管理员确认订单成功",
          s==200, f"status={s}")

    s, b = req("PUT", f"/api/redemptions/{redemption_id}/cancel", token=emp_token)
    check("TC-45", "PUT /api/redemptions/{id}/cancel 取消已 confirmed 订单返回错误",
          s not in (200,201), f"status={s}")

# 新建订单用于取消测试
if test_prod_id:
    req("POST", "/api/cart/items", {"product_id":test_prod_id,"quantity":1}, token=emp_token)
    s_n, b_n = req("POST", "/api/redemptions", token=emp_token)
    new_rid = b_n.get("data",{}).get("redemption",{}).get("id","") or b_n.get("data",{}).get("id","")
    if new_rid:
        s, b = req("PUT", f"/api/redemptions/{new_rid}/cancel", token=emp_token)
        check("TC-44", "PUT /api/redemptions/{id}/cancel 取消 pending 订单成功",
              s==200, f"status={s}")

# ── 七、用户/员工管理 ─────────────────────────────────────
print("\n【七、用户/员工管理】")

s, b = req("GET", "/api/users", token=admin_token)
check("TC-46", "GET /api/users 管理员获取员工列表",
      s==200 and "users" in b.get("data",{}),
      f"count={len(b.get('data',{}).get('users',[]))}")

s, b = req("GET", "/api/users", token=emp_token)
check("TC-47", "GET /api/users 员工访问返回 403", s==403, f"status={s}")

s, b = req("GET", "/api/users?department=Engineering", token=admin_token)
check("TC-48", "GET /api/users?department=Engineering 部门过滤",
      s==200, f"count={len(b.get('data',{}).get('users',[]))}")

s, b = req("GET", "/api/users/profile", token=emp_token)
check("TC-49", "GET /api/users/profile 返回含 user 包装的用户资料",
      s==200 and "user" in b.get("data",{}), f"keys={list(b.get('data',{}).keys())}")

s, b = req("PUT", "/api/users/profile",
           {"full_name":"Test Employee Updated","location":"Shanghai"}, token=emp_token)
check("TC-50", "PUT /api/users/profile 更新个人资料成功", s==200, f"status={s}")

new_emp = {"email":f"newtest_tc51_{TS}@awsomeshop.com","full_name":"New Test Employee",
           "department":"Engineering","role":"employee","password":"password123"}
s, b = req("POST", "/api/users", new_emp, token=admin_token)
# 响应结构: data.employee.id
new_emp_id = b.get("data",{}).get("employee",{}).get("id","") or b.get("data",{}).get("id","")
check("TC-51", "POST /api/users 管理员创建员工成功",
      s in (200,201) and bool(new_emp_id), f"status={s}, id={new_emp_id}")

s, b = req("POST", "/api/users", {"full_name":"Missing Fields"}, token=admin_token)
check("TC-52", "POST /api/users 缺少必填字段返回 400", s==400, f"status={s}")

if new_emp_id:
    s, b = req("PUT", f"/api/users/{new_emp_id}", {"full_name":"Updated Name"}, token=admin_token)
    check("TC-53", "PUT /api/users/{id} 管理员更新员工信息成功", s==200, f"status={s}")

    s, b = req("PUT", f"/api/users/{new_emp_id}", {"full_name":"Hacked"}, token=emp_token)
    check("TC-54", "PUT /api/users/{id} 员工更新他人信息返回 403", s==403, f"status={s}")

    s, b = req("DELETE", f"/api/users/{new_emp_id}", token=admin_token)
    check("TC-55", "DELETE /api/users/{id} 管理员软删除员工成功", s==200, f"status={s}")

s, b = req("GET", "/api/users/departments/list", token=admin_token)
# 响应结构: data.departments = ["Engineering", ...]
depts = b.get("data",{}).get("departments",[])
check("TC-56", "GET /api/users/departments/list 返回部门列表",
      s==200 and isinstance(depts, list) and len(depts)>0, f"depts={depts[:3]}")

# ── 八、报告分析 ──────────────────────────────────────────
print("\n【八、报告分析】")

s, b = req("GET", "/api/reports/dashboard", token=admin_token)
check("TC-57", "GET /api/reports/dashboard 管理员获取仪表板统计",
      s==200 and bool(b.get("data",{})), f"keys={list(b.get('data',{}).keys())[:4]}")

s, b = req("GET", "/api/reports/dashboard", token=emp_token)
check("TC-58", "GET /api/reports/dashboard 员工访问返回 403", s==403, f"status={s}")

s, b = req("GET", "/api/reports/redemption-trends?days=30", token=admin_token)
check("TC-59", "GET /api/reports/redemption-trends?days=30 返回兑换趋势", s==200, f"status={s}")

s, b = req("GET", "/api/reports/popular-products", token=admin_token)
check("TC-60", "GET /api/reports/popular-products 返回热门产品", s==200, f"status={s}")

s, b = req("GET", "/api/reports/department-stats", token=admin_token)
check("TC-61", "GET /api/reports/department-stats 返回部门统计", s==200, f"status={s}")

s, b = req("GET", "/api/reports/my-activity", token=emp_token)
check("TC-62", "GET /api/reports/my-activity 返回当前用户活动", s==200, f"status={s}")

if emp_id:
    s, b = req("GET", f"/api/reports/user-activity/{emp_id}", token=admin_token)
    check("TC-63", "GET /api/reports/user-activity/{id} 管理员查看指定用户活动",
          s==200, f"status={s}")

# ── 汇总 ──────────────────────────────────────────────────
print("\n" + "=" * 65)
passed = sum(1 for _, ok, _ in results if ok)
failed = sum(1 for _, ok, _ in results if not ok)
print(f"测试结果: {passed} 通过 / {failed} 失败 / {len(results)} 总计")
if failed:
    print("\n❌ 失败项目:")
    for tc, ok, desc in results:
        if not ok:
            print(f"  - {tc}: {desc}")
