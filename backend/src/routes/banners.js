const express = require('express');
const router = express.Router();
const bannerController = require('../controllers/bannerController');
const { authenticate } = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

// 获取轮播图列表
router.get('/', bannerController.getList);

// 获取轮播图详情
router.get('/:id', bannerController.getDetail);

// 创建轮播图（仅管理员）
router.post('/', authenticate, checkRole(['admin']), bannerController.create);

// 更新轮播图（仅管理员）
router.put('/:id', authenticate, checkRole(['admin']), bannerController.update);

// 删除轮播图（仅管理员）
router.delete('/:id', authenticate, checkRole(['admin']), bannerController.delete);

module.exports = router;

