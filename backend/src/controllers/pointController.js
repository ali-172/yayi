const { PointAccount, PointTransaction, PointConfig, UserInvitation, User, Appointment, Service } = require('../models');
const { updateUserMemberLevel } = require('./memberController');
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const axios = require('axios');
const config = require('../config/config');

// 默认积分配置
const DEFAULT_CONFIGS = {
  self_purchase_ratio: '1',      // 自购积分比例：1元=1积分
  share_reward_ratio: '0.2'      // 分享返利比例：1元=0.2积分
};

/**
 * 获取或创建用户积分账户
 */
const getOrCreatePointAccount = async (userId) => {
  let account = await PointAccount.findOne({ where: { user_id: userId } });
  if (!account) {
    account = await PointAccount.create({
      user_id: userId,
      balance: 0,
      total_earned: 0,
      total_spent: 0
    });
  }
  return account;
};

/**
 * 获取积分配置值
 */
const getConfigValue = async (key) => {
  const config = await PointConfig.findOne({ where: { key } });
  return config ? config.value : DEFAULT_CONFIGS[key];
};

/**
 * 获取用户积分余额
 */
exports.getBalance = async (req, res) => {
  try {
    const userId = req.user.id;
    const account = await getOrCreatePointAccount(userId);
    
    res.json({
      success: true,
      data: {
        balance: account.balance,
        total_earned: account.total_earned,
        total_spent: account.total_spent
      }
    });
  } catch (error) {
    console.error('获取积分余额错误:', error);
    res.status(500).json({
      success: false,
      message: '获取积分余额失败',
      error: error.message
    });
  }
};

/**
 * 获取积分流水记录
 */
exports.getTransactions = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, pageSize = 20, type } = req.query;
    
    const where = { user_id: userId };
    if (type) where.type = type;
    
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    const { count, rows } = await PointTransaction.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset
    });
    
    res.json({
      success: true,
      data: {
        list: rows,
        total: count,
        page: parseInt(page),
        pageSize: limit
      }
    });
  } catch (error) {
    console.error('获取积分流水错误:', error);
    res.status(500).json({
      success: false,
      message: '获取积分流水失败',
      error: error.message
    });
  }
};

/**
 * 生成用户专属分享码（小程序码）
 */
exports.generateShareCode = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // 获取微信access_token
    const tokenRes = await axios.get('https://api.weixin.qq.com/cgi-bin/token', {
      params: {
        grant_type: 'client_credential',
        appid: config.wechat.appid,
        secret: config.wechat.appsecret
      }
    });
    
    if (tokenRes.data.errcode) {
      return res.status(500).json({
        success: false,
        message: '获取access_token失败: ' + tokenRes.data.errmsg
      });
    }
    
    const accessToken = tokenRes.data.access_token;
    
    // 生成小程序码
    // 注意：page参数必须是已发布的小程序中存在的页面
    // 如果小程序未发布，不要传page参数，会默认进入首页
    const qrcodeRes = await axios.post(
      `https://api.weixin.qq.com/wxa/getwxacodeunlimit?access_token=${accessToken}`,
      {
        scene: `inviter=${userId}`,
        // page: 'pages/tabs/home/home', // 小程序发布后可启用此行
        width: 280,
        auto_color: false,
        line_color: { r: 0, g: 0, b: 0 },
        env_version: 'trial' // 使用体验版，可选值：release(正式版)、trial(体验版)、develop(开发版)
      },
      { responseType: 'arraybuffer' }
    );
    
    // 检查是否返回错误（JSON格式）
    const contentType = qrcodeRes.headers['content-type'];
    if (contentType && contentType.includes('application/json')) {
      const errorData = JSON.parse(qrcodeRes.data.toString());
      return res.status(500).json({
        success: false,
        message: '生成小程序码失败: ' + errorData.errmsg
      });
    }
    
    // 返回base64图片
    const base64 = Buffer.from(qrcodeRes.data).toString('base64');
    
    res.json({
      success: true,
      data: {
        qrcode: `data:image/png;base64,${base64}`
      }
    });
  } catch (error) {
    console.error('生成分享码错误:', error);
    res.status(500).json({
      success: false,
      message: '生成分享码失败',
      error: error.message
    });
  }
};

/**
 * 记录邀请关系
 */
exports.recordInvitation = async (req, res) => {
  try {
    const inviteeId = req.user.id;
    const { inviter_id } = req.body;
    
    if (!inviter_id) {
      return res.status(400).json({
        success: false,
        message: '邀请者ID不能为空'
      });
    }
    
    // 不能自己邀请自己
    if (inviteeId === parseInt(inviter_id)) {
      return res.status(400).json({
        success: false,
        message: '不能邀请自己'
      });
    }
    
    // 检查邀请者是否存在
    const inviter = await User.findByPk(inviter_id);
    if (!inviter) {
      return res.status(404).json({
        success: false,
        message: '邀请者不存在'
      });
    }
    
    // 检查是否已有邀请关系
    const existing = await UserInvitation.findOne({ where: { invitee_id: inviteeId } });
    if (existing) {
      return res.json({
        success: true,
        message: '已存在邀请关系',
        data: { already_invited: true }
      });
    }
    
    // 创建邀请关系
    await UserInvitation.create({
      inviter_id: parseInt(inviter_id),
      invitee_id: inviteeId
    });
    
    res.json({
      success: true,
      message: '邀请关系记录成功',
      data: { already_invited: false }
    });
  } catch (error) {
    console.error('记录邀请关系错误:', error);
    res.status(500).json({
      success: false,
      message: '记录邀请关系失败',
      error: error.message
    });
  }
};

/**
 * 核销时发放积分（内部调用）
 */
