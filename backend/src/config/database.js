const { Sequelize } = require('sequelize');

// 数据库配置
const sequelize = new Sequelize({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  database: process.env.DB_NAME || 'doctor_appointment',
  username: process.env.DB_USER || '',
  password: process.env.DB_PASSWORD || '',
  dialect: 'mysql',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  timezone: '+08:00', // 东八区时区
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: true, // 使用下划线命名
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
});

module.exports = sequelize;

