/**
 * Coze 智能体插件路由
 */
const express = require('express');
const router = express.Router();
const cozeController = require('../controllers/cozeController');

// ==================== 配置接口 ====================

// 获取Coze配置
router.get('/config', cozeController.getConfig);

// ==================== Coze插件调用接口 ====================

// 获取门店列表
router.get('/stores', cozeController.getStores);

// 获取服务项目列表（支持按名称查询）
router.get('/services', cozeController.getServices);

// 获取医生列表（支持按名称查询）
router.get('/doctors', cozeController.getDoctors);

// 获取可预约时间（支持按名称查询）
router.get('/available-slots', cozeController.getAvailableSlots);

// 获取用户信息
router.get('/user-info', cozeController.getUserInfo);

// 创建预约（支持按名称指定）
router.post('/appointments', cozeController.createAppointment);

// 查询用户预约记录
router.get('/appointments', cozeController.getUserAppointments);

// 取消预约
router.post('/appointments/cancel', cozeController.cancelAppointment);

// ==================== 兼容旧接口 ====================
router.get('/stores/:store_id/services', cozeController.getStoreServices);
router.get('/services/:service_id/doctors', cozeController.getServiceDoctors);
router.post('/appointments/:appointment_id/cancel', cozeController.cancelAppointmentById);

module.exports = router;
