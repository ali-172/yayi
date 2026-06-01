const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

// 上传图片（需要认证）
router.post('/', authenticate, upload.single('file'), uploadController.uploadImage);
// 获取 OSS STS 临时凭证（需要认证）
router.get('/sts', authenticate, uploadController.getStsToken);

module.exports = router;

