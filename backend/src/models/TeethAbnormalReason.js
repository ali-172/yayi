const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TeethAbnormalReason = sequelize.define('TeethAbnormalReason', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '异常原因名称'
  },
  sort_order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: '排序顺序，数字越小越靠前'
  },
  is_enabled: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    comment: '是否启用'
  }
}, {
  tableName: 'teeth_abnormal_reasons',
  comment: '牙齿异常原因配置表',
  underscored: true
});

module.exports = TeethAbnormalReason;
