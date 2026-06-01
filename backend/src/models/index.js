const sequelize = require('../config/database');
const User = require('./User');
const Banner = require('./Banner');
const Store = require('./Store');
const Doctor = require('./Doctor');
const Service = require('./Service');
const Appointment = require('./Appointment');
const DoctorService = require('./DoctorService');
const CustomerProfile = require('./CustomerProfile');
const FollowUpRecord = require('./FollowUpRecord');
const MedicalRecord = require('./MedicalRecord');
const ExaminationReport = require('./ExaminationReport');
const BannerService = require('./BannerService');
const Activity = require('./Activity');
const ActivityService = require('./ActivityService');
const PointAccount = require('./PointAccount');
const PointTransaction = require('./PointTransaction');
const PointConfig = require('./PointConfig');
const UserInvitation = require('./UserInvitation');
const MemberDiscount = require('./MemberDiscount');
const TeethAbnormalReason = require('./TeethAbnormalReason');
const Notification = require('./Notification');

// 定义模型关联关系

// Activity 和 Service 的多对多关系
Activity.belongsToMany(Service, {
  through: ActivityService,
  foreignKey: 'activity_id',
  otherKey: 'service_id',
  as: 'services'
});
Service.belongsToMany(Activity, {
  through: ActivityService,
  foreignKey: 'service_id',
  otherKey: 'activity_id',
  as: 'activities'
});

// Banner 和 Service 的多对多关系
Banner.belongsToMany(Service, {
  through: BannerService,
  foreignKey: 'banner_id',
  otherKey: 'service_id',
  as: 'services'
});
Service.belongsToMany(Banner, {
  through: BannerService,
  foreignKey: 'service_id',
  otherKey: 'banner_id',
  as: 'banners'
});

// User 和 Store 的关系
User.belongsTo(Store, { 
  foreignKey: 'store_id', 
  as: 'store',
  onDelete: 'SET NULL'
});
Store.hasMany(User, { 
  foreignKey: 'store_id', 
  as: 'users'
});

// Doctor 和 Store 的关系
Doctor.belongsTo(Store, { 
  foreignKey: 'store_id', 
  as: 'store',
  onDelete: 'CASCADE'
});
Store.hasMany(Doctor, { 
  foreignKey: 'store_id', 
  as: 'doctors'
});

// Doctor 和 User 的关系
Doctor.belongsTo(User, { 
  foreignKey: 'user_id', 
  as: 'user',
  onDelete: 'SET NULL'
});
User.hasOne(Doctor, { 
  foreignKey: 'user_id', 
  as: 'doctor'
});

// User 和 CustomerProfile 的关系
User.hasOne(CustomerProfile, {
  foreignKey: 'user_id',
  as: 'customer_profile',
  onDelete: 'CASCADE'
});
CustomerProfile.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
  onDelete: 'CASCADE'
});

// CustomerProfile 和 FollowUpRecord 的关系
CustomerProfile.hasMany(FollowUpRecord, {
  foreignKey: 'customer_profile_id',
  as: 'follow_up_records',
  onDelete: 'CASCADE'
});
FollowUpRecord.belongsTo(CustomerProfile, {
  foreignKey: 'customer_profile_id',
  as: 'customer_profile',
  onDelete: 'CASCADE'
});

// Appointment 和 Service 的关系
Appointment.belongsTo(Service, { 
  foreignKey: 'service_id', 
  as: 'service',
  onDelete: 'CASCADE'
});
Service.hasMany(Appointment, { 
  foreignKey: 'service_id', 
  as: 'appointments'
});

// Appointment 和 Store 的关系
Appointment.belongsTo(Store, { 
  foreignKey: 'store_id', 
  as: 'store',
  onDelete: 'CASCADE'
});
Store.hasMany(Appointment, { 
  foreignKey: 'store_id', 
  as: 'appointments'
});

// Appointment 和 Doctor 的关系（可选）
Appointment.belongsTo(Doctor, { 
  foreignKey: 'doctor_id', 
  as: 'doctor',
  onDelete: 'SET NULL'
});
Doctor.hasMany(Appointment, { 
  foreignKey: 'doctor_id', 
  as: 'appointments'
});

