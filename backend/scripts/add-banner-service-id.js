/**
 * 数据库迁移脚本：创建 banner_services 关联表
 * 运行方式：node add-banner-service-id.js
 */

require('dotenv').config();
const { sequelize } = require('../src/models');

async function migrate() {
  try {
    console.log('开始迁移：创建 banner_services 关联表...');

    // 检查表是否已存在
    const [results] = await sequelize.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_NAME = 'banner_services'
    `);

    if (results.length > 0) {
      console.log('banner_services 表已存在，跳过迁移');
    } else {
      // 创建关联表
      await sequelize.query(`
        CREATE TABLE banner_services (
          id INT AUTO_INCREMENT PRIMARY KEY,
          banner_id INT NOT NULL COMMENT '轮播图ID',
          service_id INT NOT NULL COMMENT '服务项目ID',
          UNIQUE KEY unique_banner_service (banner_id, service_id),
          FOREIGN KEY (banner_id) REFERENCES banners(id) ON DELETE CASCADE,
          FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
        ) COMMENT='轮播图与服务项目关联表'
      `);
      console.log('迁移成功：banner_services 表已创建');
    }

    // 检查并删除旧的 service_id 字段（如果存在）
    const [columns] = await sequelize.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'banners' AND COLUMN_NAME = 'service_id'
    `);

    if (columns.length > 0) {
      console.log('检测到旧的 service_id 字段，正在删除...');
      // 先删除外键约束（如果存在）
      try {
        await sequelize.query(`ALTER TABLE banners DROP FOREIGN KEY fk_banners_service`);
      } catch (e) {
        // 外键可能不存在，忽略错误
      }
      await sequelize.query(`ALTER TABLE banners DROP COLUMN service_id`);
      console.log('已删除旧的 service_id 字段');
    }

    console.log('迁移完成');
    process.exit(0);
  } catch (error) {
    console.error('迁移失败:', error.message);
    process.exit(1);
  }
}

migrate();
