const { User, PointAccount, PointConfig, MemberDiscount, Service } = require('../models');
const { Op } = require('sequelize');

// 会员等级门槛配置键
const LEVEL_THRESHOLD_KEYS = {
  normal: 'member_level_normal_threshold',
  vip: 'member_level_vip_threshold',
  platinum: 'member_level_platinum_threshold',
  gold: 'member_level_gold_threshold'
};

// 默认会员等级门槛
const DEFAULT_THRESHOLDS = {
  normal: 0,
  vip: 688,
  platinum: 5000,
  gold: 15000
};

// 默认折扣配置
const DEFAULT_DISCOUNTS = [
  { member_level: 'normal', project_type: 'basic', discount_rate: 0.9 },
  { member_level: 'normal', project_type: 'advanced', discount_rate: 0.95 },
  { member_level: 'vip', project_type: 'basic', discount_rate: 0.85 },
  { member_level: 'vip', project_type: 'advanced', discount_rate: 0.9 },
  { member_level: 'platinum', project_type: 'basic', discount_rate: 0.8 },
  { member_level: 'platinum', project_type: 'advanced', discount_rate: 0.9 },
  { member_level: 'gold', project_type: 'basic', discount_rate: 0.75 },
  { member_level: 'gold', project_type: 'advanced', discount_rate: 0.85 }
];

/**
 * 获取会员等级门槛配置
 */
exports.getLevelThresholds = async (req, res) => {
  try {
    const thresholds = {};
    for (const [level, key] of Object.entries(LEVEL_THRESHOLD_KEYS)) {
      const config = await PointConfig.findOne({ where: { key } });
      thresholds[level] = config ? parseInt(config.value) : DEFAULT_THRESHOLDS[level];
    }
    res.json({ success: true, data: thresholds });
  } catch (error) {
    console.error('获取会员等级门槛错误:', error);
    res.status(500).json({ success: false, message: '获取会员等级门槛失败', error: error.message });
  }
};

/**
 * 更新会员等级门槛配置（管理端）
 */
exports.updateLevelThresholds = async (req, res) => {
  try {
    const { thresholds } = req.body;
    if (!thresholds || typeof thresholds !== 'object') {
      return res.status(400).json({ success: false, message: '参数格式错误' });
    }

    for (const [level, value] of Object.entries(thresholds)) {
      const key = LEVEL_THRESHOLD_KEYS[level];
      if (!key) continue;
      const numValue = parseInt(value);
      if (isNaN(numValue) || numValue < 0) continue;
      
      await PointConfig.upsert({
        key,
        value: numValue.toString(),
        description: `${level}会员等级所需积分门槛`
      });
    }
    res.json({ success: true, message: '会员等级门槛更新成功' });
  } catch (error) {
    console.error('更新会员等级门槛错误:', error);
    res.status(500).json({ success: false, message: '更新会员等级门槛失败', error: error.message });
  }
};

/**
 * 获取折扣配置列表
 */
exports.getDiscounts = async (req, res) => {
  try {
    let discounts = await MemberDiscount.findAll({ order: [['member_level', 'ASC'], ['project_type', 'ASC']] });
    
    // 如果没有配置，初始化默认配置
    if (discounts.length === 0) {
      await MemberDiscount.bulkCreate(DEFAULT_DISCOUNTS);
      discounts = await MemberDiscount.findAll({ order: [['member_level', 'ASC'], ['project_type', 'ASC']] });
    }
    res.json({ success: true, data: discounts });
  } catch (error) {
    console.error('获取折扣配置错误:', error);
    res.status(500).json({ success: false, message: '获取折扣配置失败', error: error.message });
  }
};

/**
 * 更新折扣配置（管理端）
 */
exports.updateDiscount = async (req, res) => {
  try {
    const { member_level, project_type, discount_rate } = req.body;
    
    if (!member_level || !project_type || discount_rate === undefined) {
      return res.status(400).json({ success: false, message: '参数不完整' });
    }
    
    const rate = parseFloat(discount_rate);
    if (isNaN(rate) || rate <= 0 || rate > 1) {
      return res.status(400).json({ success: false, message: '折扣率必须在0-1之间' });
    }
    
    const [discount, created] = await MemberDiscount.upsert({
      member_level,
      project_type,
      discount_rate: rate
    });
    
    res.json({ success: true, message: '折扣配置更新成功', data: discount });
  } catch (error) {
    console.error('更新折扣配置错误:', error);
    res.status(500).json({ success: false, message: '更新折扣配置失败', error: error.message });
  }
};

/**
 * 批量更新折扣配置（管理端）
 */
