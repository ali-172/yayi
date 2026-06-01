# 上下文
文件名：TASK_ADD_TABBAR.md
创建于：2025-11-03
创建者：AI Assistant
关联协议：RIPER-5 + Multidimensional + Agent Protocol 

# 任务描述
为工人端添加底部导航栏，支持前台和医师两种角色的不同导航需求：

**前台导航**：首页（扫码）- 门店预约（占位）- 客户列表（占位）- 我的（显示门店名称）
**医师导航**：首页（占位）- 我的预约（已预约状态）- 我的客户（已核销客户）- 我的（显示医师和门店信息）

# 项目概述
医师预约系统工人端 - 基于 uni-app 的移动应用，支持前台和医师两种工作角色。

---
*以下部分由 AI 在协议执行过程中维护*
---

# 分析 (由 RESEARCH 模式填充)

**现有系统结构：**
- 工人端支持两种角色：前台（receptionist）和医师（doctor）
- 前台用户表有 `store_id` 字段关联门店
- 医师有独立 Doctor 表，通过 `user_id` 关联账号，通过 `store_id` 关联门店
- 现有页面：登录页 + 首页（扫码核销）
- User model: role 字段支持 'receptionist' 和 'doctor'
- Doctor model: user_id, store_id, name 等字段
- Store model: name, address 等字段

**后端接口现状：**
- ✅ 预约列表：支持 doctor_id、status 筛选
- ✅ 医师详情：GET /doctors/:id
- ✅ 门店详情：GET /stores/:id
- ❌ 缺少：获取当前用户关联的医师信息接口

**技术约束：**
- uni-app 原生 TabBar 是静态配置，无法动态切换
- 需要自定义 TabBar 组件支持角色区分

# 提议的解决方案 (由 INNOVATE 模式填充)

**采用方案：自定义 TabBar 组件**

**优势：**
1. 页面可复用性高
2. 维护成本低，逻辑集中
3. 扩展性好

**技术架构：**
1. 创建自定义 TabBar 组件（固定底部，角色判断，路由切换）
2. 创建 8 个 Tab 页面（前台 4 个 + 医师 4 个）
3. 后端新增接口：GET /doctors/my-info
4. userStore 扩展：增加 doctorInfo 和 storeInfo

# 实施计划 (由 PLAN 模式生成)

## 阶段 1：后端接口补充

### 1.1 新增医师信息查询接口
**文件**: backend/src/controllers/doctorController.js
**操作**: 添加 `getMyInfo` 方法
**逻辑**:
- 接收当前用户信息（从 req.user 获取）
- 根据 user_id 查询 Doctor 表
- 关联查询 Store 信息
- 返回医师和门店完整信息

### 1.2 添加路由配置
**文件**: backend/src/routes/doctors.js
**操作**: 添加路由 `GET /my-info`
**配置**: 需要 authenticate 中间件

### 1.3 测试接口
使用 Postman 或类似工具验证接口返回正确

## 阶段 2：前端 API 封装

### 2.1 创建医师 API
**文件**: worker/src/api/doctor.js（新建）
**内容**:
- `getMyDoctorInfo()`: 获取当前用户的医师信息

### 2.2 创建门店 API
**文件**: worker/src/api/store.js（新建）
**内容**:
- `getStoreDetail(id)`: 获取门店详情

## 阶段 3：状态管理扩展

### 3.1 扩展 userStore
**文件**: worker/src/store/user.js
**修改**:
- state 增加: `doctorInfo`, `storeInfo`
- getters 增加: `storeName`, `doctorName`
- actions 增加: `fetchDoctorInfo()`, `fetchStoreInfo()`

## 阶段 4：创建 TabBar 组件

### 4.1 创建 TabBar 配置文件
**文件**: worker/src/config/tabbar.js（新建）
**内容**: 定义前台和医师的 Tab 配置（图标、文字、路径）

### 4.2 创建 TabBar 组件
**文件**: worker/src/components/CustomTabBar/index.vue（新建）
**功能**:
- 接收 active 参数（当前激活的 Tab index）
- 根据 userStore.isReceptionist/isDoctor 渲染对应 Tab
- 处理 Tab 点击切换路由
- 样式：固定底部、图标 + 文字布局

## 阶段 5：创建前台页面

### 5.1 前台-首页（复用现有）
**操作**: 将 pages/home/home.vue 重命名为 pages/tabs/receptionist-home.vue
**修改**: 引入 CustomTabBar 组件，传入 active=0

### 5.2 前台-门店预约
**文件**: worker/src/pages/tabs/receptionist-appointments.vue（新建）
**内容**: 占位页面 + CustomTabBar（active=1）

### 5.3 前台-客户列表
**文件**: worker/src/pages/tabs/receptionist-customers.vue（新建）
**内容**: 占位页面 + CustomTabBar（active=2）

