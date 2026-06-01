const jwt = require('jsonwebtoken');
const config = require('../config/config');

/**
 * 生成JWT Token
 * @param {Object} payload - 要编码的数据
 * @returns {String} Token字符串
 */
const generateToken = (payload) => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn
  });
};

/**
 * 验证JWT Token
 * @param {String} token - Token字符串
 * @returns {Object} 解码后的数据
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, config.jwtSecret);
  } catch (error) {
    throw new Error('Token无效或已过期');
  }
};

module.exports = {
  generateToken,
  verifyToken
};

