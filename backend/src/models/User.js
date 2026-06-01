const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true,
    comment: '用户名'
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: '密码（加密后）'
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    unique: true,
    comment: '手机号'
  },
  openid: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true,
    comment: '微信用户唯一标识'
  },
  unionid: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '微信开放平台唯一标识'
  },
  nickname: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '用户昵称'
  },
  avatar: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: '用户头像URL'
  },
  role: {
    type: DataTypes.ENUM('admin', 'receptionist', 'user', 'doctor'),
    allowNull: false,
    defaultValue: 'user',
    comment: '角色：admin-管理员, receptionist-前台, user-普通用户, doctor-医师'
  },
  store_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '关联门店ID（前台账号专用）'
  },
  member_level: {
    type: DataTypes.ENUM('normal', 'vip', 'platinum', 'gold'),
    allowNull: false,
    defaultValue: 'normal',
    comment: '会员等级：normal-普通会员, vip-VIP会员, platinum-白金会员, gold-黄金会员'
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 7),
    allowNull: true,
    comment: '用户当前位置纬度'
  },
  longitude: {
    type: DataTypes.DECIMAL(10, 7),
    allowNull: true,
    comment: '用户当前位置经度'
  },
  location_updated_at: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '位置更新时间'
  }
}, {
  tableName: 'users',
  comment: '用户表'
});

module.exports = User;

