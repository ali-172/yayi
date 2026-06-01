const express = require('express');
const router = express.Router();
const examinationReportController = require('../controllers/examinationReportController');
const { authenticate } = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

// 所有检查报告路由需要身份验证
router.use(authenticate);

// 用户获取自己的检查报告列表（用户端专用，需放在 /:id 路由之前）
router.get('/my-reports', examinationReportController.getMyReports);

// 用户获取自己的检查报告详情（用户端专用）
router.get('/my-reports/:id', examinationReportController.getMyReportDetail);

// 创建检查报告（医师可访问）
router.post('/', checkRole(['admin', 'doctor']), examinationReportController.create);

// 获取检查报告列表（医师可访问）
router.get('/', checkRole(['admin', 'doctor']), examinationReportController.getList);

// 获取检查报告详情（医师可访问）
router.get('/:id', checkRole(['admin', 'doctor']), examinationReportController.getDetail);

// 更新检查报告（医师可访问）
router.put('/:id', checkRole(['admin', 'doctor']), examinationReportController.update);

// 上传治疗后照片（医师可访问）
router.post('/:id/after-photos', checkRole(['admin', 'doctor']), examinationReportController.uploadAfterPhotos);

// 生成检查报告图片（医师可访问）
router.post('/:id/generate', checkRole(['admin', 'doctor']), examinationReportController.generateReport);

// 删除检查报告（仅管理员可访问）
router.delete('/:id', checkRole(['admin']), examinationReportController.delete);

module.exports = router;

