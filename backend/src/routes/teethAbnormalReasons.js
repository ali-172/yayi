const express = require('express');
const router = express.Router();
const teethAbnormalReasonController = require('../controllers/teethAbnormalReasonController');
const { authenticate, requireAdmin } = require('../middleware/auth');

// 获取列表（公开接口，worker端需要调用）
router.get('/', authenticate, teethAbnormalReasonController.getList);

// 管理端接口（需要管理员权限）
router.post('/', authenticate, requireAdmin, teethAbnormalReasonController.create);
router.put('/:id', authenticate, requireAdmin, teethAbnormalReasonController.update);
router.delete('/:id', authenticate, requireAdmin, teethAbnormalReasonController.delete);

module.exports = router;
