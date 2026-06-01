/**
 * 为现有门店更新经纬度坐标
 */
const { Store } = require('../src/models');
const { getCoordinates } = require('../src/utils/geocoder');

async function updateExistingStores() {
  try {
    // 获取所有没有坐标的门店
    const stores = await Store.findAll({
      where: {
        latitude: null
      }
    });

    console.log(`找到 ${stores.length} 个需要更新坐标的门店`);

    for (const store of stores) {
      if (store.address) {
        console.log(`正在获取门店 "${store.name}" 的坐标...`);
        const coords = await getCoordinates(store.address);
        
        if (coords) {
          await store.update({
            latitude: coords.lat,
            longitude: coords.lng
          });
          console.log(`  -> 成功: ${coords.lat}, ${coords.lng}`);
        } else {
          console.log(`  -> 失败: 无法获取坐标`);
        }
        
        // 避免请求过快
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }

    console.log('更新完成');
  } catch (error) {
    console.error('更新失败:', error);
  } finally {
    process.exit(0);
  }
}

updateExistingStores();
