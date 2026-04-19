# 服务层设计

## 服务调用关系

```mermaid
graph TD
    subgraph Controllers
        AC[AuthController]
        PC[ProductController]
        CC[CartController]
        RC[RedemptionController]
        UC[UserController]
        RPC[ReportController]
    end

    subgraph Services
        AS[AuthService]
        PS[ProductService]
        CS[CartService]
        CRS[CreditService]
        RS[RedemptionService]
        ES[EmployeeService]
        ANS[AnalyticsService]
    end

    subgraph Repositories
        DB[Database]
        UR[UserRepository]
        PR[ProductRepository]
        CR[CartRepository]
        RR[RedemptionRepository]
        CRR[CreditRepository]
    end

    AC --> AS
    PC --> PS
    CC --> CS
    RC --> RS
    RC --> CRS
    UC --> ES
    RPC --> ANS

    RS --> CS
    RS --> CRS
    RS --> CR
    RS --> RR

    AS --> UR
    PS --> PR
    CS --> CR
    CS --> PR
    CRS --> CRR
    ES --> UR
    ES --> CRR
    ANS --> UR
    ANS --> PR
    ANS --> RR
    ANS --> CRR

    UR --> DB
    PR --> DB
    CR --> DB
    RR --> DB
    CRR --> DB
```

## 服务间调用规则

1. **Controller → Service**: 一对一调用，Controller 不直接访问 Repository
2. **Service → Repository**: Service 通过 Repository 访问数据库
3. **Service → Service**: 允许跨服务调用（如 RedemptionService 调用 CreditService 和 CartService）
4. **Repository → Database**: 所有 Repository 共享 Database 单例

## 数据库事务管理

- **Database 单例**: 全局唯一 SQLite 连接，通过 `Database::getInstance()` 获取
- **事务边界**: 在 Service 层管理事务
  - `RedemptionService::createRedemptionFromCart()` — 需要事务（扣积分 + 创建订单 + 清购物车）
  - `RedemptionService::cancelRedemption()` — 需要事务（退积分 + 更新状态）
  - `CreditService::adjustCredits()` — 需要事务（更新余额 + 记录交易）
- **简单操作**: 单条 SQL 不需要显式事务

## 错误处理策略

- Controller 层捕获 Service 层抛出的异常，转换为 HTTP 响应
- 使用自定义异常类：`NotFoundException`, `ValidationException`, `ForbiddenException`, `UnauthorizedException`
- 统一响应格式通过 `JsonHelper::successResponse()` 和 `JsonHelper::errorResponse()` 生成
