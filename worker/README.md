# 工人端 - 医师预约系统

基于 uni-app 框架开发的工人端应用，支持前台和医师角色登录。

## 功能特性

### 前台角色功能
- ✅ 账号密码登录
- ✅ 记住登录状态
- ✅ 扫码核销预约订单
- ✅ 查看预约详情
- ✅ 确认核销操作

### 医师角色功能
- ✅ 账号密码登录
- 🚧 功能开发中...

## 技术栈

- **框架**: uni-app 3.x
- **UI框架**: Vue 3 Composition API
- **状态管理**: Pinia
- **构建工具**: Vite
- **语言**: JavaScript

## 开发说明

### 安装依赖

```bash
npm install
```

### 运行开发

```bash
# H5端
npm run dev:h5

# 微信小程序
npm run dev:mp-weixin

# App
npm run dev:app-plus
```

### 编译打包

```bash
# H5端
npm run build:h5

# 微信小程序
npm run build:mp-weixin

# App
npm run build:app-plus
```

## 目录结构

```
worker/
├── src/
│   ├── api/              # API接口
│   │   ├── auth.js       # 认证相关
│   │   └── appointment.js # 预约相关
│   ├── pages/            # 页面
│   │   ├── login/        # 登录页
│   │   └── home/         # 首页/工作台
│   ├── store/            # 状态管理
│   │   └── user.js       # 用户状态
│   ├── utils/            # 工具函数
│   │   └── request.js    # HTTP请求封装
│   ├── App.vue           # 应用入口
│   ├── main.js           # 主入口
│   ├── pages.json        # 页面配置
│   └── manifest.json     # 应用配置
├── package.json
├── vite.config.js
└── README.md
```

## 使用说明

### 登录

1. 打开应用，进入登录页
2. 输入账号和密码（需要是前台或医师角色）
3. 可选择"记住登录"自动保存凭证
4. 点击登录按钮

### 扫码核销（前台）

1. 登录后进入首页
2. 点击"扫码核销"按钮
3. 扫描用户端显示的预约二维码
4. 查看预约详情并确认信息
5. 点击"确认核销"完成操作
6. 预约状态将变更为"已核销"

## 注意事项

- 只有 `receptionist`（前台）和 `doctor`（医师）角色可以登录
- 扫码功能需要相应平台的摄像头权限
- H5端扫码功能可能受浏览器限制
- 建议使用微信小程序或App端获得最佳体验

## 后端接口

工人端使用以下后端API：

- `POST /api/auth/login` - 登录
- `GET /api/appointments/:id` - 获取预约详情
- `PUT /api/appointments/:id` - 更新预约状态

后端地址配置在 `src/utils/request.js` 中的 `BASE_URL`。

## 角色说明

### 前台（receptionist）
- 主要负责核销客户预约
- 通过扫码快速完成核销流程

### 医师（doctor）
- 预留角色，功能开发中
- 后续可扩展医师相关功能

## 开发计划

- [ ] 医师端功能实现
- [ ] 核销统计功能
- [ ] 历史记录查询
- [ ] 数据报表展示

## 版本信息

- 当前版本: v1.0.0
- 更新时间: 2025-11-02

