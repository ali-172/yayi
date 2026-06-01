/**
 * Coze AI 配置
 */
module.exports = {
  // Coze API 基础地址
  apiBase: 'https://api.coze.cn',
  
  // Personal Access Token
  token: process.env.COZE_TOKEN || '',
  
  // 不同场景的机器人配置
  bots: {
    // AI客服机器人 (frontend-new)
    'ai-service': {
      botId: '7578715591277002804',
      name: 'AI智能客服'
    },
    // 牙科建议机器人 (worker)
    'dental-advice': {
      botId: '7580589141813952512',
      name: '牙科健康顾问'
    }
  }
};
