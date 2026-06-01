const { CustomerProfile, User, FollowUpRecord } = require('../models');
const { Op } = require('sequelize');

/**
 * 生成档案编号
 * 格式：KH + YYYYMMDD + 4位序号
 */
const generateProfileNumber = async () => {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, ''); // YYYYMMDD
  const prefix = `KH${dateStr}`;
  
  // 查询今天已有的最大序号
  const lastProfile = await CustomerProfile.findOne({
    where: {
      profile_number: {
        [Op.like]: `${prefix}%`
      }
    },
    order: [['profile_number', 'DESC']]
  });
  
  let serialNumber = 1;
  if (lastProfile) {
    const lastNumber = lastProfile.profile_number.slice(-4);
    serialNumber = parseInt(lastNumber) + 1;
  }
  
  // 序号补零到4位
  const serialStr = serialNumber.toString().padStart(4, '0');
  return `${prefix}${serialStr}`;
};

/**
 * 根据出生日期计算年龄
 */
const calculateAge = (birthDate) => {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
};

/**
 * 创建客户档案
 */
exports.create = async (req, res) => {
  try {
    const {
      user_id,
      customer_avatar,
      customer_phone,
      customer_name,
      medical_history,
      birth_date,
      gender,
      email,
      home_address,
      source_channel
    } = req.body;
    
    // 验证必填字段
    if (!user_id || !customer_phone || !customer_name || !birth_date || !gender || !source_channel) {
      return res.status(400).json({
        success: false,
        message: '用户ID、客户手机号、客户名字、出生日期、性别和来源渠道不能为空'
      });
    }
    
    // 检查用户是否存在
    const user = await User.findByPk(user_id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    // 检查该用户是否已有档案
    const existingProfile = await CustomerProfile.findOne({ where: { user_id } });
    if (existingProfile) {
      return res.status(400).json({
        success: false,
        message: '该用户已有客户档案'
      });
    }
    
    // 生成档案编号
    const profileNumber = await generateProfileNumber();
    
    // 计算年龄
    const age = calculateAge(birth_date);
    
    // 获取当前时间作为登记日期
    const registrationDate = new Date();
    
    // 创建客户档案
    const profile = await CustomerProfile.create({
      user_id,
      profile_number: profileNumber,
      customer_avatar,
      customer_phone,
      customer_name,
      medical_history,
      registration_date: registrationDate,
      birth_date,
      age,
      gender,
      email,
      home_address,
      source_channel
    });
    
    // 同步手机号到用户表（用于检查报告匹配）
    try {
      await user.update({ phone: customer_phone });
      console.log(`已同步用户 ${user_id} 的手机号: ${customer_phone}`);
    } catch (syncError) {
      console.error('同步用户手机号失败:', syncError);
      // 不影响档案创建，仅记录错误
    }
    
    // 如果填写了就诊情况，自动创建初始跟进记录
    if (medical_history && medical_history.trim()) {
      try {
        await FollowUpRecord.create({
          customer_profile_id: profile.id,
          follow_up_date: registrationDate,
          follower_name: '系统管理员', // 默认跟进人，实际应用中应该是当前登录用户
          follower_id: null, // 可以根据实际情况传入当前登录用户的ID
          content: medical_history,
          is_initial: true
        });
      } catch (error) {
        console.error('创建初始跟进记录失败:', error);
        // 不影响档案创建，仅记录错误
      }
    }
    
    res.status(201).json({
      success: true,
      message: '创建客户档案成功',
      data: profile
    });
  } catch (error) {
    console.error('创建客户档案错误:', error);
    res.status(500).json({
      success: false,
      message: '创建客户档案失败',
      error: error.message
    });
  }
};

/**
 * 根据用户ID获取客户档案
 */
exports.getByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id; // 从认证中间件获取当前登录用户ID
    const currentUserRole = req.user.role; // 获取当前用户角色
    
    // 权限验证：普通用户只能查看自己的档案，管理员可以查看所有档案
    if (currentUserRole !== 'admin' && parseInt(userId) !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: '无权访问其他用户的档案'
      });
    }
    
    const profile = await CustomerProfile.findOne({
      where: { user_id: userId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'nickname', 'phone', 'avatar']
        }
      ]
    });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: '客户档案不存在'
      });
    }
    
    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('获取客户档案错误:', error);
    res.status(500).json({
      success: false,
      message: '获取客户档案失败',
      error: error.message
    });
  }
};

/**
 * 获取客户档案详情（根据档案ID）
 */
