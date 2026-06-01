const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Appointment = sequelize.define('Appointment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  service_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '服务项目ID'
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '用户ID（创建预约的用户）'
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '医师ID（可选）'
  },
  store_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '门店ID'
  },
  appointment_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: '预约日期'
  },
  appointment_time: {
    type: DataTypes.TIME,
    allowNull: false,
    comment: '预约时间槽（如 12:00, 12:30）'
  },
  customer_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '客户姓名'
  },
  customer_phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '客户电话'
  },
  status: {
    type: DataTypes.ENUM('booked', 'verified', 'cancelled'),
    allowNull: false,
    defaultValue: 'booked',
    comment: '状态：booked-已预约, verified-已核销, cancelled-已取消'
  },
  remark: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '备注'
  }
}, {
  tableName: 'appointments',
  comment: '预约表',
  indexes: [
    {
      unique: true,
      fields: ['service_id', 'appointment_date', 'appointment_time'],
      name: 'unique_appointment_slot'
    }
  ]
});

module.exports = Appointment;

