const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Activity = sequelize.define('Activity', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    comment: '活动名称'
  },
  description: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '活动展示内容/描述'
  },
  image_url: {
    type: DataTypes.STRING(500),
    allowNull: false,
    comment: '活动卡片图片URL'
  },
  detail_content: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '活动详情'
  },
  sort_order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: '排序顺序（数字越小越靠前）'
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    allowNull: false,
    defaultValue: 'active',
    comment: '状态：active-启用, inactive-禁用'
  }
}, {
  tableName: 'activities',
  underscored: true,
  comment: '营销活动表'
});

module.exports = Activity;

