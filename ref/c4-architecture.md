# AWSomeShop 系统架构文档 (C4 Model)

## 文档概述

本文档使用 C4 模型（Context, Containers, Components, Code）描述 AWSomeShop 员工积分兑换系统的架构。C4 模型提供了从高层次到低层次的系统架构视图，帮助理解系统的整体结构和各组件之间的关系。

**文档版本**: 1.0  
**最后更新**: 2024-01-01  
**系统版本**: 1.0.0

## 系统简介

AWSomeShop 是一个员工积分兑换系统，允许员工使用积分兑换奖励商品。系统支持两种用户角色：
- **员工 (Employee)**: 浏览产品、管理购物车、兑换商品、查看个人积分
- **管理员 (Admin)**: 所有员工权限 + 产品管理、员工管理、报告查看、兑换确认

## 技术栈概览

### 后端技术栈
- **Web 框架**: FastAPI 0.115.0
- **数据库**: SQLite (开发) / PostgreSQL (生产)
- **ORM**: SQLAlchemy 2.0.36
- **认证**: AWS Cognito / Mock Cognito (开发)
- **JWT**: python-jose 3.3.0

### 前端技术栈
- **框架**: React 18.2 + TypeScript 5.2.2
- **构建工具**: Vite 5.0
- **UI 库**: Ant Design 5.12 + Tailwind CSS 3.3.5
- **路由**: React Router v6.20
- **状态管理**: React Context API

---


## Level 1: 系统上下文图 (System Context Diagram)

系统上下文图展示了 AWSomeShop 系统与外部实体的交互关系。

```mermaid
graph TB
    Employee[员工用户<br/>Employee]
    Admin[管理员用户<br/>Admin]
    
    AWSomeShop[AWSomeShop 系统<br/>员工积分兑换平台<br/>React + FastAPI]
    
    Cognito[AWS Cognito<br/>用户认证服务]
    Database[(数据库<br/>SQLite/PostgreSQL<br/>用户、产品、订单数据)]
    
    Employee -->|浏览产品、兑换商品<br/>查看积分| AWSomeShop
    Admin -->|管理产品、员工<br/>查看报告| AWSomeShop
    
    AWSomeShop -->|验证用户身份<br/>生成 JWT Token| Cognito
    AWSomeShop -->|读写数据| Database
    
    style AWSomeShop fill:#1168bd,stroke:#0b4884,color:#ffffff
    style Cognito fill:#FF9900,stroke:#CC7A00,color:#ffffff
    style Database fill:#2e7d32,stroke:#1b5e20,color:#ffffff
    style Employee fill:#08427b,stroke:#052e56,color:#ffffff
    style Admin fill:#d32f2f,stroke:#9a0007,color:#ffffff
```

### 系统上下文说明

**核心系统**:
- **AWSomeShop 系统**: 员工积分兑换平台，提供产品浏览、购物车管理、积分兑换等功能

**外部用户**:
- **员工用户 (Employee)**: 使用系统浏览产品、管理购物车、兑换商品、查看个人积分和交易历史
- **管理员用户 (Admin)**: 除员工权限外，还可以管理产品、管理员工信息、查看系统报告和分析数据

**外部系统**:
- **AWS Cognito**: 提供用户认证和授权服务，管理用户身份验证（开发环境使用 Mock Cognito 模拟）
- **数据库**: 存储所有业务数据，包括用户信息、产品目录、购物车、兑换订单、积分交易等

---


## Level 2: 容器图 (Container Diagram)

容器图展示了系统的主要技术容器及其交互关系。

```mermaid
graph TB
    User[用户<br/>员工/管理员]
    
    subgraph AWSomeShop["AWSomeShop 系统"]
        WebApp[Web 应用<br/>React SPA<br/>TypeScript + Vite]
        API[后端 API<br/>FastAPI<br/>Python 3.11]
    end
    
    Cognito[AWS Cognito<br/>认证服务<br/>JWT Token]
    DB[(数据库<br/>SQLite/PostgreSQL<br/>SQLAlchemy ORM)]
    
    User -->|HTTPS<br/>访问 Web 界面| WebApp
    WebApp -->|JSON/HTTPS<br/>API 调用| API
    API -->|验证用户<br/>生成 Token| Cognito
    API -->|SQL 查询<br/>ORM 操作| DB
    
    style WebApp fill:#63b3ed,stroke:#2c5282,color:#000000
    style API fill:#48bb78,stroke:#22543d,color:#ffffff
    style Cognito fill:#FF9900,stroke:#CC7A00,color:#ffffff
    style DB fill:#2e7d32,stroke:#1b5e20,color:#ffffff
    style User fill:#4a5568,stroke:#1a202c,color:#ffffff
```

### 容器说明

**Web 应用 (React SPA)**:
- **技术**: React 18.2, TypeScript 5.2.2, Vite 5.0
- **职责**: 提供用户界面，处理用户交互，展示数据
- **特性**: 
  - 单页应用 (SPA) 架构
  - 响应式设计 (Ant Design + Tailwind CSS)
  - 客户端路由 (React Router)
  - 状态管理 (Context API)
- **端口**: 3000 (开发环境)

