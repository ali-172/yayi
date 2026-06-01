const { Doctor, Store, User, Service } = require('../models');

/**
 * 获取医师列表
 */
exports.getList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, store_id, keyword } = req.query;
    
    const where = {};
    if (store_id) {
      where.store_id = store_id;
    }
    if (keyword) {
      where.name = { [require('sequelize').Op.like]: `%${keyword}%` };
    }
    
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    const { count, rows } = await Doctor.findAndCountAll({
      where,
      include: [
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name', 'address']
        },
        {
          model: User,
          as: 'user',
          attributes: { exclude: ['password'] },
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
    console.error('获取医师列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取医师列表失败',
      error: error.message
    });
  }
};

/**
 * 获取医师详情
 */
exports.getDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const doctor = await Doctor.findByPk(id, {
      include: [
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name', 'address', 'contact_phone']
        },
        {
          model: User,
          as: 'user',
          attributes: { exclude: ['password'] },
          required: false
        }
      ]
    });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: '医师不存在'
      });
    }
    
    res.json({
      success: true,
      data: doctor
    });
  } catch (error) {
    console.error('获取医师详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取医师详情失败',
      error: error.message
    });
  }
};

/**
 * 创建医师
 */
exports.create = async (req, res) => {
  try {
    const { store_id, name, introduction, image_url, service_start_time, service_end_time } = req.body;
    
    // 验证门店是否存在
    const store = await Store.findByPk(store_id);
    if (!store) {
      return res.status(404).json({
        success: false,
        message: '门店不存在'
      });
    }
    
    const doctor = await Doctor.create({
      store_id,
      name,
      introduction,
      image_url,
      service_start_time,
      service_end_time
    });
    
    res.status(201).json({
      success: true,
      message: '创建医师成功',
      data: doctor
    });
  } catch (error) {
    console.error('创建医师错误:', error);
    res.status(500).json({
      success: false,
      message: '创建医师失败',
      error: error.message
    });
  }
};

/**
 * 更新医师
 */
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { store_id, name, introduction, image_url, service_start_time, service_end_time } = req.body;
    
    const doctor = await Doctor.findByPk(id);
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: '医师不存在'
      });
    }
    
    // 如果更新了门店，验证门店是否存在
    if (store_id && store_id !== doctor.store_id) {
      const store = await Store.findByPk(store_id);
      if (!store) {
        return res.status(404).json({
          success: false,
          message: '门店不存在'
        });
      }
    }
    
    await doctor.update({
      store_id,
      name,
      introduction,
      image_url,
      service_start_time,
      service_end_time
    });
    
    res.json({
      success: true,
      message: '更新医师成功',
      data: doctor
    });
  } catch (error) {
    console.error('更新医师错误:', error);
    res.status(500).json({
      success: false,
      message: '更新医师失败',
      error: error.message
    });
  }
};

/**
 * 删除医师
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    
    const doctor = await Doctor.findByPk(id);
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: '医师不存在'
      });
    }
    
    await doctor.destroy();
    
    res.json({
      success: true,
      message: '删除医师成功'
    });
  } catch (error) {
    console.error('删除医师错误:', error);
    res.status(500).json({
      success: false,
      message: '删除医师失败',
      error: error.message
    });
  }
};

/**
 * 获取医师账号信息
 */
exports.getAccount = async (req, res) => {
  try {
    const { id } = req.params;
    
    const doctor = await Doctor.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: { exclude: ['password'] },
          required: false
        }
      ]
    });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: '医师不存在'
      });
    }
    
    if (!doctor.user) {
      return res.status(404).json({
        success: false,
        message: '该医师尚未配置登录账号'
      });
    }
    
    res.json({
      success: true,
      data: doctor.user
    });
  } catch (error) {
    console.error('获取医师账号错误:', error);
    res.status(500).json({
      success: false,
      message: '获取医师账号失败',
      error: error.message
    });
  }
};

/**
 * 为医师创建账号
 */
exports.createAccount = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, password } = req.body;
    
    // 验证输入
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '用户名和密码不能为空'
      });
    }
    
    // 验证密码强度
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: '密码长度不能少于6位'
      });
    }
    
    // 验证医师是否存在
    const doctor = await Doctor.findByPk(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: '医师不存在'
      });
    }
    
    // 检查医师是否已有账号
    if (doctor.user_id) {
      return res.status(400).json({
        success: false,
        message: '该医师已配置登录账号'
      });
    }
    
    // 检查用户名是否已被使用
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: '用户名已被使用'
      });
    }
    
    // 加密密码
    const { hashPassword } = require('../utils/hash');
    const hashedPassword = await hashPassword(password);
    
    // 创建用户账号
    const user = await User.create({
      username,
      password: hashedPassword,
      role: 'doctor'
    });
    
    // 更新医师的 user_id
    await doctor.update({ user_id: user.id });
    
    // 返回结果（不包含密码）
    const userWithoutPassword = user.toJSON();
    delete userWithoutPassword.password;
    
    res.status(201).json({
      success: true,
      message: '创建医师账号成功',
      data: userWithoutPassword
    });
  } catch (error) {
    console.error('创建医师账号错误:', error);
    res.status(500).json({
      success: false,
      message: '创建医师账号失败',
      error: error.message
    });
  }
};

