const Core = require('@alicloud/pop-core');
const config = require('../config/config');

/**
 * 生成 STS 会话名
 */
const buildRoleSessionName = (userId) => {
  const rawName = `admin-upload-${userId}-${Date.now()}`;
  return rawName.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 64);
};

/**
 * 规范化上传前缀，确保以 / 结尾
 */
const normalizeDirPrefix = (prefix) => {
  const safePrefix = String(prefix || 'designs').replace(/^\/+/, '');
  return safePrefix.endsWith('/') ? safePrefix : `${safePrefix}/`;
};

/**
 * 文件上传控制器（保留兼容旧的后端落盘上传）
 */
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: '未上传文件'
      });
    }
    
    // 构建图片URL
    const imageUrl = `/uploads/${req.file.filename}`;
    
    res.json({
      success: true,
      message: '上传成功',
      data: {
        url: imageUrl,
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('上传文件错误:', error);
    res.status(500).json({
      success: false,
      message: '上传文件失败',
      error: error.message
    });
  }
};

/**
 * 获取 OSS STS 临时凭证
 */
exports.getStsToken = async (req, res) => {
  try {
    config.validateOssStsConfig();

    const basePrefix = normalizeDirPrefix(config.oss.uploadDirPrefix);
    const datePath = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
    const dirPrefix = `${basePrefix}${req.user.id}/${datePath}/`;
    const policy = {
      Version: '1',
      Statement: [
        {
          Effect: 'Allow',
          Action: ['oss:PutObject'],
          Resource: [`acs:oss:*:*:${config.oss.bucket}/${dirPrefix}*`]
        }
      ]
    };

    const stsClient = new Core({
      accessKeyId: config.oss.accessKeyId,
      accessKeySecret: config.oss.accessKeySecret,
      endpoint: 'https://sts.aliyuncs.com',
      apiVersion: '2015-04-01'
    });

    const action = config.oss.stsRoleArn ? 'AssumeRole' : 'GetFederationToken';
    const commonParams = {
      DurationSeconds: config.oss.stsDurationSeconds,
      Policy: JSON.stringify(policy)
    };
    const actionParams = config.oss.stsRoleArn
      ? {
          ...commonParams,
          RoleArn: config.oss.stsRoleArn,
          RoleSessionName: buildRoleSessionName(req.user.id)
        }
      : {
          ...commonParams,
          Name: buildRoleSessionName(req.user.id)
        };

    const stsResponse = await stsClient.request(action, actionParams, {
      method: 'POST'
    });

    const credentials = stsResponse.Credentials || {};
    res.json({
      success: true,
      message: '获取 STS 凭证成功',
      data: {
        accessKeyId: credentials.AccessKeyId,
        accessKeySecret: credentials.AccessKeySecret,
        securityToken: credentials.SecurityToken,
        expiration: credentials.Expiration,
        region: config.oss.region,
        bucket: config.oss.bucket,
        endpoint: config.oss.endpoint,
        bucketDomain: config.oss.bucketDomain,
        dirPrefix
      }
    });
  } catch (error) {
    console.error('获取 OSS STS 凭证失败:', error);
    res.status(500).json({
      success: false,
      message: '获取 OSS STS 凭证失败',
      error: error.message
    });
  }
};