**后端 API (FastAPI)**:
- **技术**: FastAPI 0.115.0, Python 3.11, Uvicorn
- **职责**: 处理业务逻辑，提供 RESTful API，管理数据访问
- **特性**:
  - RESTful API 设计
  - JWT 认证中间件
  - 自动 API 文档 (Swagger/OpenAPI)
  - 异步请求处理
- **端口**: 8000

**AWS Cognito (认证服务)**:
- **职责**: 用户身份验证和授权
- **功能**: 
  - 用户登录验证
  - JWT Token 生成和验证
  - 开发环境使用 Mock Cognito 模拟

**数据库 (SQLite/PostgreSQL)**:
- **开发环境**: SQLite (data/awsomeshop.db)
- **生产环境**: PostgreSQL (AWS RDS)
- **ORM**: SQLAlchemy 2.0.36
- **数据**: 用户、产品、购物车、兑换订单、积分交易

---


## Level 3: 组件图 (Component Diagram)

### 3.1 后端组件图

后端采用分层架构，包含路由层、服务层和数据模型层。

```mermaid
graph TB
    subgraph "FastAPI 后端"
        subgraph "路由层 (Routes)"
            AuthRoutes[认证路由<br/>AuthRoutes]
            ProductRoutes[产品路由<br/>ProductRoutes]
            CartRoutes[购物车路由<br/>CartRoutes]
            RedemptionRoutes[兑换路由<br/>RedemptionRoutes]
            UserRoutes[用户路由<br/>UserRoutes]
            ReportRoutes[报告路由<br/>ReportRoutes]
        end
        
        subgraph "中间件 (Middleware)"
            JWTMiddleware[JWT 中间件<br/>认证和授权]
            CORSMiddleware[CORS 中间件<br/>跨域处理]
        end
        
        subgraph "服务层 (Services)"
            CognitoService[认证服务<br/>CognitoService]
            ProductService[产品服务<br/>ProductService]
            CartService[购物车服务<br/>CartService]
            CreditService[积分服务<br/>CreditService]
            RedemptionService[兑换服务<br/>RedemptionService]
            AnalyticsService[分析服务<br/>AnalyticsService]
            EmployeeService[员工服务<br/>EmployeeService]
        end
        
        subgraph "数据模型层 (Models)"
            UserModel[用户模型<br/>User, CreditBalance]
            ProductModel[产品模型<br/>Product]
            ShoppingModel[购物模型<br/>Cart, Redemption]
        end
    end
    
    AuthRoutes --> JWTMiddleware
    ProductRoutes --> JWTMiddleware
    CartRoutes --> JWTMiddleware
    RedemptionRoutes --> JWTMiddleware
    UserRoutes --> JWTMiddleware
    ReportRoutes --> JWTMiddleware
    
    AuthRoutes --> CognitoService
    ProductRoutes --> ProductService
    CartRoutes --> CartService
    RedemptionRoutes --> RedemptionService
    RedemptionRoutes --> CreditService
    UserRoutes --> EmployeeService
    UserRoutes --> CreditService
    ReportRoutes --> AnalyticsService
    
    EmployeeService --> CognitoService
    EmployeeService --> UserModel
    
    CognitoService --> UserModel
    ProductService --> ProductModel
    CartService --> ShoppingModel
    CartService --> ProductModel
    CreditService --> UserModel
    RedemptionService --> ShoppingModel
    RedemptionService --> ProductModel
    AnalyticsService --> ShoppingModel
    
    style AuthRoutes fill:#fbbf24,stroke:#f59e0b,color:#000000
    style ProductRoutes fill:#fbbf24,stroke:#f59e0b,color:#000000
    style CartRoutes fill:#fbbf24,stroke:#f59e0b,color:#000000
    style RedemptionRoutes fill:#fbbf24,stroke:#f59e0b,color:#000000
    style UserRoutes fill:#fbbf24,stroke:#f59e0b,color:#000000
    style ReportRoutes fill:#fbbf24,stroke:#f59e0b,color:#000000
    
    style JWTMiddleware fill:#8b5cf6,stroke:#7c3aed,color:#ffffff
    style CORSMiddleware fill:#8b5cf6,stroke:#7c3aed,color:#ffffff
    
    style CognitoService fill:#10b981,stroke:#059669,color:#ffffff
    style ProductService fill:#10b981,stroke:#059669,color:#ffffff
    style CartService fill:#10b981,stroke:#059669,color:#ffffff
    style CreditService fill:#10b981,stroke:#059669,color:#ffffff
    style RedemptionService fill:#10b981,stroke:#059669,color:#ffffff
    style AnalyticsService fill:#10b981,stroke:#059669,color:#ffffff
    style EmployeeService fill:#10b981,stroke:#059669,color:#ffffff
    
    style UserModel fill:#3b82f6,stroke:#2563eb,color:#ffffff
    style ProductModel fill:#3b82f6,stroke:#2563eb,color:#ffffff
    style ShoppingModel fill:#3b82f6,stroke:#2563eb,color:#ffffff
```


#### 后端组件说明

