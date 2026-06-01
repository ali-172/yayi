/**
 * 会员等级体系数据库迁移脚本
 * 执行方式: node migrations/add-member-system.js
 */

require('dotenv').config();
const { sequelize } = require('../src/models');

async function migrate() {
  console.log('开始执行会员系统迁移...\n');

  try {
    // 1. 为users表添加member_level字段
    console.log('1. 添加users.member_level字段...');
    try {
      await sequelize.query(`
        ALTER TABLE users 
        ADD COLUMN member_level ENUM('normal', 'vip', 'platinum', 'gold') NOT NULL DEFAULT 'normal' 
        COMMENT '会员等级：normal-普通会员, vip-VIP会员, platinum-白金会员, gold-黄金会员'
      `);
      console.log('   ✓ member_level字段添加成功');
    } catch (err) {
      if (err.original?.code === 'ER_DUP_FIELDNAME') {
        console.log('   - member_level字段已存在，跳过');
      } else {
        throw err;
      }
    }

    // 2. 创建会员折扣配置表
    console.log('2. 创建member_discounts表...');
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS member_discounts (
        id INT NOT NULL AUTO_INCREMENT,
        member_level ENUM('normal', 'vip', 'platinum', 'gold') NOT NULL COMMENT '会员等级',
        project_type ENUM('basic', 'advanced') NOT NULL COMMENT '项目类型',
        discount_rate DECIMAL(3,2) NOT NULL DEFAULT 1.00 COMMENT '折扣率',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uk_level_type (member_level, project_type)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员折扣配置表'
    `);
    console.log('   ✓ member_discounts表创建成功');

    // 3. 插入默认会员等级门槛配置
    console.log('3. 插入会员等级门槛配置...');
    const thresholdConfigs = [
      { key: 'member_level_normal_threshold', value: '0', description: '普通会员等级所需积分门槛' },
      { key: 'member_level_vip_threshold', value: '688', description: 'VIP会员等级所需积分门槛' },
      { key: 'member_level_platinum_threshold', value: '5000', description: '白金会员等级所需积分门槛' },
      { key: 'member_level_gold_threshold', value: '15000', description: '黄金会员等级所需积分门槛' }
    ];
    
    for (const cfg of thresholdConfigs) {
      await sequelize.query(`
        INSERT INTO point_configs (\`key\`, value, description, created_at, updated_at) 
        VALUES (:key, :value, :description, NOW(), NOW())
        ON DUPLICATE KEY UPDATE updated_at = NOW()
      `, { replacements: cfg });
    }
    console.log('   ✓ 会员等级门槛配置插入成功');

    // 4. 插入默认折扣配置
    console.log('4. 插入默认折扣配置...');
    const discountConfigs = [
      { member_level: 'normal', project_type: 'basic', discount_rate: 0.90 },
      { member_level: 'normal', project_type: 'advanced', discount_rate: 0.95 },
      { member_level: 'vip', project_type: 'basic', discount_rate: 0.85 },
      { member_level: 'vip', project_type: 'advanced', discount_rate: 0.90 },
      { member_level: 'platinum', project_type: 'basic', discount_rate: 0.80 },
      { member_level: 'platinum', project_type: 'advanced', discount_rate: 0.90 },
      { member_level: 'gold', project_type: 'basic', discount_rate: 0.75 },
      { member_level: 'gold', project_type: 'advanced', discount_rate: 0.85 }
    ];
    
    for (const cfg of discountConfigs) {
      await sequelize.query(`
        INSERT INTO member_discounts (member_level, project_type, discount_rate) 
        VALUES (:member_level, :project_type, :discount_rate)
        ON DUPLICATE KEY UPDATE discount_rate = VALUES(discount_rate)
      `, { replacements: cfg });
    }
    console.log('   ✓ 默认折扣配置插入成功');

    // 5. 根据现有积分更新用户会员等级
    console.log('5. 更新现有用户会员等级...');
    const [result] = await sequelize.query(`
      UPDATE users u
      LEFT JOIN point_accounts pa ON u.id = pa.user_id
      SET u.member_level = CASE
        WHEN COALESCE(pa.total_earned, 0) >= 15000 THEN 'gold'
        WHEN COALESCE(pa.total_earned, 0) >= 5000 THEN 'platinum'
        WHEN COALESCE(pa.total_earned, 0) >= 688 THEN 'vip'
        ELSE 'normal'
      END
    `);
    console.log(`   ✓ 用户会员等级更新成功，影响 ${result.affectedRows || 0} 条记录`);

    console.log('\n✅ 会员系统迁移完成！');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ 迁移失败:', error.message);
    process.exit(1);
  }
}

migrate();
