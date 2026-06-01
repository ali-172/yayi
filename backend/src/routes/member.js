const express = require('express');
const router = express.Router();
const memberController = require('../controllers/memberController');
const { authenticate, requireAdmin } = require('../middleware/auth');

// 用户端接口
router.get('/info', authenticate, memberController.getMemberInfo);
router.get('/service-prices/:serviceId', memberController.getServiceMemberPrices);

// 管理端接口
router.get('/level-thresholds', authenticate, requireAdmin, memberController.getLevelThresholds);
router.put('/level-thresholds', authenticate, requireAdmin, memberController.updateLevelThresholds);
router.get('/discounts', authenticate, requireAdmin, memberController.getDiscounts);
router.put('/discount', authenticate, requireAdmin, memberController.updateDiscount);
router.put('/discounts/batch', authenticate, requireAdmin, memberController.batchUpdateDiscounts);

module.exports = router;
