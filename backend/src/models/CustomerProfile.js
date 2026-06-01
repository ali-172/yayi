const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CustomerProfile = sequelize.define('CustomerProfile', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    comment: '关联用户ID'
  },
  profile_number: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: '档案编号（自动生成）'
  },
  customer_avatar: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '客户头像URL'
  },
  customer_phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '客户手机号'
  },
  customer_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '客户名字'
  },
  medical_history: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '就诊情况'
  },
  registration_date: {
    type: DataTypes.DATE,
    allowNull: false,
    comment: '登记日期'
  },
  birth_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: '出生日期'
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '年龄（根据出生日期计算）'
  },
  gender: {
    type: DataTypes.ENUM('男', '女', '其他'),
    allowNull: false,
    comment: '性别'
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '电子邮箱'
  },
  home_address: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '家庭住址'
  },
  source_channel: {
    type: DataTypes.ENUM('会员推荐', '直接到店', '商家推荐', '朋友介绍', '直系亲属', '优抚人员'),
    allowNull: false,
    comment: '来源渠道'
  }
}, {
  tableName: 'customer_profiles',
  comment: '客户档案表'
});

module.exports = CustomerProfile;

