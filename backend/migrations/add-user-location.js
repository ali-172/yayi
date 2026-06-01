/**
 * 为用户表添加位置字段
 */
const { Sequelize } = require('sequelize');
const sequelize = require('../src/config/database');

async function up() {
  const queryInterface = sequelize.getQueryInterface();
  const tableInfo = await queryInterface.describeTable('users');
  
  if (!tableInfo.latitude) {
    await queryInterface.addColumn('users', 'latitude', {
      type: Sequelize.DECIMAL(10, 7),
      allowNull: true,
      comment: '用户当前位置纬度'
    });
    console.log('已添加 latitude 字段');
  }
  
  if (!tableInfo.longitude) {
    await queryInterface.addColumn('users', 'longitude', {
      type: Sequelize.DECIMAL(10, 7),
      allowNull: true,
      comment: '用户当前位置经度'
    });
    console.log('已添加 longitude 字段');
  }
  
  if (!tableInfo.location_updated_at) {
    await queryInterface.addColumn('users', 'location_updated_at', {
      type: Sequelize.DATE,
      allowNull: true,
      comment: '位置更新时间'
    });
    console.log('已添加 location_updated_at 字段');
  }
  
  console.log('用户位置字段迁移完成');
}

if (require.main === module) {
  up()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('迁移失败:', err);
      process.exit(1);
    });
}

module.exports = { up };
