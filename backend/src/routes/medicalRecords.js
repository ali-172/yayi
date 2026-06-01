const express = require('express');
const router = express.Router();
const medicalRecordController = require('../controllers/medicalRecordController');
const { authenticate } = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

// 所有病例路由需要身份验证
router.use(authenticate);

// 创建病例（医师可访问）
router.post('/', checkRole(['admin', 'doctor']), medicalRecordController.create);

// 获取病例列表（医师可访问）
router.get('/', checkRole(['admin', 'doctor']), medicalRecordController.getList);

// 获取病例详情（医师可访问）
router.get('/:id', checkRole(['admin', 'doctor']), medicalRecordController.getDetail);

// 生成PDF（医师可访问）
router.post('/:id/generate-pdf', checkRole(['admin', 'doctor']), medicalRecordController.generatePdf);

// 删除病例（仅管理员可访问）
router.delete('/:id', checkRole(['admin']), medicalRecordController.delete);

module.exports = router;