/**
 * 修改医师账号密码
 */
exports.updateAccountPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password, newPassword } = req.body;
    
    // 验证输入
    if (!password || !newPassword) {
      return res.status(400).json({
        success: false,
        message: '旧密码和新密码不能为空'
      });
    }
    
    // 验证新密码强度
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: '新密码长度不能少于6位'
      });
    }
    
    // 验证医师是否存在
    const doctor = await Doctor.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          required: false
        }
      ]
    });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: '医师不存在'
      });
    }
    
    if (!doctor.user) {
      return res.status(404).json({
        success: false,
        message: '该医师尚未配置登录账号'
      });
    }
    
    // 验证旧密码
    const { comparePassword, hashPassword } = require('../utils/hash');
    const isPasswordValid = await comparePassword(password, doctor.user.password);
    
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: '旧密码错误'
      });
    }
    
    // 加密新密码
    const hashedPassword = await hashPassword(newPassword);
    
    // 更新密码
    await doctor.user.update({ password: hashedPassword });
    
    res.json({
      success: true,
      message: '修改密码成功'
    });
  } catch (error) {
    console.error('修改医师账号密码错误:', error);
    res.status(500).json({
      success: false,
      message: '修改密码失败',
      error: error.message
    });
  }
};

/**
 * 删除医师账号
 */
exports.deleteAccount = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 验证医师是否存在
    const doctor = await Doctor.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          required: false
        }
      ]
    });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: '医师不存在'
      });
    }
    
    if (!doctor.user) {
      return res.status(404).json({
        success: false,
        message: '该医师尚未配置登录账号'
      });
    }
    
    // 删除用户账号
    await doctor.user.destroy();
    
    // 将医师的 user_id 设为 null
    await doctor.update({ user_id: null });
    
    res.json({
      success: true,
      message: '删除医师账号成功'
    });
  } catch (error) {
    console.error('删除医师账号错误:', error);
    res.status(500).json({
      success: false,
      message: '删除医师账号失败',
      error: error.message
    });
  }
};

/**
 * 获取医师的服务项目列表
 */
exports.getDoctorServices = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 验证医师是否存在
    const doctor = await Doctor.findByPk(id, {
      include: [
        {
          model: Service,
          as: 'services',
          through: { attributes: [] }, // 不返回中间表数据
          attributes: ['id', 'name', 'introduction', 'image_url', 'price']
        }
      ]
    });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: '医师不存在'
      });
    }
    
    res.json({
      success: true,
      data: doctor.services || []
    });
  } catch (error) {
    console.error('获取医师服务项目错误:', error);
    res.status(500).json({
      success: false,
      message: '获取医师服务项目失败',
      error: error.message
    });
  }
};

/**
 * 更新医师的服务项目配置
 */
exports.updateDoctorServices = async (req, res) => {
  try {
    const { id } = req.params;
    const { service_ids } = req.body;
    
    // 验证输入
    if (!Array.isArray(service_ids)) {
      return res.status(400).json({
        success: false,
        message: 'service_ids必须是数组'
      });
    }
    
    // 验证医师是否存在
    const doctor = await Doctor.findByPk(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: '医师不存在'
      });
    }
    
    // 验证所有服务项目是否存在
    if (service_ids.length > 0) {
      const services = await Service.findAll({
        where: { id: service_ids }
      });
      
      if (services.length !== service_ids.length) {
        return res.status(400).json({
          success: false,
          message: '部分服务项目不存在'
        });
      }
    }
    
    // 更新关联关系（Sequelize会自动处理中间表的增删）
    await doctor.setServices(service_ids);
    
    res.json({
      success: true,
      message: '更新医师服务项目成功'
    });
  } catch (error) {
    console.error('更新医师服务项目错误:', error);
    res.status(500).json({
      success: false,
      message: '更新医师服务项目失败',
      error: error.message
    });
  }
};

/**
 * 获取当前登录用户的医师信息（工人端专用）
 */
exports.getMyInfo = async (req, res) => {
  try {
    // 从认证中间件获取当前用户
    const userId = req.user.id;
    
    // 根据 user_id 查询医师信息
    const doctor = await Doctor.findOne({
      where: { user_id: userId },
      include: [
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name', 'address', 'contact_phone', 'image_url']
        },
        {
          model: User,
          as: 'user',
          attributes: { exclude: ['password'] }
        }
      ]
    });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: '未找到医师信息，请联系管理员配置'
      });
    }
    
    res.json({
      success: true,
      data: doctor
    });
  } catch (error) {
    console.error('获取当前医师信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取医师信息失败',
      error: error.message
    });
  }
};

