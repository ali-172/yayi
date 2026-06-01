const express = require('express');
const router = express.Router();
const pointController = require('../controllers/pointController');
const { authenticate, requireAdmin } = require('../middleware/auth');

// 用户端接口
router.get('/balance', authenticate, pointController.getBalance);
router.get('/transactions', authenticate, pointController.getTransactions);
router.get('/share-code', authenticate, pointController.generateShareCode);
router.post('/invitation', authenticate, pointController.recordInvitation);

// 管理端接口
router.get('/configs', authenticate, requireAdmin, pointController.getConfigs);
router.put('/configs', authenticate, requireAdmin, pointController.updateConfig);
router.get('/users', authenticate, requireAdmin, pointController.getUserPoints);

module.exports = router;
