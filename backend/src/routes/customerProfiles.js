const express = require('express');
const router = express.Router();
const customerProfileController = require('../controllers/customerProfileController');
const { authenticate } = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

// 所有客户档案路由需要身份验证
router.use(authenticate);

// 根据用户ID获取客户档案（普通用户可访问，但只能查看自己的档案）
router.get('/user/:userId', customerProfileController.getByUserId);

// 根据客户电话获取客户档案（医师、管理员和前台可访问）
router.get('/phone/:phone', checkRole(['admin', 'doctor', 'receptionist']), customerProfileController.getByPhone);

// 获取客户档案列表（管理员和前台可访问）
router.get('/', checkRole(['admin', 'receptionist']), customerProfileController.getList);

// 创建客户档案（管理员和前台可访问）
router.post('/', checkRole(['admin', 'receptionist']), customerProfileController.create);

// 获取客户档案详情（管理员和前台可访问）
router.get('/:id', checkRole(['admin', 'receptionist']), customerProfileController.getDetail);

// 更新客户档案（管理员和前台可访问）
router.put('/:id', checkRole(['admin', 'receptionist']), customerProfileController.update);

// 删除客户档案（仅管理员可访问）
router.delete('/:id', checkRole(['admin']), customerProfileController.delete);

module.exports = router;

