const express = require('express');
const router = express.Router();

// 导入所有路由模块
const authRoutes = require('./auth');
const bannerRoutes = require('./banners');
const storeRoutes = require('./stores');
const doctorRoutes = require('./doctors');
const serviceRoutes = require('./services');
const userRoutes = require('./users');
const appointmentRoutes = require('./appointments');
const uploadRoutes = require('./upload');
const customerProfileRoutes = require('./customerProfiles');
const followUpRecordRoutes = require('./followUpRecords');
const medicalRecordRoutes = require('./medicalRecords');
const examinationReportRoutes = require('./examinationReports');
const activityRoutes = require('./activities');
const pointRoutes = require('./points');
const memberRoutes = require('./member');
const cozeRoutes = require('./coze');
const teethAbnormalReasonRoutes = require('./teethAbnormalReasons');
const notificationRoutes = require('./notifications');

// 挂载路由
router.use('/auth', authRoutes);
router.use('/banners', bannerRoutes);
router.use('/activities', activityRoutes);
router.use('/stores', storeRoutes);
router.use('/doctors', doctorRoutes);
router.use('/services', serviceRoutes);
router.use('/users', userRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/upload', uploadRoutes);
router.use('/customer-profiles', customerProfileRoutes);
router.use('/follow-up-records', followUpRecordRoutes);
router.use('/medical-records', medicalRecordRoutes);
router.use('/examination-reports', examinationReportRoutes);
router.use('/points', pointRoutes);
router.use('/member', memberRoutes);
router.use('/coze', cozeRoutes);
router.use('/teeth-abnormal-reasons', teethAbnormalReasonRoutes);
router.use('/notifications', notificationRoutes);

// 健康检查接口
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: '服务运行正常',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;

