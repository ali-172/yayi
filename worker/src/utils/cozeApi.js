/**
 * Coze API 工具 - 用于获取检查评分和医师建议
 */

// 配置缓存
let cozeConfig = null;

/**
 * 从后端获取Coze配置
 */
async function fetchCozeConfig() {
  if (cozeConfig) {
    return cozeConfig;
  }
  
  return new Promise((resolve, reject) => {
    uni.request({
      url: 'http://localhost:3000/api/coze/config',
      method: 'GET',
      data: { scene: 'dental-advice' },
      success: (res) => {
        if (res.statusCode === 200 && res.data.success) {
          cozeConfig = res.data.data;
          resolve(cozeConfig);
        } else {
          reject(new Error(res.data?.message || '获取配置失败'));
        }
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
}

/**
 * 调用 Coze API 获取检查评分和医师建议
 */
export async function fetchDentalAdvice(params) {
  const { gender, age, existingTeeth, wisdomTeeth, damagedTeeth, dentures } = params;
  
  // 获取配置
  const config = await fetchCozeConfig();
  
  // 构建请求内容
  const content = `性别：${gender} 年龄：${age} 现有牙齿：${existingTeeth} 智齿：${wisdomTeeth} 缺损：${damagedTeeth} 义齿：${dentures}`;
  
  const requestData = {
    bot_id: config.botId,
    user_id: `user_${Date.now()}`,
    stream: true,
    auto_save_history: true,
    additional_messages: [
      {
        role: 'user',
        content: content,
        content_type: 'text'
      }
    ]
  };

  return new Promise((resolve, reject) => {
    uni.request({
      url: `${config.apiBase}/v3/chat`,
      method: 'POST',
      header: {
        'Authorization': `Bearer ${config.token}`,
        'Content-Type': 'application/json'
      },
      data: requestData,
      enableChunked: true,
      success: (res) => {
        try {
          const responseText = typeof res.data === 'string' ? res.data : JSON.stringify(res.data);
          const result = parseCozeResponse(responseText);
          resolve(result);
        } catch (err) {
          console.error('解析 Coze 响应失败:', err);
          reject(err);
        }
      },
      fail: (err) => {
        console.error('Coze API 请求失败:', err);
        reject(err);
      }
    });
  });
}

/**
 * 解析 Coze API 响应
 */
function parseCozeResponse(responseText) {
  let fullContent = '';
  const lines = responseText.split('\n');
  
  for (const line of lines) {
    if (line.startsWith('data:') && line.includes('"type":"answer"')) {
      try {
        const jsonStr = line.substring(5).trim();
        if (jsonStr && jsonStr !== '"[DONE]"') {
          const msg = JSON.parse(jsonStr);
          if (msg.type === 'answer' && msg.content) {
            fullContent += msg.content;
          }
        }
      } catch (e) {
        // 忽略解析错误
      }
    }
  }

  if (!fullContent) {
    try {
      const data = JSON.parse(responseText);
      if (data.messages) {
        const answerMsg = data.messages.find(m => m.type === 'answer');
        if (answerMsg) {
          fullContent = answerMsg.content;
        }
      }
    } catch (e) {
      // 忽略
    }
  }

  return parseRatingAndAdvice(fullContent);
}

/**
 * 从内容中解析评分和医师建议
 */
function parseRatingAndAdvice(content) {
  let rating = '';
  let advice = '';

  if (!content) {
    return { rating, advice };
  }

  const ratingMatch = content.match(/评分[:：]\s*(注意|及格|良好|健康)/);
  if (ratingMatch) {
    rating = ratingMatch[1].trim();
  }

  const adviceIndex = content.lastIndexOf('医师建议');
  if (adviceIndex !== -1) {
    let adviceStart = adviceIndex + 4;
    if (content[adviceStart] === ':' || content[adviceStart] === '：') {
      adviceStart++;
    }
    advice = content.substring(adviceStart).trim();
  }

  return { rating, advice };
}

/**
 * 从牙齿标记数据计算统计信息
 */
export function calculateTeethStats(teethMarks) {
  const totalTeeth = 32;
  
  let missingCount = 0;
  let wisdomTeeth = 0;
  let damagedTeeth = 0;
  let dentures = 0;

  Object.entries(teethMarks).forEach(([toothNum, mark]) => {
    if (mark.status === 'missing') {
      missingCount++;
    } else if (mark.status === 'abnormal') {
      switch (mark.reason) {
        case '智齿':
          wisdomTeeth++;
          break;
        case '缺损':
          damagedTeeth++;
          break;
        case '义齿':
          dentures++;
          break;
      }
    }
  });

  const existingTeeth = totalTeeth - missingCount;

  return {
    existingTeeth,
    wisdomTeeth,
    damagedTeeth,
    dentures
  };
}