exports.getDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const profile = await CustomerProfile.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'nickname', 'phone', 'avatar']
        }
      ]
    });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: '客户档案不存在'
      });
    }
    
    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('获取客户档案错误:', error);
    res.status(500).json({
      success: false,
      message: '获取客户档案失败',
      error: error.message
    });
  }
};

/**
 * 根据客户电话获取客户档案
 */
exports.getByPhone = async (req, res) => {
  try {
    const { phone } = req.params;
    
    if (!phone) {
      return res.status(400).json({
        success: false,
        message: '客户电话不能为空'
      });
    }
    
    const profile = await CustomerProfile.findOne({
      where: { customer_phone: phone },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'nickname', 'phone', 'avatar']
        }
      ]
    });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: '客户档案不存在'
      });
    }
    
    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('获取客户档案错误:', error);
    res.status(500).json({
      success: false,
      message: '获取客户档案失败',
      error: error.message
    });
  }
};

/**
 * 更新客户档案
 */
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      customer_avatar,
      customer_phone,
      customer_name,
      medical_history,
      birth_date,
      gender,
      email,
      home_address,
      source_channel
    } = req.body;
    
    const profile = await CustomerProfile.findByPk(id);
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: '客户档案不存在'
      });
    }
    
    // 准备更新数据
    const updateData = {};
    if (customer_avatar !== undefined) updateData.customer_avatar = customer_avatar;
    if (customer_phone) updateData.customer_phone = customer_phone;
    if (customer_name) updateData.customer_name = customer_name;
    if (medical_history !== undefined) updateData.medical_history = medical_history;
    if (gender) updateData.gender = gender;
    if (email !== undefined) updateData.email = email;
    if (home_address !== undefined) updateData.home_address = home_address;
    if (source_channel) updateData.source_channel = source_channel;
    
    // 如果更新出生日期，重新计算年龄
    if (birth_date) {
      updateData.birth_date = birth_date;
      updateData.age = calculateAge(birth_date);
    }
    
    await profile.update(updateData);
    
    // 如果更新了手机号，同步到用户表（用于检查报告匹配）
    if (customer_phone && profile.user_id) {
      try {
        const user = await User.findByPk(profile.user_id);
        if (user) {
          await user.update({ phone: customer_phone });
          console.log(`已同步用户 ${profile.user_id} 的手机号: ${customer_phone}`);
        }
      } catch (syncError) {
        console.error('同步用户手机号失败:', syncError);
        // 不影响档案更新，仅记录错误
      }
    }
    
    res.json({
      success: true,
      message: '更新客户档案成功',
      data: profile
    });
  } catch (error) {
    console.error('更新客户档案错误:', error);
    res.status(500).json({
      success: false,
      message: '更新客户档案失败',
      error: error.message
    });
  }
};

/**
 * 删除客户档案
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    
    const profile = await CustomerProfile.findByPk(id);
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: '客户档案不存在'
      });
    }
    
    await profile.destroy();
    
    res.json({
      success: true,
      message: '删除客户档案成功'
    });
  } catch (error) {
    console.error('删除客户档案错误:', error);
    res.status(500).json({
      success: false,
      message: '删除客户档案失败',
      error: error.message
    });
  }
};

/**
 * 获取客户档案列表（分页）
 * 注意：storeId 参数暂时不生效，因为客户（普通用户）的 store_id 通常为 NULL
 * 后续如需按门店筛选，应在 CustomerProfile 表中添加 store_id 字段
 */
exports.getList = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 10;
    const search = req.query.search || '';
    // storeId 参数暂时保留但不使用，避免前端报错
    // const storeId = req.query.storeId ? parseInt(req.query.storeId) : null;
    
    const offset = (page - 1) * pageSize;
    
    // 构建查询条件
    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { customer_name: { [Op.like]: `%${search}%` } },
        { customer_phone: { [Op.like]: `%${search}%` } },
        { profile_number: { [Op.like]: `%${search}%` } }
      ];
    }
    
    // 构建User关联查询条件（不再按 store_id 筛选）
    const userInclude = {
      model: User,
      as: 'user',
      attributes: ['id', 'nickname', 'phone', 'avatar', 'store_id'],
      required: false // 使用 LEFT JOIN，即使没有关联用户也返回档案
    };
    
    // 查询数据
    const { count, rows } = await CustomerProfile.findAndCountAll({
      where: whereClause,
      include: [userInclude],
      order: [['registration_date', 'DESC']],
      limit: pageSize,
      offset: offset
    });
    
    res.json({
      success: true,
      data: {
        list: rows,
        total: count,
        page: page,
        pageSize: pageSize
      }
    });
  } catch (error) {
    console.error('获取客户档案列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取客户档案列表失败',
      error: error.message
    });
  }
};

