const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { Store } = require('../src/models');
const { sequelize } = require('../src/models');

const stores = [
  {
    id: 1,
    name: '阳光口腔-总店',
    address: '北京市朝阳区建国路1号',
    contact_phone: '010-88888888',
    image_url: 'https://via.placeholder.com/150',
    latitude: 39.9087,
    longitude: 116.3975
  },
  {
    id: 2,
    name: '阳光口腔-分店',
    address: '上海市浦东新区世纪大道100号',
    contact_phone: '021-66666666',
    image_url: 'https://via.placeholder.com/150',
    latitude: 31.2304,
    longitude: 121.4737
  }
];

async function seedStores() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');

    for (const storeData of stores) {
      const existingStore = await Store.findByPk(storeData.id);
      if (!existingStore) {
        await Store.create(storeData);
        console.log(`门店 '${storeData.name}' 创建成功。`);
      } else {
        console.log(`门店 '${storeData.name}' 已存在，跳过创建。`);
      }
    }
  } catch (error) {
    console.error('添加门店数据失败:', error);
  } finally {
    await sequelize.close();
    console.log('数据库连接关闭');
  }
}

seedStores();
