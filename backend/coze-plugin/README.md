# Coze 智能体插件接口 (V2)

本目录包含阳光口腔 AI 客服（小阳）使用的 Coze 智能体插件 API 接口定义文件。

## 接口列表

| 序号 | 接口名称 | 用途 | 必填参数 |
|------|----------|------|----------|
| 1 | getStores | 门店查询 | 无 |
| 2 | getServices | 项目查询 | 无 |
| 3 | getDoctors | 医生查询 | 无 |
| 4 | getAvailableSlots | 可预约时间查询 | service_name, doctor_name, date |
| 5 | getUserInfo | 用户信息查询 | user_id |
| 6 | getUserAppointments | 预约记录查询 | user_id |
| 7 | createAppointment | 创建预约 | user_id, store_name, service_name, doctor_name, appointment_date, appointment_time, customer_name, customer_phone |
| 8 | cancelAppointment | 取消预约 | user_id, appointment_id |

## 接口调用依赖关系

### 预约流程
1. 确认服务名称 → `getServices`
2. 确认门店名称 → `getStores`
3. 确认医生名称 → `getDoctors`
4. 确认日期
5. 查询可用时间 → `getAvailableSlots`
6. 确认时间
7. 查询用户信息 → `getUserInfo`（判断是否已绑定手机）
8. 确认姓名和手机号
9. 展示确认单，用户确认后 → `createAppointment`

### 取消预约流程
1. 查询待就诊预约 → `getUserAppointments` (status=booked)
2. 用户选择要取消的预约
3. 用户确认后 → `cancelAppointment`

## 状态说明

| 状态值 | 含义 |
|--------|------|
| booked | 待就诊 |
| verified | 已完成 |
| cancelled | 已取消 |

## 注意事项

- 所有接口使用名称参数（如 store_name、service_name）而非 ID
- 名称参数支持模糊匹配
- user_id 从系统消息中获取，不向用户索要
- 创建预约前必须调用 getAvailableSlots 确认时间可用
- 取消预约前必须调用 getUserAppointments 获取 appointment_id
