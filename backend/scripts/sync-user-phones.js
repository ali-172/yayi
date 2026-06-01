/**
 * 同步客户档案手机号到用户表
 * 用于修复历史数据
 */

const sequelize = require('../src/config/database');
const { User, CustomerProfile } = require('../src/models');

async function syncUserPhones() {
  try {
    console.log('========================================');
    console.log('同步客户档案手机号到用户表');
    console.log('========================================\n');

    // 查询所有客户档案
    const profiles = await CustomerProfile.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'phone', 'nickname', 'username']
      }]
    });

    console.log(`找到 ${profiles.length} 个客户档案\n`);

    let updatedCount = 0;
    let skippedCount = 0;

    for (const profile of profiles) {
      const user = profile.user;
      
      if (!user) {
        console.log(`档案 ${profile.id} (${profile.customer_name}): 未关联用户，跳过`);
        skippedCount++;
        continue;
      }

      if (!profile.customer_phone) {
        console.log(`档案 ${profile.id} (${profile.customer_name}): 档案无手机号，跳过`);
        skippedCount++;
        continue;
      }

      if (user.phone === profile.customer_phone) {
        console.log(`用户 ${user.id} (${user.nickname || user.username}): 手机号已同步，跳过`);
        skippedCount++;
        continue;
      }

      // 同步手机号
      const oldPhone = user.phone;
      await user.update({ phone: profile.customer_phone });
      
      console.log(`✅ 用户 ${user.id} (${user.nickname || user.username}): ${oldPhone || '空'} -> ${profile.customer_phone}`);
      updatedCount++;
    }

    console.log('\n========================================');
    console.log(`同步完成！更新: ${updatedCount}, 跳过: ${skippedCount}`);
    console.log('========================================');

    process.exit(0);
  } catch (error) {
    console.error('同步失败:', error);
    process.exit(1);
  }
}

syncUserPhones();
