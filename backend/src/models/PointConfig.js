const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PointConfig = sequelize.define('PointConfig', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  key: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: '配置键'
  },
  value: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '配置值'
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: '配置描述'
  }
}, {
  tableName: 'point_configs',
  comment: '积分配置表',
  underscored: true
});

module.exports = PointConfig;
