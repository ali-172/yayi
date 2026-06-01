const bcrypt = require('bcryptjs');

/**
 * 加密密码
 * @param {String} password - 原始密码
 * @returns {Promise<String>} 加密后的密码
 */
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

/**
 * 验证密码
 * @param {String} password - 原始密码
 * @param {String} hashedPassword - 加密后的密码
 * @returns {Promise<Boolean>} 是否匹配
 */
const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

module.exports = {
  hashPassword,
  comparePassword
};

