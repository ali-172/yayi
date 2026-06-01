const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { authenticate } = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

// 获取服务项目列表
router.get('/', serviceController.getList);

// 获取服务项目的可用时间槽
router.get('/:id/available-slots', serviceController.getAvailableSlots);

// 获取能提供该服务的医师列表
router.get('/:id/doctors', serviceController.getServiceDoctors);

// 获取服务项目详情
router.get('/:id', serviceController.getDetail);

// 创建服务项目（仅管理员）
router.post('/', authenticate, checkRole(['admin']), serviceController.create);

// 更新服务项目（仅管理员）
router.put('/:id', authenticate, checkRole(['admin']), serviceController.update);

// 删除服务项目（仅管理员）
router.delete('/:id', authenticate, checkRole(['admin']), serviceController.delete);

module.exports = router;