**路由层 (Routes)**:
- **AuthRoutes**: 处理用户认证相关请求（登录、登出、Token 刷新）
- **ProductRoutes**: 处理产品管理请求（CRUD 操作、分类查询）
- **CartRoutes**: 处理购物车操作（添加、更新、删除商品）
- **RedemptionRoutes**: 处理兑换订单（创建订单、确认兑换）
- **UserRoutes**: 处理用户管理（员工信息、积分查询、**员工创建**）
- **ReportRoutes**: 处理报告和分析数据请求

**中间件 (Middleware)**:
- **JWTMiddleware**: JWT Token 验证和用户身份认证
- **CORSMiddleware**: 跨域资源共享配置

**服务层 (Services)**:
- **CognitoService**: AWS Cognito 集成，用户认证和 Token 生成
- **ProductService**: 产品业务逻辑（库存管理、搜索过滤）
- **CartService**: 购物车业务逻辑（商品管理、总价计算）
- **CreditService**: 积分管理（余额查询、交易记录）
- **RedemptionService**: 兑换业务逻辑（订单创建、库存扣减）
- **AnalyticsService**: 数据分析和统计（兑换趋势、热门产品）
- **EmployeeService**: 员工管理（创建员工、更新信息、积分初始化）

**数据模型层 (Models)**:
- **UserModel**: User, CreditBalance, CreditTransaction
- **ProductModel**: Product
- **ShoppingModel**: ShoppingCart, CartItem, Redemption, RedemptionItem


### 3.2 前端组件图

前端采用组件化架构，包含页面层、组件层、服务层和状态管理层。

```mermaid
graph TB
    subgraph "React 前端"
        subgraph "页面层 (Pages)"
            LoginPage[登录页面<br/>LoginPage]
            DashboardPage[仪表板页面<br/>DashboardPage]
            ProductsPage[产品页面<br/>ProductsPage]
            CartPage[购物车页面<br/>CartPage]
            ProfilePage[个人资料页面<br/>ProfilePage]
            AdminPages[管理员页面<br/>Admin Pages]
        end
        
        subgraph "组件层 (Components)"
            AuthComponents[认证组件<br/>LoginForm, RoleGuard]
            ProductComponents[产品组件<br/>ProductCard, ProductList]
            CartComponents[购物车组件<br/>CartItem, ShoppingCart]
            UserComponents[用户组件<br/>EmployeeForm, EmployeeList]
            CommonComponents[通用组件<br/>ProtectedRoute, ErrorBoundary]
        end
        
        subgraph "服务层 (Services)"
            AuthService[认证服务<br/>authService]
            ProductServiceFE[产品服务<br/>productService]
            CartServiceFE[购物车服务<br/>cartService]
            CreditServiceFE[积分服务<br/>creditService]
            UserServiceFE[用户服务<br/>userService]
            ReportServiceFE[报告服务<br/>reportService]
            ApiClient[API 客户端<br/>apiClient]
        end
        
        subgraph "状态管理 (Context)"
            AuthContext[认证上下文<br/>AuthContext]
        end
    end
    
    LoginPage --> AuthComponents
    DashboardPage --> CommonComponents
    ProductsPage --> ProductComponents
    CartPage --> CartComponents
    AdminPages --> UserComponents
    AdminPages --> CommonComponents
    
    AuthComponents --> AuthService
    ProductComponents --> ProductServiceFE
    CartComponents --> CartServiceFE
    UserComponents --> UserServiceFE
    CommonComponents --> AuthContext
    
    AuthService --> ApiClient
    ProductServiceFE --> ApiClient
    CartServiceFE --> ApiClient
    CreditServiceFE --> ApiClient
    UserServiceFE --> ApiClient
    ReportServiceFE --> ApiClient
    
    AuthContext --> AuthService
    
    style LoginPage fill:#fbbf24,stroke:#f59e0b,color:#000000
    style DashboardPage fill:#fbbf24,stroke:#f59e0b,color:#000000
    style ProductsPage fill:#fbbf24,stroke:#f59e0b,color:#000000
    style CartPage fill:#fbbf24,stroke:#f59e0b,color:#000000
    style ProfilePage fill:#fbbf24,stroke:#f59e0b,color:#000000
    style AdminPages fill:#fbbf24,stroke:#f59e0b,color:#000000
    
    style AuthComponents fill:#8b5cf6,stroke:#7c3aed,color:#ffffff
    style ProductComponents fill:#8b5cf6,stroke:#7c3aed,color:#ffffff
    style CartComponents fill:#8b5cf6,stroke:#7c3aed,color:#ffffff
    style UserComponents fill:#8b5cf6,stroke:#7c3aed,color:#ffffff
    style CommonComponents fill:#8b5cf6,stroke:#7c3aed,color:#ffffff
    
    style AuthService fill:#10b981,stroke:#059669,color:#ffffff
    style ProductServiceFE fill:#10b981,stroke:#059669,color:#ffffff
    style CartServiceFE fill:#10b981,stroke:#059669,color:#ffffff
    style CreditServiceFE fill:#10b981,stroke:#059669,color:#ffffff
    style UserServiceFE fill:#10b981,stroke:#059669,color:#ffffff
    style ReportServiceFE fill:#10b981,stroke:#059669,color:#ffffff
    style ApiClient fill:#10b981,stroke:#059669,color:#ffffff
    
    style AuthContext fill:#3b82f6,stroke:#2563eb,color:#ffffff
```

#### 前端组件说明

