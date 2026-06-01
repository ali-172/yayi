const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DoctorService = sequelize.define('DoctorService', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '医师ID'
  },
  service_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '服务项目ID'
  }
}, {
  tableName: 'doctor_services',
  comment: '医师-服务项目关联表'
});

module.exports = DoctorService;

