const { Store, Doctor, Service, DoctorService, MemberDiscount } = require('../models');
const { Op } = require('sequelize');
const { getCoordinates } = require('../utils/geocoder');

/**
 * 获取门店列表
 */
exports.getList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, keyword } = req.query;
    
    const where = {};
    if (keyword) {
      where.name = { [require('sequelize').Op.like]: `%${keyword}%` };
    }
    
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    const { count, rows } = await Store.findAndCountAll({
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
    console.error('获取门店列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取门店列表失败',
      error: error.message
    });
  }
};

/**
 * 获取门店详情
 */
exports.getDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const store = await Store.findByPk(id);
    
    if (!store) {
      return res.status(404).json({
        success: false,
        message: '门店不存在'
      });
    }
    
    res.json({
      success: true,
      data: store
    });
  } catch (error) {
    console.error('获取门店详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取门店详情失败',
      error: error.message
    });
  }
};

/**
 * 创建门店
 */
exports.create = async (req, res) => {
  try {
    const { name, image_url, contact_phone, address, sales_count, rating } = req.body;
    
    // 根据地址获取坐标
    let latitude = null;
    let longitude = null;
    if (address) {
      const coords = await getCoordinates(address);
      if (coords) {
        latitude = coords.lat;
        longitude = coords.lng;
      }
    }
    
    const store = await Store.create({
      name,
      image_url,
      contact_phone,
      address,
      sales_count: sales_count || 0,
      rating: rating || 5.0,
      latitude,
      longitude
    });
    
    res.status(201).json({
      success: true,
      message: '创建门店成功',
      data: store
    });
  } catch (error) {
    console.error('创建门店错误:', error);
    res.status(500).json({
      success: false,
      message: '创建门店失败',
      error: error.message
    });
  }
};

/**
 * 更新门店
 */
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, image_url, contact_phone, address, sales_count, rating } = req.body;
    
    const store = await Store.findByPk(id);
    
    if (!store) {
      return res.status(404).json({
        success: false,
        message: '门店不存在'
      });
    }
    
    // 检查地址是否变更，如果变更则重新获取坐标
    let latitude = store.latitude;
    let longitude = store.longitude;
    if (address && address !== store.address) {
      const coords = await getCoordinates(address);
      if (coords) {
        latitude = coords.lat;
        longitude = coords.lng;
      }
    }
    
    await store.update({
      name,
      image_url,
      contact_phone,
      address,
      sales_count,
      rating,
      latitude,
      longitude
    });
    
    res.json({
      success: true,
      message: '更新门店成功',
      data: store
    });
  } catch (error) {
    console.error('更新门店错误:', error);
    res.status(500).json({
      success: false,
      message: '更新门店失败',
      error: error.message
    });
  }
};

/**
 * 删除门店
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    
    const store = await Store.findByPk(id);
    
    if (!store) {
      return res.status(404).json({
        success: false,
        message: '门店不存在'
      });
    }
    
    await store.destroy();
    
    res.json({
      success: true,
      message: '删除门店成功'
    });
  } catch (error) {
    console.error('删除门店错误:', error);
    res.status(500).json({
      success: false,
      message: '删除门店失败',
      error: error.message
    });
  }
};

/**
 * 获取门店的服务项目列表
 */
exports.getStoreServices = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 验证门店是否存在
    const store = await Store.findByPk(id);
    if (!store) {
      return res.status(404).json({
        success: false,
        message: '门店不存在'
      });
    }
    
    // 查询该门店的所有医师
    const doctors = await Doctor.findAll({
      where: { store_id: id },
      attributes: ['id']
    });
    
    if (doctors.length === 0) {
      return res.json({
        success: true,
        data: []
      });
    }
    
    const doctorIds = doctors.map(d => d.id);
    
    // 通过医师查询所有关联的服务项目（去重）
    const serviceIds = await DoctorService.findAll({
      where: { doctor_id: doctorIds },
      attributes: ['service_id'],
      group: ['service_id']
    });
    
    if (serviceIds.length === 0) {
      return res.json({
        success: true,
        data: []
      });
    }
    
    const uniqueServiceIds = serviceIds.map(s => s.service_id);
    
    // 查询服务详情
    const services = await Service.findAll({
      where: { id: uniqueServiceIds },
      order: [['created_at', 'DESC']]
    });
    
    // 获取所有折扣配置
    const discounts = await MemberDiscount.findAll();
    const discountMap = {};
    discounts.forEach(d => {
      if (!discountMap[d.project_type]) discountMap[d.project_type] = {};
      discountMap[d.project_type][d.member_level] = parseFloat(d.discount_rate);
    });
    
    // 为每个服务计算会员价格
    const servicesWithPrices = services.map(service => {
      const s = service.toJSON();
      const price = parseFloat(s.price) || 0;
      const typeDiscounts = discountMap[s.project_type] || {};
      s.member_prices = {
        normal: Math.round(price * (typeDiscounts.normal || 1) * 100) / 100,
        vip: Math.round(price * (typeDiscounts.vip || 1) * 100) / 100,
        platinum: Math.round(price * (typeDiscounts.platinum || 1) * 100) / 100,
        gold: Math.round(price * (typeDiscounts.gold || 1) * 100) / 100
      };
      return s;
    });
    
    res.json({
      success: true,
      data: servicesWithPrices
    });
  } catch (error) {
    console.error('获取门店服务项目错误:', error);
    res.status(500).json({
      success: false,
      message: '获取门店服务项目失败',
      error: error.message
    });
  }
};