// Appointment 和 User 的关系（可选）
Appointment.belongsTo(User, { 
  foreignKey: 'user_id', 
  as: 'user',
  onDelete: 'SET NULL'
});
User.hasMany(Appointment, { 
  foreignKey: 'user_id', 
  as: 'appointments'
});

// Doctor 和 Service 的多对多关系
Doctor.belongsToMany(Service, {
  through: DoctorService,
  foreignKey: 'doctor_id',
  otherKey: 'service_id',
  as: 'services'
});
Service.belongsToMany(Doctor, {
  through: DoctorService,
  foreignKey: 'service_id',
  otherKey: 'doctor_id',
  as: 'doctors'
});

// MedicalRecord 和 Appointment 的关系（可选）
MedicalRecord.belongsTo(Appointment, {
  foreignKey: 'appointment_id',
  as: 'appointment',
  onDelete: 'SET NULL'
});
Appointment.hasMany(MedicalRecord, {
  foreignKey: 'appointment_id',
  as: 'medical_records',
  onDelete: 'SET NULL'
});

// MedicalRecord 和 Doctor 的关系
MedicalRecord.belongsTo(Doctor, {
  foreignKey: 'doctor_id',
  as: 'doctor',
  onDelete: 'CASCADE'
});
Doctor.hasMany(MedicalRecord, {
  foreignKey: 'doctor_id',
  as: 'medical_records',
  onDelete: 'CASCADE'
});

// ExaminationReport 和 Doctor 的关系
ExaminationReport.belongsTo(Doctor, {
  foreignKey: 'doctor_id',
  as: 'doctor',
  onDelete: 'CASCADE'
});
Doctor.hasMany(ExaminationReport, {
  foreignKey: 'doctor_id',
  as: 'examination_reports',
  onDelete: 'CASCADE'
});

// ExaminationReport 和 Store 的关系
ExaminationReport.belongsTo(Store, {
  foreignKey: 'store_id',
  as: 'store',
  onDelete: 'SET NULL'
});
Store.hasMany(ExaminationReport, {
  foreignKey: 'store_id',
  as: 'examination_reports',
  onDelete: 'SET NULL'
});

// PointAccount 和 User 的关系
PointAccount.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
  onDelete: 'CASCADE'
});
User.hasOne(PointAccount, {
  foreignKey: 'user_id',
  as: 'point_account',
  onDelete: 'CASCADE'
});

// PointTransaction 和 User 的关系
PointTransaction.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
  onDelete: 'CASCADE'
});
User.hasMany(PointTransaction, {
  foreignKey: 'user_id',
  as: 'point_transactions',
  onDelete: 'CASCADE'
});

// PointTransaction 和 Appointment 的关系
PointTransaction.belongsTo(Appointment, {
  foreignKey: 'appointment_id',
  as: 'appointment',
  onDelete: 'SET NULL'
});

// UserInvitation 关系
UserInvitation.belongsTo(User, {
  foreignKey: 'inviter_id',
  as: 'inviter',
  onDelete: 'CASCADE'
});

// Notification 和 User 的关系
Notification.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
  onDelete: 'CASCADE'
});
User.hasMany(Notification, {
  foreignKey: 'user_id',
  as: 'notifications',
  onDelete: 'CASCADE'
});
UserInvitation.belongsTo(User, {
  foreignKey: 'invitee_id',
  as: 'invitee',
  onDelete: 'CASCADE'
});

module.exports = {
  sequelize,
  User,
  Banner,
  Store,
  Doctor,
  Service,
  Appointment,
  DoctorService,
  BannerService,
  CustomerProfile,
  FollowUpRecord,
  MedicalRecord,
  ExaminationReport,
  Activity,
  ActivityService,
  PointAccount,
  PointTransaction,
  PointConfig,
  UserInvitation,
  MemberDiscount,
  TeethAbnormalReason,
  Notification
};

