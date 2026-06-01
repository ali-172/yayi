const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MedicalRecord = sequelize.define('MedicalRecord', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  appointment_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '关联预约ID（可选，用于追溯）'
  },
  customer_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '患者姓名'
  },
  customer_phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '患者电话'
  },
  customer_gender: {
    type: DataTypes.ENUM('男', '女', '其他'),
    allowNull: false,
    comment: '患者性别'
  },
  customer_age: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '患者年龄'
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '医师ID'
  },
  doctor_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '医师名字'
  },
  visit_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: '就诊日期'
  },
  chief_complaint: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '主诉'
  },
  present_illness: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '现病史'
  },
  examination: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '检查内容'
  },
  auxiliary_examination: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '辅助检查'
  },
  diagnosis: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '诊断'
  },
  treatment_plan: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '治疗方案'
  },
  treatment: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '治疗'
  },
  medical_advice: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '医嘱'
  },
  images: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: '影像图片',
    defaultValue: []
  },
  pdf_path: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '生成的PDF文件路径'
  }
}, {
  tableName: 'medical_records',
  comment: '病例表',
  indexes: [
    {
      fields: ['customer_phone'],
      name: 'idx_customer_phone'
    },
    {
      fields: ['doctor_id'],
      name: 'idx_doctor_id'
    },
    {
      fields: ['visit_date'],
      name: 'idx_visit_date'
    },
    {
      fields: ['doctor_id', 'visit_date'],
      name: 'idx_doctor_visit_date'
    }
  ]
});

module.exports = MedicalRecord;

