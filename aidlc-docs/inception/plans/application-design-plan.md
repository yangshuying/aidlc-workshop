# 应用设计计划

## 概述
设计 C++/Drogon 后端的组件结构，映射现有 Python/FastAPI 的分层架构。

---

## 澄清问题

### Question 1
C++ 后端的代码组织方式偏好？

A) 按层分目录（controllers/, services/, models/, middleware/）— 与 Python 版本类似
B) 按功能模块分目录（auth/, product/, cart/, redemption/）— 每个模块包含自己的 controller+service+model
C) 扁平结构 — 所有源文件在同一目录
D) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 2
JSON 序列化/反序列化方案偏好？

A) nlohmann/json（最流行的 C++ JSON 库，易用）
B) Drogon 内置 JSON 支持（基于 jsoncpp）
C) RapidJSON（高性能）
D) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## 执行计划

### 阶段 1: 组件设计
- [x] 设计整体项目结构和目录布局
- [x] 定义 Controller 层组件（对应 Python routes）
- [x] 定义 Service 层组件（对应 Python services）
- [x] 定义 Model/Repository 层组件（对应 Python models + SQLite 操作）
- [x] 定义 Middleware 组件（JWT 认证）
- [x] 定义 Config/Utils 组件
- [x] 保存到 `aidlc-docs/inception/application-design/components.md`

### 阶段 2: 组件方法设计
- [x] 定义各 Controller 的路由处理方法签名
- [x] 定义各 Service 的业务方法签名
- [x] 定义 Repository 层的数据访问方法签名
- [x] 定义 Middleware 方法签名
- [x] 保存到 `aidlc-docs/inception/application-design/component-methods.md`

### 阶段 3: 服务层设计
- [x] 定义服务间的调用关系
- [x] 定义数据库事务管理策略
- [x] 保存到 `aidlc-docs/inception/application-design/services.md`

### 阶段 4: 依赖关系设计
- [x] 绘制组件依赖图
- [x] 定义通信模式
- [x] 保存到 `aidlc-docs/inception/application-design/component-dependency.md`