exports.grantPointsOnVerify = async (appointmentId) => {
  const t = await sequelize.transaction();
  
  try {
    // 获取预约信息
    const appointment = await Appointment.findByPk(appointmentId, {
      include: [{ model: Service, as: 'service' }]
    });
    
    if (!appointment || !appointment.user_id) {
      await t.rollback();
      return { success: false, message: '预约不存在或无关联用户' };
    }
    
    const price = parseFloat(appointment.service?.price || 0);
    if (price <= 0) {
      await t.rollback();
      return { success: false, message: '服务价格无效' };
    }
    
    // 获取积分配置
    const selfRatio = parseFloat(await getConfigValue('self_purchase_ratio'));
    const shareRatio = parseFloat(await getConfigValue('share_reward_ratio'));
    
    // 计算自购积分
    const selfPoints = Math.floor(price * selfRatio);
    
    // 给购买者发放积分
    const buyerAccount = await getOrCreatePointAccount(appointment.user_id);
    const newBuyerBalance = buyerAccount.balance + selfPoints;
    
    await buyerAccount.update({
      balance: newBuyerBalance,
      total_earned: buyerAccount.total_earned + selfPoints
    }, { transaction: t });
    
    await PointTransaction.create({
      user_id: appointment.user_id,
      type: 'earn',
      amount: selfPoints,
      source: 'self_purchase',
      appointment_id: appointmentId,
      description: `服务核销获得积分：${appointment.service?.name || ''}`,
      balance_after: newBuyerBalance
    }, { transaction: t });
    
    // 检查是否有邀请关系，给邀请者发放返利积分
    const invitation = await UserInvitation.findOne({
      where: { invitee_id: appointment.user_id }
    });
    
    if (invitation) {
      const sharePoints = Math.floor(price * shareRatio);
      if (sharePoints > 0) {
        const inviterAccount = await getOrCreatePointAccount(invitation.inviter_id);
        const newInviterBalance = inviterAccount.balance + sharePoints;
        
        await inviterAccount.update({
          balance: newInviterBalance,
          total_earned: inviterAccount.total_earned + sharePoints
        }, { transaction: t });
        
        await PointTransaction.create({
          user_id: invitation.inviter_id,
          type: 'earn',
          amount: sharePoints,
          source: 'share_reward',
          appointment_id: appointmentId,
          related_user_id: appointment.user_id,
          description: `分享返利积分：${appointment.service?.name || ''}`,
          balance_after: newInviterBalance
        }, { transaction: t });
      }
    }
    
    await t.commit();
    
    // 更新购买者会员等级
    await updateUserMemberLevel(appointment.user_id);
    
    // 如果有邀请者，也更新邀请者会员等级
    if (invitation) {
      await updateUserMemberLevel(invitation.inviter_id);
    }
    
    return { success: true };
  } catch (error) {
    await t.rollback();
    console.error('发放积分错误:', error);
    return { success: false, message: error.message };
  }
};


/**
 * 获取积分配置列表（管理端）
 */
exports.getConfigs = async (req, res) => {
  try {
    let configs = await PointConfig.findAll();
    
    // 如果没有配置，初始化默认配置
    if (configs.length === 0) {
      const defaultConfigs = [
        { key: 'self_purchase_ratio', value: '1', description: '自购积分比例（1元=X积分）' },
        { key: 'share_reward_ratio', value: '0.2', description: '分享返利比例（1元=X积分）' }
      ];
      
      for (const cfg of defaultConfigs) {
        await PointConfig.create(cfg);
      }
      
      configs = await PointConfig.findAll();
    }
    
    res.json({
      success: true,
      data: configs
    });
  } catch (error) {
    console.error('获取积分配置错误:', error);
    res.status(500).json({
      success: false,
      message: '获取积分配置失败',
      error: error.message
    });
  }
};

/**
 * 更新积分配置（管理端）
 */
exports.updateConfig = async (req, res) => {
  try {
    const { key, value } = req.body;
    
    if (!key || value === undefined) {
      return res.status(400).json({
        success: false,
        message: '配置键和值不能为空'
      });
    }
    
    // 验证值是否为有效数字
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue < 0) {
      return res.status(400).json({
        success: false,
        message: '配置值必须是非负数'
      });
    }
    
    const [config, created] = await PointConfig.findOrCreate({
      where: { key },
      defaults: { value: value.toString(), description: '' }
    });
    
    if (!created) {
      await config.update({ value: value.toString() });
    }
    
    res.json({
      success: true,
      message: '配置更新成功',
      data: config
    });
  } catch (error) {
    console.error('更新积分配置错误:', error);
    res.status(500).json({
      success: false,
      message: '更新积分配置失败',
      error: error.message
    });
  }
};

/**
 * 获取用户积分列表（管理端）
 */
exports.getUserPoints = async (req, res) => {
  try {
    const { page = 1, pageSize = 20, keyword } = req.query;
    
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    const userWhere = {};
    if (keyword) {
      userWhere[Op.or] = [
        { nickname: { [Op.like]: `%${keyword}%` } },
        { phone: { [Op.like]: `%${keyword}%` } }
      ];
    }
    
    const { count, rows } = await PointAccount.findAndCountAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'nickname', 'phone', 'avatar'],
        where: Object.keys(userWhere).length > 0 ? userWhere : undefined
      }],
      order: [['balance', 'DESC']],
      limit,
      offset
    });
    
    res.json({
      success: true,
      data: {
        list: rows,
        total: count,
        page: parseInt(page),
        pageSize: limit
      }
    });
  } catch (error) {
    console.error('获取用户积分列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取用户积分列表失败',
      error: error.message
    });
  }
};
