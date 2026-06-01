const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

// 登录
router.post('/login', authController.login);

// 注册
router.post('/register', authController.register);

// 微信小程序登录
router.post('/wxlogin', authController.wxLogin);

// 获取当前用户信息（需要认证）
router.get('/me', authenticate, authController.me);

// 更新当前用户资料（需要认证）
router.put('/profile', authenticate, authController.updateProfile);

// 更新用户位置（需要认证）
router.put('/location', authenticate, authController.updateLocation);

module.exports = router;

