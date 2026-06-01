const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Doctor = sequelize.define('Doctor', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  store_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '所属门店ID'
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '医师姓名'
  },
  introduction: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '医师介绍'
  },
  image_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '医师照片URL'
  },
  service_start_time: {
    type: DataTypes.TIME,
    allowNull: false,
    comment: '每天服务开始时间（如 09:00）'
  },
  service_end_time: {
    type: DataTypes.TIME,
    allowNull: false,
    comment: '每天服务结束时间（如 18:00）'
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '关联的用户账号ID'
  }
}, {
  tableName: 'doctors',
  comment: '医师表'
});

module.exports = Doctor;

