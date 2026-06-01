const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PointAccount = sequelize.define('PointAccount', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    comment: '用户ID'
  },
  balance: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: '当前积分余额'
  },
  total_earned: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: '累计获得积分'
  },
  total_spent: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: '累计消费积分'
  }
}, {
  tableName: 'point_accounts',
  comment: '积分账户表',
  underscored: true
});

module.exports = PointAccount;
