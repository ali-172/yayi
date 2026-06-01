/**
 * 为门店表添加经纬度坐标字段
 */
const { Sequelize } = require('sequelize');
const sequelize = require('../src/config/database');

async function up() {
  const queryInterface = sequelize.getQueryInterface();
  
  // 检查字段是否已存在
  const tableInfo = await queryInterface.describeTable('stores');
  
  if (!tableInfo.latitude) {
    await queryInterface.addColumn('stores', 'latitude', {
      type: Sequelize.DECIMAL(10, 7),
      allowNull: true,
      comment: '纬度'
    });
    console.log('已添加 latitude 字段');
  }
  
  if (!tableInfo.longitude) {
    await queryInterface.addColumn('stores', 'longitude', {
      type: Sequelize.DECIMAL(10, 7),
      allowNull: true,
      comment: '经度'
    });
    console.log('已添加 longitude 字段');
  }
  
  console.log('迁移完成');
}

async function down() {
  const queryInterface = sequelize.getQueryInterface();
  
  await queryInterface.removeColumn('stores', 'latitude');
  await queryInterface.removeColumn('stores', 'longitude');
  
  console.log('回滚完成');
}

// 执行迁移
if (require.main === module) {
  up()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('迁移失败:', err);
      process.exit(1);
    });
}

module.exports = { up, down };
