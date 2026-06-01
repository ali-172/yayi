const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ActivityService = sequelize.define('ActivityService', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  activity_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'activities',
      key: 'id'
    },
    comment: '活动ID'
  },
  service_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'services',
      key: 'id'
    },
    comment: '服务项目ID'
  }
}, {
  tableName: 'activity_services',
  underscored: true,
  comment: '活动关联服务表',
  indexes: [
    {
      unique: true,
      fields: ['activity_id', 'service_id']
    }
  ]
});

module.exports = ActivityService;

