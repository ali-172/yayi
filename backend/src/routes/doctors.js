const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { authenticate } = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

// 获取当前登录用户的医师信息（需要认证，工人端专用）
router.get('/my-info', authenticate, doctorController.getMyInfo);

// 获取医师列表
router.get('/', doctorController.getList);

// 获取医师详情
router.get('/:id', doctorController.getDetail);

// 创建医师（仅管理员）
router.post('/', authenticate, checkRole(['admin']), doctorController.create);

// 更新医师（仅管理员）
router.put('/:id', authenticate, checkRole(['admin']), doctorController.update);

// 删除医师（仅管理员）
router.delete('/:id', authenticate, checkRole(['admin']), doctorController.delete);

// 获取医师账号信息（仅管理员）
router.get('/:id/account', authenticate, checkRole(['admin']), doctorController.getAccount);

// 为医师创建账号（仅管理员）
router.post('/:id/account', authenticate, checkRole(['admin']), doctorController.createAccount);

// 修改医师账号密码（仅管理员）
router.put('/:id/account/password', authenticate, checkRole(['admin']), doctorController.updateAccountPassword);

// 删除医师账号（仅管理员）
router.delete('/:id/account', authenticate, checkRole(['admin']), doctorController.deleteAccount);

// 获取医师的服务项目列表（仅管理员）
router.get('/:id/services', authenticate, checkRole(['admin']), doctorController.getDoctorServices);

// 更新医师的服务项目配置（仅管理员）
router.put('/:id/services', authenticate, checkRole(['admin']), doctorController.updateDoctorServices);

module.exports = router;

