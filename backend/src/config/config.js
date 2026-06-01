const config = {
  // 服务器配置
  port: process.env.PORT || 3000,
  env: process.env.NODE_ENV || 'development',

  // JWT配置
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',

  // 微信小程序配置
  wechat: {
    appid: process.env.WX_APPID || '',
    appsecret: process.env.WX_APPSECRET || ''
  },

  // 文件上传配置
  uploadDir: 'uploads',
  maxFileSize: 5 * 1024 * 1024, // 5MB
  allowedImageTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],

  // OSS 配置（用于 STS 临时凭证下发）
  oss: {
    accessKeyId: process.env.OSS_ACCESS_KEY_ID || '',
    accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET || '',
    bucket: process.env.OSS_BUCKET || '',
    region: process.env.OSS_REGION || '',
    endpoint: process.env.OSS_ENDPOINT || '',
    bucketDomain: process.env.OSS_BUCKET_DOMAIN || '',
    stsRoleArn: process.env.OSS_STS_ROLE_ARN || '',
    stsDurationSeconds: Number(process.env.OSS_STS_DURATION_SECONDS || 900),
    uploadDirPrefix: process.env.OSS_UPLOAD_DIR_PREFIX || 'designs'
  },

  // 预约配置
  slotDuration: 30, // 时间槽时长（分钟）

  // 分页配置
  defaultPageSize: 10,
  maxPageSize: 100
};

/**
 * 校验 OSS STS 必要配置是否存在
 */
config.validateOssStsConfig = () => {
  const requiredConfig = [
    ['OSS_ACCESS_KEY_ID', config.oss.accessKeyId],
    ['OSS_ACCESS_KEY_SECRET', config.oss.accessKeySecret],
    ['OSS_BUCKET', config.oss.bucket],
    ['OSS_REGION', config.oss.region],
    ['OSS_ENDPOINT', config.oss.endpoint],
    ['OSS_BUCKET_DOMAIN', config.oss.bucketDomain]
  ];

  const missingKeys = requiredConfig
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missingKeys.length > 0) {
    throw new Error(`OSS STS 配置缺失: ${missingKeys.join(', ')}`);
  }
};

/**
 * 环境变量校验函数 - 在模块加载时检查关键环境变量
 * 使用 console.warn 提示，避免开发环境无法启动
 */
const validateEnvVariables = () => {
  const requiredEnvVars = [
    { key: 'JWT_SECRET', value: config.jwtSecret, desc: 'JWT 密钥' },
    { key: 'WX_APPSECRET', value: config.wechat.appsecret, desc: '微信小程序 AppSecret' },
    { key: 'WX_APPID', value: config.wechat.appid, desc: '微信小程序 AppID' }
  ];

  const missingVars = requiredEnvVars.filter(({ value }) => !value);

  if (missingVars.length > 0) {
    console.warn('\n========== 环境变量警告 ==========');
    console.warn('以下关键环境变量未设置，可能导致功能异常：\n');
    missingVars.forEach(({ key, desc }) => {
      console.warn(`  - ${key}: ${desc}`);
    });
    console.warn('\n请在 .env 文件中配置这些环境变量。');
    console.warn('================================\n');
  }
};

// 模块加载时执行环境变量校验
validateEnvVariables();

module.exports = config;

