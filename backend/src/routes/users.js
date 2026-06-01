const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

// 所有用户管理路由需要身份验证
router.use(authenticate);

// 根据手机号获取用户（前台建档时使用）
router.get('/phone/:phone', checkRole(['admin', 'receptionist']), userController.getByPhone);

// 根据手机号获取或创建用户（前台建档时使用）
router.post('/get-or-create-by-phone', checkRole(['admin', 'receptionist']), userController.getOrCreateByPhone);

// 以下路由仅管理员可访问
router.use(checkRole(['admin']));

// 获取用户列表
router.get('/', userController.getList);

// 获取用户详情
router.get('/:id', userController.getDetail);

// 创建用户（前台账号）
router.post('/', userController.create);

// 更新用户
router.put('/:id', userController.update);

// 删除用户
router.delete('/:id', userController.delete);

module.exports = router;

