const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');
const { authenticate } = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

// 获取门店列表
router.get('/', storeController.getList);

// 获取门店的服务项目列表
router.get('/:id/services', storeController.getStoreServices);

// 获取门店详情
router.get('/:id', storeController.getDetail);

// 创建门店（仅管理员）
router.post('/', authenticate, checkRole(['admin']), storeController.create);

// 更新门店（仅管理员）
router.put('/:id', authenticate, checkRole(['admin']), storeController.update);

// 删除门店（仅管理员）
router.delete('/:id', authenticate, checkRole(['admin']), storeController.delete);

module.exports = router;

