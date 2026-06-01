/**
 * 时间槽工具函数
 */

/**
 * 解析时间字符串为分钟数
 * @param {String} timeStr - 时间字符串（如 "09:00"）
 * @returns {Number} 分钟数
 */
const parseTime = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * 将分钟数格式化为时间字符串
 * @param {Number} minutes - 分钟数
 * @returns {String} 时间字符串（如 "09:00"）
 */
const formatTime = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
};

/**
 * 标准化时间格式，将 "HH:MM:SS" 或 "HH:MM" 统一转换为 "HH:MM"
 * @param {String} timeStr - 时间字符串（如 "13:30:00" 或 "13:30"）
 * @returns {String} 标准化后的时间字符串（如 "13:30"）
 */
const normalizeTime = (timeStr) => {
  // 处理 null/undefined
  if (!timeStr) return '';
  // 转换为字符串并去除空格
  const time = String(timeStr).trim();
  // 如果包含秒数（长度大于5），截取前5位 "HH:MM"
  if (time.length > 5) {
    return time.substring(0, 5);
  }
  return time;
};

/**
 * 生成时间槽数组
 * @param {String} startTime - 开始时间（如 "09:00"）
 * @param {String} endTime - 结束时间（如 "18:00"）
 * @param {Number} duration - 时间槽时长（分钟）
 * @returns {Array<String>} 时间槽数组
 */
const generateTimeSlots = (startTime, endTime, duration = 30) => {
  const slots = [];
  let currentMinutes = parseTime(startTime);
  const endMinutes = parseTime(endTime);
  
  while (currentMinutes < endMinutes) {
    slots.push(formatTime(currentMinutes));
    currentMinutes += duration;
  }
  
  return slots;
};

module.exports = {
  parseTime,
  formatTime,
  normalizeTime,
  generateTimeSlots
};

