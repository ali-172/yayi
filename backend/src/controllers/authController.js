const { User } = require('../models');
const { hashPassword, comparePassword } = require('../utils/hash');
const { generateToken } = require('../utils/jwt');
const axios = require('axios');
const config = require('../config/config');

/**
 * 用户登录
 */
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // 验证输入
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '用户名和密码不能为空'
      });
    }
    
    // 查找用户
    const user = await User.findOne({ where: { username } });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }
    
    // 验证密码
    const isPasswordValid = await comparePassword(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }
    
    // 生成token
    const token = generateToken({
      userId: user.id,
      username: user.username,
      role: user.role
    });
    
    // 返回结果
    res.json({
      success: true,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          nickname: user.nickname,
          avatar: user.avatar,
          role: user.role,
          store_id: user.store_id
        }
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({
      success: false,
      message: '登录失败',
      error: error.message
    });
  }
};

/**
 * 获取当前用户信息
 */
exports.me = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        id: req.user.id,
        username: req.user.username,
        nickname: req.user.nickname,
        avatar: req.user.avatar,
        role: req.user.role,
        phone: req.user.phone,
        store_id: req.user.store_id
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取用户信息失败',
      error: error.message
    });
  }
};

/**
 * 用户注册
 */
exports.register = async (req, res) => {
  try {
    const { username, password, phone, code } = req.body;
    
    // 验证输入
    if (!username || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: '用户名、密码和手机号不能为空'
      });
    }
    
    // 验证码校验（目前模拟，固定为 123456）
    if (code !== '123456') {
      return res.status(400).json({
        success: false,
        message: '验证码错误'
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
    
    // 检查手机号是否已存在
    const existingPhone = await User.findOne({ where: { phone } });
    if (existingPhone) {
      return res.status(400).json({
        success: false,
        message: '手机号已注册'
      });
    }
    
    // 加密密码
    const hashedPassword = await hashPassword(password);
    
    // 创建用户
    const user = await User.create({
      username,
      password: hashedPassword,
      phone,
      role: 'user'
    });
    
    // 生成token
    const token = generateToken({
      userId: user.id,
      username: user.username,
      role: user.role
    });
    
    // 返回结果
    res.json({
      success: true,
      message: '注册成功',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          phone: user.phone,
          role: user.role
        }
      }
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({
      success: false,
      message: '注册失败',
      error: error.message
    });
  }
};

/**
 * 更新当前用户资料
 */
exports.updateProfile = async (req, res) => {
  try {
    const { nickname, avatar } = req.body;
    
    // 准备更新数据
    const updateData = {};
    if (nickname !== undefined) updateData.nickname = nickname;
    if (avatar !== undefined) updateData.avatar = avatar;
    
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有提供要更新的数据'
      });
    }
    
    // 更新用户资料
    await req.user.update(updateData);
    
    // 返回更新后的用户信息
    res.json({
      success: true,
      message: '更新成功',
      data: {
        id: req.user.id,
        username: req.user.username,
        nickname: req.user.nickname,
        avatar: req.user.avatar,
        role: req.user.role,
        phone: req.user.phone,
        store_id: req.user.store_id
      }
    });
  } catch (error) {
    console.error('更新用户资料错误:', error);
    res.status(500).json({
      success: false,
      message: '更新用户资料失败',
      error: error.message
    });
  }
};

/**
 * 更新用户位置
 */
exports.updateLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    
    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        success: false,
        message: '请提供经纬度坐标'
      });
    }
    
    await req.user.update({
      latitude,
      longitude,
      location_updated_at: new Date()
    });
    
    res.json({
      success: true,
      message: '位置更新成功'
    });
  } catch (error) {
    console.error('更新用户位置错误:', error);
    res.status(500).json({
      success: false,
      message: '更新位置失败',
      error: error.message
    });
  }
};

/**
 * 微信小程序登录
 */
exports.wxLogin = async (req, res) => {
  try {
    const { code } = req.body;
    
    // 验证输入
    if (!code) {
      return res.status(400).json({
        success: false,
        message: '登录凭证不能为空'
      });
    }
    
    // 调用微信接口获取 openid 和 session_key
    const wxApiUrl = 'https://api.weixin.qq.com/sns/jscode2session';
    const wxResponse = await axios.get(wxApiUrl, {
      params: {
        appid: config.wechat.appid,
        secret: config.wechat.appsecret,
        js_code: code,
        grant_type: 'authorization_code'
      }
    });
    
    const { openid, session_key, unionid, errcode, errmsg } = wxResponse.data;
    
    // 检查微信接口是否返回错误
    if (errcode) {
      console.error('微信登录错误:', errcode, errmsg);
      return res.status(400).json({
        success: false,
        message: '微信登录失败: ' + errmsg
      });
    }
    
    if (!openid) {
      return res.status(400).json({
        success: false,
        message: '获取微信用户信息失败'
      });
    }
    
    // 查找或创建用户
    let user = await User.findOne({ where: { openid } });
    
    if (!user) {
      // 自动创建新用户
      user = await User.create({
        openid,
        unionid: unionid || null,
        nickname: '微信用户',
        role: 'user'
      });
    } else {
      // 更新 unionid（如果有）
      if (unionid && !user.unionid) {
        await user.update({ unionid });
      }
    }
    
    // 生成token
    const token = generateToken({
      userId: user.id,
      username: user.username || user.openid,
      role: user.role
    });
    
    // 返回结果
    res.json({
      success: true,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          nickname: user.nickname,
          avatar: user.avatar,
          openid: user.openid,
          role: user.role,
          store_id: user.store_id
        }
      }
    });
  } catch (error) {
    console.error('微信登录错误:', error);
    res.status(500).json({
      success: false,
      message: '微信登录失败',
      error: error.message
    });
  }
};

