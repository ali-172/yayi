const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { authenticate } = require('../middleware/auth');

// 获取可用时间槽（需要认证）
router.get('/available-slots', authenticate, appointmentController.getAvailableTimeSlots);

// 获取预约列表（需要认证）
router.get('/', authenticate, appointmentController.getList);

// 获取医师已核销客户（按手机号去重，需要认证）
router.get('/verified-customers', authenticate, appointmentController.getVerifiedCustomersByDoctor);

// 获取预约详情（需要认证）
router.get('/:id', authenticate, appointmentController.getDetail);

// 创建预约（需要认证）
router.post('/', authenticate, appointmentController.create);

// 更新预约（需要认证）
router.put('/:id', authenticate, appointmentController.update);

// 取消预约（需要认证）
router.put('/:id/cancel', authenticate, appointmentController.cancelAppointment);

// 删除预约（需要认证）
router.delete('/:id', authenticate, appointmentController.delete);

module.exports = router;

