# API 契约和架构文档更新计划

## 任务概述

基于最后一次 git commit (e1733962 "add new employee feature") 的代码变更，更新以下参考文档：
- `ref/c4-architecture.md` - C4 架构模型文档
- `ref/api-contract.md` - API 契约文档

## 背景

前次任务 (`changelog/plan_code_create_employee.md`) 实现了员工创建功能，主要改动包括：

### 后端改动
1. **EmployeeService** (`backend/app/services/employee_service.py`)
   - 新增 `create_employee()` 方法
   - 实现用户 ID 生成和同步逻辑
   - 自动创建初始积分余额（100 分）
   - 集成 Cognito 用户创建

2. **UserRoutes** (`backend/app/routes/user_routes.py`)
   - 新增 `POST /api/users/` 端点（创建员工）
   - 修复 `update_current_user_profile` 中的死代码问题
   - 员工列表返回同时包含 `name` 和 `full_name` 字段

### 前端改动
1. **EmployeeForm** (`frontend/src/components/user/EmployeeForm.tsx`)
   - 新增员工表单组件
   - 支持创建和编辑两种模式
   - 使用 `full_name` 字段

2. **EmployeeManagement** (`frontend/src/pages/admin/EmployeeManagement.tsx`)
   - 新增"添加员工"按钮和功能
   - 集成 EmployeeForm 组件
   - 积分管理功能（部分实现）

3. **UserService** (`frontend/src/services/user.ts`)
   - 新增 `createEmployee()` 方法
   - 完善 API 调用逻辑

### 已知问题（来自 Refactor 部分）
- 字段命名不一致（`name` vs `full_name`）
- 后端有死代码（已在代码中存在）
- 积分调整 API 未完全实现
- 邮箱验证可能过于严格

## 执行步骤

### 第一阶段：分析代码变更

- [x] 1.1 查看后端新增的 API 端点和数据模型
- [x] 1.2 查看前端新增的组件和服务方法
- [x] 1.3 识别需要在文档中更新的部分

### 第二阶段：更新 API 契约文档 (ref/api-contract.md)

- [x] 2.1 更新"用户管理 (Users)"章节
  - [x] 添加 `POST /api/users/` 端点详细说明（创建员工）
  - [x] 明确 `full_name` vs `name` 字段的使用规范
  - [x] 更新员工列表响应格式（包含两个字段）
  
- [x] 2.2 更新"数据模型"章节
  - [x] 明确 User 模型中 `name` 和 `full_name` 的关系
  - [x] 添加字段说明：`name` 是 `full_name` 的别名（用于兼容）
  
- [x] 2.3 更新"前端 TypeScript 类型定义"章节
  - [x] 添加 `createEmployee()` 方法说明
  - [x] 更新 UserService 接口定义

- [x] 2.4 添加"员工创建流程"序列图
  - [x] 展示从前端表单提交到后端创建的完整流程
  - [x] 包含 Cognito 集成和积分初始化步骤

### 第三阶段：更新 C4 架构文档 (ref/c4-architecture.md)

- [x] 3.1 更新 Level 3 组件图 - 后端组件
  - [x] 确认 EmployeeService 在服务层的位置
  - [x] 更新 UserRoutes 的职责说明
  
- [x] 3.2 更新 Level 3 组件图 - 前端组件
  - [x] 添加 EmployeeForm 组件说明
  - [x] 更新 EmployeeManagement 页面功能描述
  
- [x] 3.3 更新 Level 4 代码图
  - [x] 添加 EmployeeService 类图
  - [x] 展示 `create_employee()` 方法和相关依赖
  
- [x] 3.4 更新"数据流说明"章节
  - [x] 添加"员工创建流程"序列图
  - [x] 展示用户创建、Cognito 集成、积分初始化的完整流程

- [x] 3.5 更新"API 端点概览"章节
  - [x] 添加 `POST /api/users/` 端点

### 第四阶段：文档质量检查

- [x] 4.1 验证所有 Mermaid 图表语法正确
  - API 契约文档：1 个序列图
  - C4 架构文档：13 个图表（包括新增的员工创建流程和 EmployeeService 类图）
- [x] 4.2 确保文档内部引用一致
  - `full_name` 字段使用一致
  - API 端点引用正确
- [x] 4.3 检查中英文术语使用规范
  - 术语使用统一
  - 代码示例使用 TypeScript 类型标注
- [x] 4.4 更新文档版本号和更新历史
  - API 契约文档：v1.0 → v1.1
  - C4 架构文档：v1.0 → v1.1

### 第五阶段：总结和交付

- [x] 5.1 生成文档变更摘要
- [x] 5.2 标记计划完成

## 文档变更摘要

### ref/api-contract.md 更新内容

**版本**: v1.0 → v1.1

**主要变更**:

1. **新增 API 端点文档** (5.4 创建员工)
   - 完整的端点说明：`POST /api/users/`
   - 详细的请求参数和响应格式
   - 安全提示（初始密码、生产环境建议）
   - 错误响应示例（400、409）
   - 前端调用示例

2. **更新数据模型** (User)
   - 明确 `full_name` 为标准字段
   - 说明 `name` 是 `full_name` 的别名（向后兼容）
   - 添加新员工初始化说明（100 积分、初始密码）

3. **更新前端服务模块**
   - 添加 `userService.createEmployee()` 方法说明
   - 列出 UserService 的所有方法