**页面层 (Pages)**:
- **LoginPage**: 用户登录页面
- **DashboardPage**: 主仪表板，根据用户角色显示不同内容
- **ProductsPage**: 产品浏览和搜索页面
- **CartPage**: 购物车管理页面
- **ProfilePage**: 用户个人资料和积分查看页面
- **AdminPages**: 管理员专用页面（产品管理、员工管理、报告查看）

**组件层 (Components)**:
- **AuthComponents**: 登录表单、角色守卫等认证相关组件
- **ProductComponents**: 产品卡片、产品列表、产品过滤器等
- **CartComponents**: 购物车项、购物车摘要等
- **UserComponents**: 员工表单（EmployeeForm）、员工列表（EmployeeList）等用户管理组件
- **CommonComponents**: 路由保护、错误边界、加载状态等通用组件

**服务层 (Services)**:
- **AuthService**: 处理用户认证、Token 管理
- **ProductService**: 产品数据获取和管理
- **CartService**: 购物车操作
- **CreditService**: 积分查询
- **UserService**: 用户管理（创建员工、获取员工列表、更新员工信息、调整积分）
- **ReportService**: 报告数据获取
- **ApiClient**: 统一的 HTTP 客户端，处理所有 API 请求

**状态管理 (Context)**:
- **AuthContext**: 全局认证状态管理，包含用户信息和认证状态

---


## 数据库设计 (Entity Relationship Diagram)

数据库 ER 图展示了系统的数据模型和实体关系。

```mermaid
erDiagram
    User ||--o| CreditBalance : has
    User ||--o{ CreditTransaction : has
    User ||--o| ShoppingCart : has
    User ||--o{ Redemption : creates
    
    ShoppingCart ||--o{ CartItem : contains
    Product ||--o{ CartItem : "in cart"
    
    Redemption ||--o{ RedemptionItem : contains
    Product ||--o{ RedemptionItem : "in redemption"
    
    User {
        string id PK
        string cognito_user_id UK
        string email UK
        string full_name
        string department
        string role
        string location
        string status
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }
    
    CreditBalance {
        string id PK
        string user_id FK
        int current_balance
        int total_earned
        int total_spent
        datetime updated_at
    }
    
    CreditTransaction {
        string id PK
        string user_id FK
        string transaction_type
        int amount
        int balance_after
        string reason
        string reference_id
        string reference_type
        datetime created_at
    }
    
    Product {
        string id PK
        string name
        text description
        int points_required
        string category
        string image_s3_path
        int stock_quantity
        string status
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }
    
    ShoppingCart {
        string id PK
        string user_id FK
        datetime created_at
        datetime updated_at
    }
    
    CartItem {
        string id PK
        string cart_id FK
        string product_id FK
        int quantity
        int points_per_item
        datetime added_at
    }
    
    Redemption {
        string id PK
        string user_id FK
        int total_points
        int total_items
        string status
        datetime created_at
        datetime updated_at
    }
    
    RedemptionItem {
        string id PK
        string redemption_id FK
        string product_id FK
        string product_name
        int quantity
        int points_per_item
        int total_points
    }
```

### 数据模型说明

**核心实体**:

1. **User (用户)**
   - 存储用户基本信息
   - 关联积分余额、积分交易、购物车和兑换订单
   - 支持软删除 (deleted_at)

2. **CreditBalance (积分余额)**
   - 每个用户一个积分余额记录
   - 跟踪当前余额、总获得、总消费

3. **CreditTransaction (积分交易)**
   - 记录所有积分变动历史
   - 类型：earn (获得)、spend (消费)、adjust (调整)

4. **Product (产品)**
   - 产品目录信息
   - 包含积分价格、库存、分类等
   - 支持软删除

5. **ShoppingCart (购物车)**
   - 每个用户一个购物车
   - 包含多个购物车项

6. **CartItem (购物车项)**
   - 购物车中的具体商品
   - 记录数量和单价

7. **Redemption (兑换订单)**
   - 用户的兑换记录
   - 状态：pending (待确认)、confirmed (已确认)、cancelled (已取消)

8. **RedemptionItem (兑换项)**
   - 兑换订单中的具体商品
   - 冗余存储产品名称，防止产品删除后数据丢失

---


## Level 4: 代码图 (Code Diagram)

### 4.1 购物车服务类图

展示购物车服务的详细类结构和方法。

```mermaid
classDiagram
    class CartService {
        -Session db
        +__init__(db: Session)
        +get_or_create_cart(user_id: str) ShoppingCart
        +add_to_cart(user_id: str, product_id: str, quantity: int) CartItem
        +update_cart_item(user_id: str, product_id: str, quantity: int) CartItem
        +remove_from_cart(user_id: str, product_id: str) bool
        +get_cart_items(user_id: str) List~Dict~
        +clear_cart(user_id: str) bool
        +get_cart_total(user_id: str) Dict
    }
    
    class ShoppingCart {
        +string id
        +string user_id
        +datetime created_at
        +datetime updated_at
        +List~CartItem~ items
        +User user
    }
    
    class CartItem {
        +string id
        +string cart_id
        +string product_id
        +int quantity
        +int points_per_item
        +datetime added_at
        +ShoppingCart cart
        +Product product
    }
    
    class Product {
        +string id
        +string name
        +text description
        +int points_required
        +string category
        +int stock_quantity
        +string status
    }
    
    CartService --> ShoppingCart : manages
    CartService --> CartItem : creates/updates
    CartService --> Product : validates
    ShoppingCart "1" --> "*" CartItem : contains
    CartItem "*" --> "1" Product : references
```

