const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Banner = sequelize.define('Banner', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    comment: '轮播图标题'
  },
  image_url: {
    type: DataTypes.STRING(500),
    allowNull: false,
    comment: '图片URL'
  },
  detail_content: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '详情页内容'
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
  tableName: 'banners',
  comment: '轮播图表'
});

module.exports = Banner;

