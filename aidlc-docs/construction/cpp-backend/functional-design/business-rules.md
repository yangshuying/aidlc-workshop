# 业务规则

## BR-01: 认证规则
- 登录需要 email + password，密码使用 bcrypt 验证
- JWT 令牌有效期 30 分钟，包含 user_id, email, full_name, department, role
- 只有 status="active" 的用户可以登录
- Mock 模式下使用内存中的用户数据验证

## BR-02: 产品规则
- 产品列表默认只返回 status="active" 的产品
- 管理员可以查看所有状态的产品
- 删除产品为软删除（设置 deleted_at 和 status="inactive"）
- 产品必须有 name 和 points_required（> 0）

## BR-03: 购物车规则
- 每个用户只有一个购物车（自动创建）
- 添加已存在的商品时，数量累加
- 数量设为 0 时自动移除该商品
- 数量不能为负数
- 只能添加 status="active" 的产品

## BR-04: 积分规则
- 新用户默认积分余额 100
- 积分不能为负数（兑换前检查余额是否充足）
- 积分交易类型：earn（赚取）、spend（消费）、adjust（管理员调整）
- 每笔交易记录 balance_after（交易后余额）
- 管理员调整积分可以为正数或负数

## BR-05: 兑换规则
- 兑换从购物车创建，购物车不能为空
- 创建兑换时：
  1. 检查积分余额是否充足
  2. 扣除积分（创建 spend 类型交易）
  3. 创建兑换订单和兑换项
  4. 清空购物车
  5. 以上操作在同一事务中完成
- 取消兑换时：
  1. 只能取消 status="pending" 的订单
  2. 退还积分（创建 earn 类型交易）
  3. 更新订单状态为 "cancelled"
  4. 以上操作在同一事务中完成
- 确认兑换：只有管理员可以确认，将状态从 "pending" 改为 "confirmed"
- 员工只能取消自己的订单，管理员可以取消任何订单

## BR-06: 用户管理规则
- 员工只能更新自己的 full_name 和 location
- 管理员可以更新任何员工的所有可编辑字段
- 员工不能更新自己的 status
- 删除员工为软删除
- 创建员工时自动创建积分余额（默认 100）

## BR-07: 权限规则
- 所有 API（除 login、health、产品列表）需要 JWT 认证
- 管理员专属 API：产品 CRUD、员工列表/创建/删除、兑换确认、积分调整、报告
- 员工只能访问自己的数据（购物车、兑换记录、资料）
- 权限检查在 Controller 层通过 JwtMiddleware 的 filter 实现

## BR-08: 分页规则
- 默认 page=1, limit=20
- limit 最大值 100，最小值 1
- page 最小值 1
- 响应包含 pagination 对象：{page, limit, total}
