const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BannerService = sequelize.define('BannerService', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  banner_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '轮播图ID'
  },
  service_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '服务项目ID'
  }
}, {
  tableName: 'banner_services',
  comment: '轮播图与服务项目关联表',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['banner_id', 'service_id']
    }
  ]
});

module.exports = BannerService;