### 5.4 前台-我的
**文件**: worker/src/pages/tabs/receptionist-profile.vue（新建）
**内容**:
- 显示用户信息（头像、用户名、角色）
- 显示门店信息（门店名称、地址）
- 退出登录按钮
- CustomTabBar（active=3）

## 阶段 6：创建医师页面

### 6.1 医师-首页
**文件**: worker/src/pages/tabs/doctor-home.vue（新建）
**内容**: 占位页面 + CustomTabBar（active=0）

### 6.2 医师-我的预约
**文件**: worker/src/pages/tabs/doctor-appointments.vue（新建）
**功能**:
- 调用 API 获取当前医师的预约列表（status=booked）
- 展示预约卡片（客户姓名、服务项目、预约时间）
- CustomTabBar（active=1）

### 6.3 医师-我的客户
**文件**: worker/src/pages/tabs/doctor-customers.vue（新建）
**功能**:
- 调用 API 获取当前医师的预约列表（status=verified）
- 展示客户卡片（客户姓名、联系方式、服务项目）
- CustomTabBar（active=2）

### 6.4 医师-我的
**文件**: worker/src/pages/tabs/doctor-profile.vue（新建）
**内容**:
- 显示医师信息（医师名字、头像）
- 显示所属门店（门店名称、地址）
- 退出登录按钮
- CustomTabBar（active=3）

## 阶段 7：路由配置

### 7.1 更新 pages.json
**文件**: worker/src/pages.json
**操作**:
- 添加所有新页面的路由配置
- 设置合适的 navigationBarTitleText
- 移除原 home 路由，添加 receptionist-home 和 doctor-home

### 7.2 更新登录跳转逻辑
**文件**: worker/src/pages/login/login.vue
**修改**: 登录成功后根据角色跳转：
- 前台 → /pages/tabs/receptionist-home
- 医师 → /pages/tabs/doctor-home

## 阶段 8：优化和测试

### 8.1 优化 TabBar 图标
准备或使用 emoji 作为图标，确保视觉统一

### 8.2 添加页面切换动画
TabBar 切换时的过渡效果

### 8.3 测试所有功能
- 前台登录 → 验证 4 个 Tab 页面
- 医师登录 → 验证 4 个 Tab 页面
- 数据加载正确性
- 退出登录功能

---

## 实施检查清单

1. 后端：在 doctorController.js 中添加 getMyInfo 方法
2. 后端：在 doctors.js 路由中添加 GET /my-info
3. 前端：创建 worker/src/api/doctor.js 文件
4. 前端：创建 worker/src/api/store.js 文件
5. 前端：扩展 worker/src/store/user.js（state, getters, actions）
6. 前端：创建 worker/src/config/tabbar.js
7. 前端：创建 worker/src/components/CustomTabBar/index.vue
8. 前端：创建 worker/src/pages/tabs/receptionist-home.vue（迁移现有 home）
9. 前端：创建 worker/src/pages/tabs/receptionist-appointments.vue
10. 前端：创建 worker/src/pages/tabs/receptionist-customers.vue
11. 前端：创建 worker/src/pages/tabs/receptionist-profile.vue
12. 前端：创建 worker/src/pages/tabs/doctor-home.vue
13. 前端：创建 worker/src/pages/tabs/doctor-appointments.vue
14. 前端：创建 worker/src/pages/tabs/doctor-customers.vue
15. 前端：创建 worker/src/pages/tabs/doctor-profile.vue
16. 前端：更新 worker/src/pages.json 添加所有新页面路由
17. 前端：更新 worker/src/pages/login/login.vue 登录跳转逻辑
18. 测试：前台角色完整流程
19. 测试：医师角色完整流程
20. 优化：UI 样式和交互体验

# 当前执行步骤
> 已完成所有步骤

# 任务进度
*   2025-11-03 执行完成
    *   步骤：1-17 全部完成
    *   修改：
        - 后端：doctorController.js（新增 getMyInfo 方法）
        - 后端：doctors.js 路由（新增 /my-info 接口）
        - 前端：创建 api/doctor.js 和 api/store.js
        - 前端：扩展 store/user.js（新增医师和门店信息管理）
        - 前端：创建 config/tabbar.js 配置文件
        - 前端：创建 CustomTabBar 组件
        - 前端：创建 8 个 Tab 页面（前台 4 个 + 医师 4 个）
        - 前端：更新 pages.json 路由配置
        - 前端：更新 login.vue 登录跳转逻辑
    *   更改摘要：为工人端添加了完整的底部导航栏功能，支持前台和医师两种角色
    *   原因：执行计划步骤 1-17
    *   阻碍：无
    *   用户确认状态：待确认

# 最终审查
> 待用户测试后填写

