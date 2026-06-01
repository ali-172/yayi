const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MemberDiscount = sequelize.define('MemberDiscount', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  member_level: {
    type: DataTypes.ENUM('normal', 'vip', 'platinum', 'gold'),
    allowNull: false,
    comment: '会员等级：normal-普通会员, vip-VIP会员, platinum-白金会员, gold-黄金会员'
  },
  project_type: {
    type: DataTypes.ENUM('basic', 'advanced'),
    allowNull: false,
    comment: '项目类型：basic-基础项目, advanced-高端项目'
  },
  discount_rate: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: false,
    defaultValue: 1.00,
    comment: '折扣率，如0.9表示9折，0.85表示85折'
  }
}, {
  tableName: 'member_discounts',
  comment: '会员折扣配置表',
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['member_level', 'project_type']
    }
  ]
});

module.exports = MemberDiscount;