### 4.2 积分服务类图

展示积分管理服务的详细类结构和方法。

```mermaid
classDiagram
    class CreditService {
        -Session db
        +__init__(db: Session)
        +get_user_balance(user_id: str) CreditBalance
        +add_credits(user_id: str, amount: int, reason: str, admin_id: str) CreditTransaction
        +deduct_credits(user_id: str, amount: int, reason: str, reference_id: str) CreditTransaction
        +adjust_credits(user_id: str, amount: int, reason: str, admin_id: str) CreditTransaction
        +get_user_transactions(user_id: str, transaction_type: str, skip: int, limit: int) List~CreditTransaction~
        +get_credit_summary(user_id: str) Dict
    }
    
    class CreditBalance {
        +string id
        +string user_id
        +int current_balance
        +int total_earned
        +int total_spent
        +datetime updated_at
        +User user
    }
    
    class CreditTransaction {
        +string id
        +string user_id
        +string transaction_type
        +int amount
        +int balance_after
        +string reason
        +string reference_id
        +string reference_type
        +datetime created_at
        +User user
    }
    
    class User {
        +string id
        +string email
        +string full_name
        +string department
        +string role
        +CreditBalance credit_balance
        +List~CreditTransaction~ credit_transactions
    }
    
    CreditService --> CreditBalance : manages
    CreditService --> CreditTransaction : creates
    User "1" --> "1" CreditBalance : has
    User "1" --> "*" CreditTransaction : has
```


### 4.3 兑换服务类图

展示兑换服务的详细类结构和方法。

```mermaid
classDiagram
    class RedemptionService {
        -Session db
        +__init__(db: Session)
        +create_redemption_from_cart(user_id: str) Redemption
        +confirm_redemption(redemption_id: str) Redemption
        +cancel_redemption(redemption_id: str) Redemption
        +get_user_redemptions(user_id: str, status: str, skip: int, limit: int) List~Redemption~
        +get_redemption_details(redemption_id: str) Dict
    }
    
    class Redemption {
        +string id
        +string user_id
        +int total_points
        +int total_items
        +string status
        +datetime created_at
        +datetime updated_at
        +User user
        +List~RedemptionItem~ items
    }
    
    class RedemptionItem {
        +string id
        +string redemption_id
        +string product_id
        +string product_name
        +int quantity
        +int points_per_item
        +int total_points
        +Redemption redemption
        +Product product
    }
    
    class CartService {
        +get_cart_items(user_id: str) List~Dict~
        +clear_cart(user_id: str) bool
    }
    
    class CreditBalance {
        +int current_balance
        +int total_spent
    }
    
    RedemptionService --> Redemption : creates/manages
    RedemptionService --> RedemptionItem : creates
    RedemptionService --> CartService : uses
    RedemptionService --> CreditBalance : updates
    Redemption "1" --> "*" RedemptionItem : contains
    RedemptionItem "*" --> "1" Product : references
```

### 4.4 前端 API 客户端类图

展示前端 API 客户端的详细结构。

```mermaid
classDiagram
    class ApiClient {
        -string baseURL
        +constructor(baseURL: string)
        -request~T~(endpoint: string, options: RequestInit) Promise~ApiResponse~T~~
        +get~T~(endpoint: string) Promise~ApiResponse~T~~
        +post~T~(endpoint: string, data: any) Promise~ApiResponse~T~~
        +put~T~(endpoint: string, data: any) Promise~ApiResponse~T~~
        +delete~T~(endpoint: string) Promise~ApiResponse~T~~
    }
    
    class AuthService {
        +login(credentials: LoginCredentials) Promise~LoginResponse~
        +logout() Promise~void~
        +getStoredUser() User
        +isAuthenticated() boolean
    }
    
    class ProductService {
        +getProducts(params: ProductQueryParams) Promise~ProductList~
        +getProduct(id: string) Promise~Product~
        +createProduct(data: ProductCreate) Promise~Product~
        +updateProduct(id: string, data: ProductUpdate) Promise~Product~
        +deleteProduct(id: string) Promise~void~
    }
    
    class CartService {
        +getCart() Promise~Cart~
        +addToCart(productId: string, quantity: int) Promise~void~
        +updateCartItem(productId: string, quantity: int) Promise~void~
        +removeFromCart(productId: string) Promise~void~
        +clearCart() Promise~void~
    }
    
    class AuthContext {
        +user: User
        +isLoading: boolean
        +isAuthenticated: boolean
        +login(credentials: LoginCredentials) Promise~void~
        +logout() Promise~void~
    }
    
    AuthService --> ApiClient : uses
    ProductService --> ApiClient : uses
    CartService --> ApiClient : uses
    AuthContext --> AuthService : uses
```

### 4.5 员工服务类图

展示员工管理服务的详细类结构和方法。

