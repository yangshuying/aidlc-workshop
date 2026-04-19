# 组件方法设计

## Controller 方法签名

### AuthController
```cpp
// POST /api/auth/login
void login(const HttpRequestPtr &req, Callback &&callback);
// GET /api/auth/me
void me(const HttpRequestPtr &req, Callback &&callback);
// POST /api/auth/logout
void logout(const HttpRequestPtr &req, Callback &&callback);
// POST /api/auth/refresh
void refresh(const HttpRequestPtr &req, Callback &&callback);
```

### ProductController
```cpp
// GET /api/products/
void getProducts(const HttpRequestPtr &req, Callback &&callback);
// GET /api/products/{id}
void getProduct(const HttpRequestPtr &req, Callback &&callback, std::string id);
// POST /api/products/
void createProduct(const HttpRequestPtr &req, Callback &&callback);
// PUT /api/products/{id}
void updateProduct(const HttpRequestPtr &req, Callback &&callback, std::string id);
// DELETE /api/products/{id}
void deleteProduct(const HttpRequestPtr &req, Callback &&callback, std::string id);
// GET /api/products/categories/list
void getCategories(const HttpRequestPtr &req, Callback &&callback);
```

### CartController
```cpp
// GET /api/cart/
void getCart(const HttpRequestPtr &req, Callback &&callback);
// POST /api/cart/items
void addToCart(const HttpRequestPtr &req, Callback &&callback);
// PUT /api/cart/items/{product_id}
void updateCartItem(const HttpRequestPtr &req, Callback &&callback, std::string productId);
// DELETE /api/cart/items/{product_id}
void removeFromCart(const HttpRequestPtr &req, Callback &&callback, std::string productId);
// DELETE /api/cart/
void clearCart(const HttpRequestPtr &req, Callback &&callback);
```

### RedemptionController
```cpp
// POST /api/redemptions/
void createRedemption(const HttpRequestPtr &req, Callback &&callback);
// GET /api/redemptions/
void getRedemptions(const HttpRequestPtr &req, Callback &&callback);
// GET /api/redemptions/{id}
void getRedemptionDetails(const HttpRequestPtr &req, Callback &&callback, std::string id);
// PUT /api/redemptions/{id}/confirm
void confirmRedemption(const HttpRequestPtr &req, Callback &&callback, std::string id);
// PUT /api/redemptions/{id}/cancel
void cancelRedemption(const HttpRequestPtr &req, Callback &&callback, std::string id);
// GET /api/redemptions/credits/balance
void getCreditBalance(const HttpRequestPtr &req, Callback &&callback);
// GET /api/redemptions/credits/transactions
void getCreditTransactions(const HttpRequestPtr &req, Callback &&callback);
// POST /api/redemptions/credits/adjust
void adjustCredits(const HttpRequestPtr &req, Callback &&callback);
```

### UserController
```cpp
// GET /api/users/
void getEmployees(const HttpRequestPtr &req, Callback &&callback);
// GET /api/users/profile
void getProfile(const HttpRequestPtr &req, Callback &&callback);
// PUT /api/users/profile
void updateProfile(const HttpRequestPtr &req, Callback &&callback);
// POST /api/users/
void createEmployee(const HttpRequestPtr &req, Callback &&callback);
// PUT /api/users/{id}
void updateEmployee(const HttpRequestPtr &req, Callback &&callback, std::string id);
// DELETE /api/users/{id}
void deleteEmployee(const HttpRequestPtr &req, Callback &&callback, std::string id);
// GET /api/users/departments/list
void getDepartments(const HttpRequestPtr &req, Callback &&callback);
```

### ReportController
```cpp
// GET /api/reports/dashboard
void getDashboardStats(const HttpRequestPtr &req, Callback &&callback);
// GET /api/reports/redemption-trends
void getRedemptionTrends(const HttpRequestPtr &req, Callback &&callback);
// GET /api/reports/popular-products
void getPopularProducts(const HttpRequestPtr &req, Callback &&callback);
// GET /api/reports/department-stats
void getDepartmentStats(const HttpRequestPtr &req, Callback &&callback);
// GET /api/reports/user-activity/{user_id}
void getUserActivity(const HttpRequestPtr &req, Callback &&callback, std::string userId);
// GET /api/reports/my-activity
void getMyActivity(const HttpRequestPtr &req, Callback &&callback);
```

## Service 方法签名

### AuthService
```cpp
std::optional<UserInfo> authenticateUser(const std::string &email, const std::string &password);
std::string generateToken(const UserInfo &user);
std::optional<UserInfo> verifyToken(const std::string &token);
```

### ProductService
```cpp
std::vector<Product> getProducts(const std::string &category, const std::string &search, const std::string &status, int skip, int limit);
std::optional<Product> getProductById(const std::string &id);
Product createProduct(const ProductData &data);
std::optional<Product> updateProduct(const std::string &id, const ProductData &data);
bool deleteProduct(const std::string &id);
std::vector<std::string> getCategories();
```

### CartService
```cpp
CartResult getCartItems(const std::string &userId);
CartSummary getCartTotal(const std::string &userId);
void addToCart(const std::string &userId, const std::string &productId, int quantity);
void updateCartItem(const std::string &userId, const std::string &productId, int quantity);
bool removeFromCart(const std::string &userId, const std::string &productId);
void clearCart(const std::string &userId);
```

### CreditService
```cpp
CreditSummary getCreditSummary(const std::string &userId);
std::vector<CreditTransaction> getUserTransactions(const std::string &userId, const std::string &type, int skip, int limit);
CreditTransaction adjustCredits(const std::string &userId, int amount, const std::string &reason, const std::string &adminId);
```

### RedemptionService
```cpp
Redemption createRedemptionFromCart(const std::string &userId);
std::vector<Redemption> getUserRedemptions(const std::string &userId, const std::string &status, int skip, int limit);
std::optional<RedemptionDetail> getRedemptionDetails(const std::string &id);
std::optional<Redemption> confirmRedemption(const std::string &id);
std::optional<Redemption> cancelRedemption(const std::string &id);
```

### EmployeeService
```cpp
std::vector<User> getEmployees(const std::string &dept, const std::string &role, const std::string &status, int skip, int limit);
std::optional<User> getEmployeeById(const std::string &id);
User createEmployee(const EmployeeData &data);
std::optional<User> updateEmployee(const std::string &id, const EmployeeData &data);
bool deleteEmployee(const std::string &id);
std::vector<std::string> getDepartments();
std::optional<CreditBalance> getEmployeeCreditBalance(const std::string &userId);
```

### AnalyticsService
```cpp
DashboardStats getDashboardStats();
std::vector<TrendData> getRedemptionTrends(int days);
std::vector<PopularProduct> getPopularProducts(int limit);
std::vector<DepartmentStat> getDepartmentStats();
std::optional<UserActivityReport> getUserActivityReport(const std::string &userId);
```

## Repository 方法签名

### Database
```cpp
static Database& getInstance();
sqlite3* getConnection();
void beginTransaction();
void commitTransaction();
void rollbackTransaction();
void initializeDatabase();  // 执行 init_db.sql
```

### 各 Repository 通用模式
```cpp
// 查询: 返回 vector 或 optional
// 创建: 返回新创建的对象
// 更新: 返回 optional（不存在返回 nullopt）
// 删除: 返回 bool
```
