const express = require('express');
const router = express.Router();
const followUpRecordController = require('../controllers/followUpRecordController');

// 创建跟进记录
router.post('/', followUpRecordController.create);

// 根据客户档案ID获取跟进记录列表
router.get('/profile/:profileId', followUpRecordController.getListByProfileId);

// 获取跟进记录详情
router.get('/:id', followUpRecordController.getDetail);

// 更新跟进记录
router.put('/:id', followUpRecordController.update);

// 删除跟进记录
router.delete('/:id', followUpRecordController.delete);

module.exports = router;