```mermaid
classDiagram
    class EmployeeService {
        -Session db
        -DatabaseService db_service
        +__init__(db: Session)
        +create_employee(employee_data: Dict) User
        +get_employee_by_id(user_id: str) User
        +get_employee_by_email(email: str) User
        +get_employees(department: str, role: str, status: str, skip: int, limit: int) List~User~
        +count_employees(department: str, role: str, status: str) int
        +update_employee(user_id: str, update_data: Dict) User
        +delete_employee(user_id: str) bool
        +get_departments() List~str~
        +get_employee_credit_balance(user_id: str) CreditBalance
    }
    
    class User {
        +string id
        +string cognito_user_id
        +string email
        +string full_name
        +string department
        +string role
        +string location
        +string status
        +datetime created_at
        +datetime updated_at
        +CreditBalance credit_balance
    }
    
    class CreditBalance {
        +string id
        +string user_id
        +int current_balance
        +int total_earned
        +int total_spent
        +datetime updated_at
    }
    
    class CognitoService {
        +create_user(email: str, name: str, department: str, role: str) bool
        +get_user(email: str) CognitoUser
    }
    
    class ValidationService {
        +validate_user_data(data: Dict) Dict
    }
    
    EmployeeService --> User : creates/manages
    EmployeeService --> CreditBalance : creates
    EmployeeService --> CognitoService : uses
    EmployeeService --> ValidationService : uses
    User "1" --> "1" CreditBalance : has
```

**员工创建流程说明**：

1. **数据验证**：
   - 使用 ValidationService 验证邮箱格式和必填字段
   - 检查邮箱是否已在数据库中存在

2. **用户 ID 生成**：
   - 生成 UUID 作为用户唯一标识
   - 同时用作 cognito_user_id（开发环境）

3. **数据库操作**：
   - 创建 User 记录
   - 创建 CreditBalance 记录（初始 100 分）

4. **Cognito 集成**：
   - 调用 CognitoService 创建用户
   - 设置初始密码 "password123"
   - 开发环境同步 Mock Cognito 的用户 ID

5. **错误处理**：
   - 邮箱重复：返回 409 Conflict
   - 验证失败：返回 400 Bad Request
   - Cognito 创建失败：回滚数据库操作

---


## 数据流说明

### 用户认证流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant WebApp as React 前端
    participant API as FastAPI 后端
    participant Cognito as AWS Cognito
    participant DB as 数据库
    
    User->>WebApp: 输入邮箱和密码
    WebApp->>API: POST /api/auth/login
    API->>Cognito: 验证用户凭证
    Cognito-->>API: 返回用户信息
    API->>DB: 查询用户详细信息
    DB-->>API: 返回用户数据
    API->>API: 生成 JWT Token
    API-->>WebApp: 返回 Token 和用户信息
    WebApp->>WebApp: 存储 Token 到 LocalStorage
    WebApp-->>User: 跳转到仪表板
```

### 产品兑换流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant WebApp as React 前端
    participant API as FastAPI 后端
    participant DB as 数据库
    
    User->>WebApp: 浏览产品
    WebApp->>API: GET /api/products
    API->>DB: 查询产品列表
    DB-->>API: 返回产品数据
    API-->>WebApp: 返回产品列表
    
    User->>WebApp: 添加产品到购物车
    WebApp->>API: POST /api/cart/items
    API->>DB: 检查库存和积分
    API->>DB: 添加到购物车
    DB-->>API: 确认添加
    API-->>WebApp: 返回成功
    
    User->>WebApp: 确认兑换
    WebApp->>API: POST /api/redemptions
    API->>DB: 检查积分余额
    API->>DB: 扣除积分
    API->>DB: 扣除库存
    API->>DB: 创建兑换订单
    API->>DB: 清空购物车
    DB-->>API: 确认完成
    API-->>WebApp: 返回订单信息
    WebApp-->>User: 显示兑换成功
```

### 员工创建流程

```mermaid
sequenceDiagram
    participant Admin as 管理员
    participant WebApp as React 前端<br/>EmployeeForm
    participant API as FastAPI 后端<br/>UserRoutes
    participant EmployeeService as EmployeeService
    participant ValidationService as ValidationService
    participant CognitoService as CognitoService
    participant DB as 数据库
    
    Admin->>WebApp: 点击"添加员工"按钮
    WebApp->>WebApp: 显示 EmployeeForm 表单
    Admin->>WebApp: 填写员工信息<br/>(邮箱、姓名、部门、角色)
    
    WebApp->>WebApp: 前端验证<br/>(邮箱格式、必填字段)
    
    WebApp->>API: POST /api/users/<br/>{email, full_name, department, role}
    
    API->>API: JWT 中间件验证<br/>管理员权限
    
    API->>EmployeeService: create_employee(employee_data)
    
    EmployeeService->>ValidationService: validate_user_data(employee_data)
    ValidationService-->>EmployeeService: 验证通过
    
    EmployeeService->>DB: 检查邮箱是否存在<br/>SELECT * FROM users WHERE email=?
    
    alt 邮箱已存在
        DB-->>EmployeeService: 邮箱重复
        EmployeeService-->>API: 抛出 409 Conflict
        API-->>WebApp: {success: false, message: "邮箱已存在"}
        WebApp-->>Admin: 显示错误提示
    else 邮箱可用
        EmployeeService->>EmployeeService: 生成 UUID 作为用户 ID
        
        EmployeeService->>DB: 创建用户记录<br/>INSERT INTO users
        DB-->>EmployeeService: 返回 User 对象
        
        EmployeeService->>CognitoService: create_user(email, name, dept, role)
        Note over CognitoService: 初始密码: "password123"
        CognitoService-->>EmployeeService: 创建成功
        
        Note over EmployeeService: 开发环境：同步 Mock Cognito ID
        
        EmployeeService->>DB: 创建积分余额<br/>INSERT INTO credit_balance<br/>(初始 100 分)
        DB-->>EmployeeService: 返回 CreditBalance
        
        EmployeeService-->>API: 返回完整 User 对象
        API-->>WebApp: {success: true, data: {employee: {...}}}
        
        WebApp->>WebApp: 关闭表单
        WebApp->>API: GET /api/users/<br/>刷新员工列表
        WebApp-->>Admin: 显示"员工创建成功"
    end
```

