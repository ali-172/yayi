const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { User } = require('../src/models');
const { hashPassword } = require('../src/utils/hash');
const { sequelize } = require('../src/models');

const workers = [
  {
    username: 'receptionist1',
    password: 'password123',
    role: 'receptionist',
    store_id: 1,
    name: '前台-小张',
    phone: '13800000001'
  },
  {
    username: 'doctor1',
    password: 'password123',
    role: 'doctor',
    store_id: 1,
    name: '王医生',
    phone: '13800000002'
  },
  {
    username: 'doctor2',
    password: 'password123',
    role: 'doctor',
    store_id: 1,
    name: '李医生',
    phone: '13800000003'
  }
];

async function seedWorkers() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');

    for (const workerData of workers) {
      const existingUser = await User.findOne({ where: { username: workerData.username } });
      if (!existingUser) {
        const hashedPassword = await hashPassword(workerData.password);
        await User.create({ ...workerData, password: hashedPassword });
        console.log(`用户 '${workerData.username}' 创建成功。`);
      } else {
        console.log(`用户 '${workerData.username}' 已存在，跳过创建。`);
      }
    }
  } catch (error) {
    console.error('添加工人数据失败:', error);
  } finally {
    await sequelize.close();
    console.log('数据库连接关闭');
  }
}

seedWorkers();
