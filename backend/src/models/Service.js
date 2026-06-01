const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Service = sequelize.define('Service', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '服务项目名称'
  },
  introduction: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '服务项目介绍'
  },
  image_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '服务项目图片URL'
  },
  service_start_time: {
    type: DataTypes.TIME,
    allowNull: false,
    comment: '服务开始时间（如 12:00）'
  },
  service_end_time: {
    type: DataTypes.TIME,
    allowNull: false,
    comment: '服务结束时间（如 16:00）'
  },
  slot_duration: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 30,
    comment: '时间槽时长（分钟）'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: '服务项目价格（元）'
  },
  project_type: {
    type: DataTypes.ENUM('advanced', 'basic'),
    allowNull: false,
    comment: '项目类型：advanced-高级项目，basic-基础项目'
  }
}, {
  tableName: 'services',
  comment: '服务项目表'
});

module.exports = Service;