**关键步骤说明**：

1. **权限验证**：只有管理员可以创建员工
2. **邮箱唯一性**：系统检查邮箱是否已被使用
3. **自动初始化**：新员工自动获得 100 积分
4. **Cognito 集成**：在认证服务中创建用户账户
5. **初始密码**：开发环境使用固定密码 "password123"

---


## 安全架构

### 认证和授权机制

```mermaid
graph TB
    subgraph "认证流程"
        Login[用户登录]
        Cognito[AWS Cognito 验证]
        JWT[生成 JWT Token]
        Store[存储到 LocalStorage]
    end
    
    subgraph "授权流程"
        Request[API 请求]
        Middleware[JWT 中间件]
        Verify[验证 Token]
        CheckRole[检查用户角色]
        Access[访问资源]
    end
    
    Login --> Cognito
    Cognito --> JWT
    JWT --> Store
    
    Request --> Middleware
    Middleware --> Verify
    Verify --> CheckRole
    CheckRole --> Access
    
    style Login fill:#63b3ed,stroke:#2c5282
    style Cognito fill:#FF9900,stroke:#CC7A00
    style JWT fill:#48bb78,stroke:#22543d
    style Middleware fill:#8b5cf6,stroke:#7c3aed
    style CheckRole fill:#f59e0b,stroke:#d97706
```

### 安全特性

**认证 (Authentication)**:
- AWS Cognito 用户池管理
- JWT Token 认证机制
- Token 过期时间：30 分钟
- 开发环境支持 Mock Cognito

**授权 (Authorization)**:
- 基于角色的访问控制 (RBAC)
- 两种角色：employee (员工)、admin (管理员)
- JWT 中间件验证所有 API 请求
- 管理员专用路由保护

**数据安全**:
- 密码使用 bcrypt 哈希存储
- HTTPS 加密传输（生产环境）
- SQL 注入防护（SQLAlchemy ORM）
- XSS 防护（React 自动转义）

**CORS 配置**:
- 允许的源：localhost:3000, 127.0.0.1:3000
- 支持凭证传递
- 允许所有 HTTP 方法和头部

---

## API 端点概览

### 认证相关 (Auth)
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息
- `POST /api/auth/logout` - 用户登出
- `POST /api/auth/refresh` - 刷新 Token

### 产品管理 (Products)
- `GET /api/products` - 获取产品列表
- `GET /api/products/{id}` - 获取产品详情
- `POST /api/products` - 创建产品（管理员）
- `PUT /api/products/{id}` - 更新产品（管理员）
- `DELETE /api/products/{id}` - 删除产品（管理员）
- `GET /api/products/categories/list` - 获取分类列表

### 购物车 (Cart)
- `GET /api/cart` - 获取购物车
- `POST /api/cart/items` - 添加商品到购物车
- `PUT /api/cart/items/{product_id}` - 更新购物车商品
- `DELETE /api/cart/items/{product_id}` - 移除购物车商品
- `DELETE /api/cart` - 清空购物车

### 兑换管理 (Redemptions)
- `POST /api/redemptions` - 创建兑换订单
- `GET /api/redemptions` - 获取兑换列表
- `GET /api/redemptions/{id}` - 获取兑换详情
- `POST /api/redemptions/{id}/confirm` - 确认兑换（管理员）
- `POST /api/redemptions/{id}/cancel` - 取消兑换

### 用户管理 (Users)
- `GET /api/users/` - 获取员工列表（管理员）
- `GET /api/users/profile` - 获取当前用户资料
- `PUT /api/users/profile` - 更新当前用户资料
- `POST /api/users/` - 创建员工（管理员）⭐ 新增
- `PUT /api/users/{user_id}` - 更新员工信息
- `DELETE /api/users/{user_id}` - 删除员工（管理员）
- `GET /api/users/departments/list` - 获取部门列表
- `GET /api/redemptions/credits/balance` - 获取积分余额
- `GET /api/redemptions/credits/transactions` - 获取积分交易记录
- `POST /api/redemptions/credits/adjust` - 调整用户积分（管理员）

