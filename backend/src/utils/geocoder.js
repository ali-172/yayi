const https = require('https');

const TENCENT_MAP_KEY = 'JESBZ-6PZCL-5Z3PF-EG27R-UPSFO-5NFHF';

/**
 * 通过地址获取经纬度坐标
 * @param {string} address 地址字符串
 * @returns {Promise<{lat: number, lng: number} | null>} 坐标对象或null
 */
async function getCoordinates(address) {
  if (!address) {
    return null;
  }

  return new Promise((resolve) => {
    const encodedAddress = encodeURIComponent(address);
    const url = `https://apis.map.qq.com/ws/geocoder/v1?address=${encodedAddress}&key=${TENCENT_MAP_KEY}`;

    https.get(url, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          if (result.status === 0 && result.result && result.result.location) {
            resolve({
              lat: result.result.location.lat,
              lng: result.result.location.lng
            });
          } else {
            console.error('地理编码失败:', result.message || '未知错误');
            resolve(null);
          }
        } catch (error) {
          console.error('解析地理编码响应失败:', error);
          resolve(null);
        }
      });
    }).on('error', (error) => {
      console.error('地理编码请求失败:', error);
      resolve(null);
    });
  });
}

module.exports = { getCoordinates };