exports.batchUpdateDiscounts = async (req, res) => {
  try {
    const { discounts } = req.body;
    if (!Array.isArray(discounts)) {
      return res.status(400).json({ success: false, message: '参数格式错误' });
    }
    
    for (const item of discounts) {
      const { member_level, project_type, discount_rate } = item;
      if (!member_level || !project_type || discount_rate === undefined) continue;
      
      const rate = parseFloat(discount_rate);
      if (isNaN(rate) || rate <= 0 || rate > 1) continue;
      
      await MemberDiscount.upsert({ member_level, project_type, discount_rate: rate });
    }
    
    res.json({ success: true, message: '折扣配置批量更新成功' });
  } catch (error) {
    console.error('批量更新折扣配置错误:', error);
    res.status(500).json({ success: false, message: '批量更新折扣配置失败', error: error.message });
  }
};

/**
 * 根据积分计算会员等级
 */
const calculateMemberLevel = async (totalEarned) => {
  const thresholds = {};
  for (const [level, key] of Object.entries(LEVEL_THRESHOLD_KEYS)) {
    const config = await PointConfig.findOne({ where: { key } });
    thresholds[level] = config ? parseInt(config.value) : DEFAULT_THRESHOLDS[level];
  }
  
  // 从高到低检查
  if (totalEarned >= thresholds.gold) return 'gold';
  if (totalEarned >= thresholds.platinum) return 'platinum';
  if (totalEarned >= thresholds.vip) return 'vip';
  return 'normal';
};

/**
 * 更新用户会员等级（内部调用）
 */
exports.updateUserMemberLevel = async (userId) => {
  try {
    const account = await PointAccount.findOne({ where: { user_id: userId } });
    if (!account) return { success: false, message: '积分账户不存在' };
    
    const newLevel = await calculateMemberLevel(account.total_earned);
    await User.update({ member_level: newLevel }, { where: { id: userId } });
    
    return { success: true, newLevel };
  } catch (error) {
    console.error('更新用户会员等级错误:', error);
    return { success: false, message: error.message };
  }
};

/**
 * 获取用户会员信息
 */
exports.getMemberInfo = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId, { attributes: ['id', 'member_level'] });
    const account = await PointAccount.findOne({ where: { user_id: userId } });
    
    // 获取门槛配置
    const thresholds = {};
    for (const [level, key] of Object.entries(LEVEL_THRESHOLD_KEYS)) {
      const config = await PointConfig.findOne({ where: { key } });
      thresholds[level] = config ? parseInt(config.value) : DEFAULT_THRESHOLDS[level];
    }
    
    // 计算下一等级所需积分
    const currentLevel = user?.member_level || 'normal';
    const totalEarned = account?.total_earned || 0;
    let nextLevel = null;
    let pointsToNextLevel = 0;
    
    const levelOrder = ['normal', 'vip', 'platinum', 'gold'];
    const currentIndex = levelOrder.indexOf(currentLevel);
    if (currentIndex < levelOrder.length - 1) {
      nextLevel = levelOrder[currentIndex + 1];
      pointsToNextLevel = Math.max(0, thresholds[nextLevel] - totalEarned);
    }
    
    res.json({
      success: true,
      data: {
        member_level: currentLevel,
        total_earned: totalEarned,
        balance: account?.balance || 0,
        thresholds,
        next_level: nextLevel,
        points_to_next_level: pointsToNextLevel
      }
    });
  } catch (error) {
    console.error('获取会员信息错误:', error);
    res.status(500).json({ success: false, message: '获取会员信息失败', error: error.message });
  }
};

/**
 * 获取服务的会员价格
 */
exports.getServiceMemberPrices = async (req, res) => {
  try {
    const { serviceId } = req.params;
    const service = await Service.findByPk(serviceId);
    
    if (!service) {
      return res.status(404).json({ success: false, message: '服务不存在' });
    }
    
    const discounts = await MemberDiscount.findAll({
      where: { project_type: service.project_type }
    });
    
    const price = parseFloat(service.price) || 0;
    const prices = {};
    
    for (const discount of discounts) {
      prices[discount.member_level] = {
        discount_rate: parseFloat(discount.discount_rate),
        member_price: Math.round(price * parseFloat(discount.discount_rate) * 100) / 100
      };
    }
    
    res.json({
      success: true,
      data: {
        service_id: service.id,
        original_price: price,
        project_type: service.project_type,
        member_prices: prices
      }
    });
  } catch (error) {
    console.error('获取服务会员价格错误:', error);
    res.status(500).json({ success: false, message: '获取服务会员价格失败', error: error.message });
  }
};

// 导出内部函数供其他模块使用
exports.calculateMemberLevel = calculateMemberLevel;