### 报告分析 (Reports)
- `GET /api/reports/dashboard` - 获取仪表板数据
- `GET /api/reports/redemptions` - 获取兑换报告
- `GET /api/reports/products` - 获取产品报告
- `GET /api/reports/users` - 获取用户报告

---


## 架构决策记录 (ADR)

### ADR-001: 选择 FastAPI 作为后端框架

**状态**: 已采纳

**背景**: 需要选择一个现代化的 Python Web 框架来构建 RESTful API。

**决策**: 选择 FastAPI 作为后端框架。

**理由**:
- 原生支持异步处理，性能优异
- 自动生成 OpenAPI 文档
- 内置数据验证（Pydantic）
- 类型提示支持，代码可维护性高
- 活跃的社区和丰富的生态系统

**后果**:
- 正面：开发效率高，API 文档自动生成，性能优秀
- 负面：团队需要学习异步编程模式

---

### ADR-002: 使用 SQLite 开发，PostgreSQL 生产

**状态**: 已采纳

**背景**: 需要选择合适的数据库方案，平衡开发便利性和生产环境需求。

**决策**: 开发环境使用 SQLite，生产环境使用 PostgreSQL (AWS RDS)。

**理由**:
- SQLite 无需安装，开发环境快速启动
- PostgreSQL 提供更好的并发性能和数据完整性
- SQLAlchemy ORM 抽象了数据库差异
- 支持平滑迁移到生产环境

**后果**:
- 正面：开发体验好，生产环境性能可靠
- 负面：需要注意两种数据库的细微差异

---

### ADR-003: 采用 React Context API 进行状态管理

**状态**: 已采纳

**背景**: 前端需要管理全局状态（如用户认证信息）。

**决策**: 使用 React Context API + useReducer 进行状态管理。

**理由**:
- 应用规模适中，不需要复杂的状态管理库
- Context API 是 React 内置功能，无需额外依赖
- useReducer 提供可预测的状态更新
- 学习曲线平缓

**后果**:
- 正面：代码简洁，依赖少，易于维护
- 负面：如果应用规模扩大，可能需要迁移到 Redux 等方案

---

### ADR-004: JWT Token 认证机制

**状态**: 已采纳

**背景**: 需要实现安全的用户认证和授权机制。

**决策**: 使用 JWT Token 进行认证，集成 AWS Cognito（开发环境使用 Mock）。

**理由**:
- JWT 无状态，易于扩展
- 支持跨域认证
- AWS Cognito 提供企业级用户管理
- Mock Cognito 方便本地开发

**后果**:
- 正面：安全可靠，易于扩展，开发体验好
- 负面：Token 过期需要刷新机制

---

### ADR-005: 分层架构设计

**状态**: 已采纳

**背景**: 需要清晰的代码组织结构，便于维护和扩展。

**决策**: 采用分层架构：Routes → Services → Models。

**理由**:
- 职责分离，代码清晰
- 业务逻辑集中在 Service 层
- 易于测试和维护
- 符合行业最佳实践

**后果**:
- 正面：代码结构清晰，易于维护和测试
- 负面：简单功能可能显得过度设计

---

## 关键术语表

| 中文术语 | 英文术语 | 说明 |
|---------|---------|------|
| 员工积分兑换系统 | Employee Points Redemption System | 系统名称 |
| 单页应用 | Single Page Application (SPA) | 前端架构模式 |
| 对象关系映射 | Object-Relational Mapping (ORM) | 数据库访问技术 |
| 表述性状态转移 | Representational State Transfer (REST) | API 设计风格 |
| JSON Web Token | JWT | 认证令牌格式 |
| 跨域资源共享 | Cross-Origin Resource Sharing (CORS) | 浏览器安全机制 |
| 基于角色的访问控制 | Role-Based Access Control (RBAC) | 授权机制 |
| 软删除 | Soft Delete | 数据删除策略 |
| 积分余额 | Credit Balance | 用户可用积分 |
| 兑换订单 | Redemption Order | 积分兑换记录 |

---

## 文档维护

### 更新历史

| 版本 | 日期 | 作者 | 变更说明 |
|-----|------|------|---------|
| 1.0 | 2024-01-01 | 系统架构师 | 初始版本，包含完整的 C4 模型 |
| 1.1 | 2024-12-26 | Kiro AI Agent | 添加员工创建功能：<br/>- 新增 EmployeeService 服务<br/>- 更新后端和前端组件图<br/>- 添加员工创建流程序列图<br/>- 新增 EmployeeService 类图<br/>- 更新 API 端点列表 |

### 维护指南

**何时更新此文档**:
- 添加新的主要功能模块
- 修改系统架构或技术栈
- 更改外部系统集成
- 重大的数据模型变更

**更新流程**:
1. 修改相应的 Mermaid 图表
2. 更新文字说明
3. 验证图表渲染正确
4. 更新版本号和更新历史
5. 提交代码审查

---

## 参考资料

- [C4 Model 官方网站](https://c4model.com/)
- [FastAPI 官方文档](https://fastapi.tiangolo.com/)
- [React 官方文档](https://react.dev/)
- [SQLAlchemy 文档](https://www.sqlalchemy.org/)
- [Mermaid 图表语法](https://mermaid.js.org/)
- [AWS Cognito 文档](https://docs.aws.amazon.com/cognito/)

---

**文档结束**
