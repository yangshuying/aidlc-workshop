-- 测试用户数据
INSERT OR IGNORE INTO users (id, cognito_user_id, email, full_name, department, role, location, status, password_hash)
VALUES
('admin-001', 'admin-001', 'admin@awsomeshop.com', 'Admin User', 'Engineering', 'admin', 'Seattle', 'active', 'password123'),
('emp-001', 'emp-001', 'employee@awsomeshop.com', 'Employee User', 'Marketing', 'employee', 'New York', 'active', 'password123');

-- 积分余额
INSERT OR IGNORE INTO credit_balances (id, user_id, current_balance, total_earned, total_spent)
VALUES
('cb-001', 'admin-001', 500, 500, 0),
('cb-002', 'emp-001', 100, 100, 0);

-- 测试产品
INSERT OR IGNORE INTO products (id, name, description, points_required, category, stock_quantity, status)
VALUES
('prod-001', 'AWS T-Shirt', '官方 AWS 品牌 T 恤', 50, 'Clothing', 100, 'active'),
('prod-002', 'AWS 水杯', '不锈钢保温水杯', 30, 'Accessories', 200, 'active'),
('prod-003', 'AWS 背包', '笔记本电脑背包', 80, 'Accessories', 50, 'active'),
('prod-004', 'AWS 贴纸套装', '各种 AWS 服务贴纸', 10, 'Stationery', 500, 'active'),
('prod-005', 'AWS 笔记本', '精装笔记本', 20, 'Stationery', 300, 'active'),
('prod-006', 'AWS 帽子', '棒球帽', 40, 'Clothing', 150, 'active'),
('prod-007', 'AWS 充电宝', '10000mAh 移动电源', 60, 'Electronics', 80, 'active'),
('prod-008', 'AWS 鼠标垫', '大号游戏鼠标垫', 25, 'Electronics', 200, 'active');
