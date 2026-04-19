# 领域实体设计

## C++ 数据结构定义

### User
```cpp
struct User {
    std::string id;
    std::string cognito_user_id;
    std::string email;
    std::string full_name;
    std::string department;   // Finance, Engineering, Marketing, Sales, Design
    std::string role;         // "admin", "employee"
    std::string location;
    std::string status;       // "active", "inactive"
    std::string created_at;   // ISO 8601
    std::string updated_at;
    std::string deleted_at;   // 软删除
};
```

### CreditBalance
```cpp
struct CreditBalance {
    std::string id;
    std::string user_id;
    int current_balance = 100;
    int total_earned = 100;
    int total_spent = 0;
    std::string updated_at;
};
```

### CreditTransaction
```cpp
struct CreditTransaction {
    std::string id;
    std::string user_id;
    std::string transaction_type;  // "earn", "spend", "adjust"
    int amount;
    int balance_after;
    std::string reason;
    std::string reference_id;
    std::string reference_type;
    std::string created_at;
};
```

### Product
```cpp
struct Product {
    std::string id;
    std::string name;
    std::string description;
    int points_required;
    std::string category;
    std::string image_s3_path;
    int stock_quantity = 0;
    std::string status;       // "active", "inactive"
    std::string created_at;
    std::string updated_at;
    std::string deleted_at;
};
```

### ShoppingCart
```cpp
struct ShoppingCart {
    std::string id;
    std::string user_id;
    std::string created_at;
    std::string updated_at;
};
```

### CartItem
```cpp
struct CartItem {
    std::string id;
    std::string cart_id;
    std::string product_id;
    int quantity;
    int points_per_item;
    std::string added_at;
    // 查询时附加
    std::string product_name;
    int stock_available;
};
```

### Redemption
```cpp
struct Redemption {
    std::string id;
    std::string user_id;
    int total_points;
    int total_items;
    std::string status;       // "pending", "confirmed", "cancelled"
    std::string created_at;
    std::string updated_at;
};
```

### RedemptionItem
```cpp
struct RedemptionItem {
    std::string id;
    std::string redemption_id;
    std::string product_id;
    std::string product_name;
    int quantity;
    int points_per_item;
    int total_points;
};
```

### 辅助结构体
```cpp
struct CartSummary {
    int total_items;
    int total_points;
    int item_count;
};

struct CartResult {
    std::vector<CartItem> items;
    CartSummary summary;
};

struct CreditSummary {
    int current_balance;
    int total_earned;
    int total_spent;
};

struct RedemptionDetail {
    Redemption redemption;
    std::vector<RedemptionItem> items;
};

struct DashboardStats {
    struct { int total; int active; int inactive; } users;
    struct { int total; int active; int inactive; } products;
    struct { int total; int pending; int completed; } redemptions;
    int total_points_spent;
};

struct TrendData {
    std::string label;
    int count;
    std::string date;
};

struct PopularProduct {
    std::string product_id;
    std::string product_name;
    int redemption_count;
    int total_points;
};

struct DepartmentStat {
    std::string department;
    int employee_count;
    int total_spent;
    int total_redemptions;
};

struct UserActivityReport {
    std::string user_id;
    std::string full_name;
    int total_redemptions;
    int total_points_spent;
    int current_balance;
};

// JWT 用户信息
struct UserInfo {
    std::string user_id;
    std::string email;
    std::string full_name;
    std::string department;
    std::string role;
};
```

## 数据库表关系

```
users (1) ──── (1) credit_balances
users (1) ──── (N) credit_transactions
users (1) ──── (1) shopping_carts
users (1) ──── (N) redemptions
shopping_carts (1) ──── (N) cart_items
products (1) ──── (N) cart_items
redemptions (1) ──── (N) redemption_items
products (1) ──── (N) redemption_items
```
