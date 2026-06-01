const { User, Store, CustomerProfile } = require('../models');
const { hashPassword } = require('../utils/hash');

/**
 * 获取用户列表
 */
exports.getList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, role, store_id, openid } = req.query;
    const { Op } = require('sequelize');
    
    const where = {};
    if (role) {
      where.role = role;
    }
    if (store_id) {
      where.store_id = store_id;
    }
    if (openid) {
      where.openid = { [Op.like]: `%${openid}%` };
    }
    
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name'],
          required: false
        },
        {
          model: CustomerProfile,
          as: 'customer_profile',
          attributes: ['id', 'profile_number', 'customer_name', 'customer_phone'],
          required: false
        }
      ],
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
    console.error('获取用户列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取用户列表失败',
      error: error.message
    });
  }
};

/**
 * 获取用户详情
 */
exports.getDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name', 'address'],
          required: false
        }
      ]
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('获取用户详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取用户详情失败',
      error: error.message
    });
  }
};

/**
 * 创建用户（前台账号）
 */
exports.create = async (req, res) => {
  try {
    const { username, password, role, store_id } = req.body;
    
    // 验证必填字段
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '用户名和密码不能为空'
      });
    }
    
    // 检查用户名是否已存在
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: '用户名已存在'
      });
    }
    
    // 如果是前台账号，验证门店是否存在
    if (role === 'receptionist' && store_id) {
      const store = await Store.findByPk(store_id);
      if (!store) {
        return res.status(404).json({
          success: false,
          message: '门店不存在'
        });
      }
    }
    
    // 加密密码
    const hashedPassword = await hashPassword(password);
    
    // 创建用户
    const user = await User.create({
      username,
      password: hashedPassword,
      role: role || 'receptionist',
      store_id
    });
    
    // 返回结果（不包含密码）
    const userWithoutPassword = user.toJSON();
    delete userWithoutPassword.password;
    
    res.status(201).json({
      success: true,
      message: '创建用户成功',
      data: userWithoutPassword
    });
  } catch (error) {
    console.error('创建用户错误:', error);
    res.status(500).json({
      success: false,
      message: '创建用户失败',
      error: error.message
    });
  }
};

/**
 * 更新用户
 */
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, password, role, store_id, nickname, avatar } = req.body;
    
    const user = await User.findByPk(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    // 如果更新用户名，检查是否重复
    if (username && username !== user.username) {
      const existingUser = await User.findOne({ where: { username } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: '用户名已存在'
        });
      }
    }
    
    // 准备更新数据
    const updateData = {};
    if (username) updateData.username = username;
    if (role) updateData.role = role;
    if (store_id !== undefined) updateData.store_id = store_id;
    if (nickname !== undefined) updateData.nickname = nickname;
    if (avatar !== undefined) updateData.avatar = avatar;
    
    // 如果更新密码，先加密
    if (password) {
      updateData.password = await hashPassword(password);
    }
    
    await user.update(updateData);
    
    // 返回结果（不包含密码）
    const userWithoutPassword = user.toJSON();
    delete userWithoutPassword.password;
    
    res.json({
      success: true,
      message: '更新用户成功',
      data: userWithoutPassword
    });
  } catch (error) {
    console.error('更新用户错误:', error);
    res.status(500).json({
      success: false,
      message: '更新用户失败',
      error: error.message
    });
  }
};

/**
 * 删除用户
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findByPk(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    // 不允许删除管理员账号（可选）
    if (user.role === 'admin' && user.username === 'admin') {
      return res.status(403).json({
        success: false,
        message: '不能删除默认管理员账号'
      });
    }
    
    await user.destroy();
    
    res.json({
      success: true,
      message: '删除用户成功'
    });
  } catch (error) {
    console.error('删除用户错误:', error);
    res.status(500).json({
      success: false,
      message: '删除用户失败',
      error: error.message
    });
  }
};

/**
 * 根据手机号获取用户（用于建档时获取 user_id）
 * 如果用户不存在，返回 null
 */
exports.getByPhone = async (req, res) => {
  try {
    const { phone } = req.params;
    
    if (!phone) {
      return res.status(400).json({
        success: false,
        message: '手机号不能为空'
      });
    }
    
    const user = await User.findOne({
      where: { phone },
      attributes: { exclude: ['password'] }
    });
    
    res.json({
      success: true,
      data: user // 如果不存在返回 null
    });
  } catch (error) {
    console.error('根据手机号获取用户错误:', error);
    res.status(500).json({
      success: false,
      message: '获取用户失败',
      error: error.message
    });
  }
};

/**
 * 根据手机号获取或创建用户（用于建档时确保有 user_id）
 */
exports.getOrCreateByPhone = async (req, res) => {
  try {
    const { phone, store_id } = req.body;
    
    if (!phone) {
      return res.status(400).json({
        success: false,
        message: '手机号不能为空'
      });
    }
    
    // 先查找是否存在
    let user = await User.findOne({
      where: { phone },
      attributes: { exclude: ['password'] }
    });
    
    // 如果不存在，创建一个新用户
    if (!user) {
      user = await User.create({
        phone,
        role: 'user',
        store_id: store_id || null
      });
      
      // 移除密码字段
      user = user.toJSON();
      delete user.password;
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('获取或创建用户错误:', error);
    res.status(500).json({
      success: false,
      message: '操作失败',
      error: error.message
    });
  }
};

