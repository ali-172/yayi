const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ExaminationReport = sequelize.define('ExaminationReport', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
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
  customer_gender: {
    type: DataTypes.ENUM('男', '女', '其他'),
    allowNull: false,
    comment: '客户性别'
  },
  customer_age: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '客户年龄'
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '医师ID'
  },
  doctor_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '医师姓名'
  },
  store_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '门店ID'
  },
  store_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '门店名称（就诊机构）'
  },
  examination_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: '检查日期'
  },
  // 治疗前照片（必填，5张）
  before_photos: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
    comment: '治疗前照片：[{type: "正向位", url: "..."}, ...]'
  },
  // 治疗后照片（可选，5张）
  after_photos: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    comment: '治疗后照片：[{type: "正向位", url: "..."}, ...]'
  },
  // 牙齿标记数据
  teeth_marks: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {},
    comment: '牙齿标记：{11: {status: "normal/missing/abnormal", reason: "智齿/缺损/义齿"}, ...}'
  },
  // 评分（注意/及格/良好/健康）
  rating: {
    type: DataTypes.ENUM('注意', '及格', '良好', '健康'),
    allowNull: false,
    comment: '评分等级'
  },
  // 检查周期
  check_cycle: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '检查周期'
  },
  // 主诉（服务项目名称）
  chief_complaint: {
    type: DataTypes.STRING(200),
    allowNull: true,
    comment: '主诉（服务项目名称）'
  },
  // 医师建议
  doctor_advice: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '医师建议'
  },
  // 生成的报告图片（3张）
  report_images: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    comment: '报告图片路径数组（封面、对比页、正文页）'
  },
  // 状态
  status: {
    type: DataTypes.ENUM('draft', 'completed'),
    allowNull: false,
    defaultValue: 'draft',
    comment: '状态：draft-草稿，completed-已完成'
  }
}, {
  tableName: 'examination_reports',
  comment: '检查报告表',
  indexes: [
    {
      fields: ['customer_phone'],
      name: 'idx_exam_customer_phone'
    },
    {
      fields: ['doctor_id'],
      name: 'idx_exam_doctor_id'
    },
    {
      fields: ['examination_date'],
      name: 'idx_exam_date'
    },
    {
      fields: ['status'],
      name: 'idx_exam_status'
    }
  ]
});

module.exports = ExaminationReport;

