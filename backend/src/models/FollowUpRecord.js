const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FollowUpRecord = sequelize.define('FollowUpRecord', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  customer_profile_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '关联客户档案ID'
  },
  follow_up_date: {
    type: DataTypes.DATE,
    allowNull: false,
    comment: '跟进日期'
  },
  follower_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '跟进人姓名'
  },
  follower_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '跟进人用户ID'
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: '跟进内容'
  },
  is_initial: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: '是否为初始记录（false-否，true-是）'
  }
}, {
  tableName: 'follow_up_records',
  comment: '跟进记录表'
});

module.exports = FollowUpRecord;