4. **新增业务流程章节**
   - 添加"员工创建流程"序列图
   - 详细的流程步骤说明（7 个步骤）
   - 包含前端验证、权限验证、数据验证、Cognito 集成、积分初始化

**影响范围**:
- 用户管理 API 章节
- 数据模型章节
- 前端服务调用章节
- 新增业务流程章节

---

### ref/c4-architecture.md 更新内容

**版本**: v1.0 → v1.1

**主要变更**:

1. **更新 Level 3 后端组件图**
   - 服务层新增 `EmployeeService`
   - 更新 UserRoutes 职责说明（添加"员工创建"）
   - 添加 EmployeeService 与其他组件的关系

2. **更新 Level 3 前端组件图**
   - 组件层新增 `UserComponents`（EmployeeForm、EmployeeList）
   - 服务层新增 `UserServiceFE`
   - 更新 AdminPages 与 UserComponents 的关系

3. **新增 Level 4 代码图** (4.5 员工服务类图)
   - EmployeeService 类图
   - 展示所有方法和依赖关系
   - 员工创建流程说明（5 个步骤）

4. **更新数据流说明**
   - 新增"员工创建流程"序列图
   - 详细的交互步骤（包含成功和失败路径）
   - 关键步骤说明（5 点）

5. **更新 API 端点概览**
   - 用户管理章节重新组织
   - 标记新增端点 `POST /api/users/` ⭐
   - 更新积分相关端点位置

6. **更新文档版本历史**
   - 记录 v1.1 的所有变更

**影响范围**:
- Level 3 组件图（后端和前端）
- Level 4 代码图
- 数据流说明
- API 端点概览
- 文档维护章节

---

## 技术细节总结

### 后端实现要点

1. **EmployeeService.create_employee()**
   - UUID 生成作为用户 ID
   - 邮箱唯一性检查
   - Cognito 用户创建（初始密码 "password123"）
   - 自动创建积分余额（100 分）
   - 开发环境 Mock Cognito ID 同步

2. **UserRoutes POST /api/users/**
   - 管理员权限验证（JWT 中间件）
   - 数据验证（ValidationService）
   - 错误处理（409 邮箱冲突、400 验证失败）

### 前端实现要点

1. **EmployeeForm 组件**
   - 支持创建和编辑两种模式
   - 使用 `full_name` 字段
   - Ant Design Form 验证

2. **EmployeeManagement 页面**
   - "添加员工"按钮
   - 集成 EmployeeForm 组件
   - 创建成功后刷新列表

3. **UserService.createEmployee()**
   - 调用 `POST /api/users/`
   - 错误处理和提示

### 字段命名规范

- **标准字段**: `full_name`（推荐在新代码中使用）
- **兼容字段**: `name`（`full_name` 的别名，后端同时返回）
- **策略**: 保持向后兼容，逐步迁移到 `full_name`

### 安全考虑

- ⚠️ 开发环境使用固定初始密码 "password123"
- ⚠️ 生产环境建议使用随机密码并通过邮件发送
- ⚠️ 建议要求用户首次登录时修改密码

---

## 验证清单

- [x] 所有 Mermaid 图表语法正确
- [x] API 端点文档完整（请求、响应、错误、示例）
- [x] 字段命名一致性（full_name vs name）
- [x] 前后端文档对应
- [x] 安全提示已添加
- [x] 版本号已更新
- [x] 更新历史已记录

---

**文档更新完成时间**: 2024-12-26  
**执行者**: Kiro AI Agent  
**状态**: ✅ 已完成

## 需要澄清的问题

### [Question] 字段命名标准化
当前代码中 `name` 和 `full_name` 混用，后端为了兼容返回两个字段。是否需要在文档中：
1. 明确推荐使用 `full_name` 作为标准字段？
2. 标记 `name` 为已弃用（deprecated）字段？
3. 还是保持当前的兼容性策略？

[Answer] 1

### [Question] 积分调整 API 状态
前端代码中积分调整功能使用了 fallback 逻辑（catch 块显示成功消息）。在文档中应该：
1. 标记该 API 为"部分实现"或"开发中"？
2. 还是假设该 API 已完全实现？

[Answer] 部分实现

### [Question] 死代码处理
`user_routes.py` 中的 `update_current_user_profile` 函数有死代码（两个 return 语句）。是否需要：
1. 在更新文档前先修复代码？
2. 还是在文档中按照正确的逻辑描述（忽略死代码）？

[Answer] 2

### [Question] 员工创建的初始密码
当前实现中新员工的初始密码是 "password123"。文档中是否需要：
1. 明确说明这是开发环境的默认密码？
2. 添加安全警告，建议生产环境使用随机密码？

[Answer] 2

## 预期成果

1. **ref/api-contract.md** 更新内容：
   - 新增员工创建 API 端点完整文档
   - 明确字段命名规范
   - 添加员工创建流程序列图
   - 更新前端服务调用示例

2. **ref/c4-architecture.md** 更新内容：
   - 更新组件图，反映新增的 EmployeeService 功能
   - 添加员工创建流程的数据流图
   - 更新 API 端点列表
   - 添加相关类图

## 注意事项

1. 保持文档风格和格式与现有文档一致
2. 所有 Mermaid 图表必须能正确渲染
3. 中英文术语使用保持一致性
4. 代码示例使用 TypeScript 类型标注
5. 更新文档版本历史记录

---

**计划创建时间**: 2024-12-26  
**计划创建者**: Kiro AI Agent  
**计划完成时间**: 2024-12-26  
**状态**: ✅ 已完成

