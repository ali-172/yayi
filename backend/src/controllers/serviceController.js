const { Service, Appointment, Doctor, DoctorService, Store, MemberDiscount } = require('../models');
const { generateTimeSlots } = require('../utils/timeSlot');
const { Op } = require('sequelize');

/**
 * 获取服务项目列表
 */
exports.getList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, keyword } = req.query;
    
    const where = {};
    if (keyword) {
      where.name = { [Op.like]: `%${keyword}%` };
    }
    
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    const { count, rows } = await Service.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset
    });
    
    // 获取所有折扣配置
    const discounts = await MemberDiscount.findAll();
    const discountMap = {};
    discounts.forEach(d => {
      if (!discountMap[d.project_type]) discountMap[d.project_type] = {};
      discountMap[d.project_type][d.member_level] = parseFloat(d.discount_rate);
    });
    
    // 为每个服务计算会员价格
    const listWithPrices = rows.map(service => {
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
      data: {
        list: listWithPrices,
        total: count,
        page: parseInt(page),
        pageSize: limit
      }
    });
  } catch (error) {
    console.error('获取服务项目列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取服务项目列表失败',
      error: error.message
    });
  }
};

/**
 * 获取服务项目详情
 */
exports.getDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const service = await Service.findByPk(id);
    
    if (!service) {
      return res.status(404).json({
        success: false,
        message: '服务项目不存在'
      });
    }
    
    // 获取该项目类型的折扣配置
    const discounts = await MemberDiscount.findAll({
      where: { project_type: service.project_type }
    });
    
    const price = parseFloat(service.price) || 0;
    const serviceData = service.toJSON();
    serviceData.member_prices = {};
    
    discounts.forEach(d => {
      serviceData.member_prices[d.member_level] = Math.round(price * parseFloat(d.discount_rate) * 100) / 100;
    });
    
    res.json({
      success: true,
      data: serviceData
    });
  } catch (error) {
    console.error('获取服务项目详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取服务项目详情失败',
      error: error.message
    });
  }
};

/**
 * 创建服务项目
 */
exports.create = async (req, res) => {
  try {
    const { name, introduction, image_url, service_start_time, service_end_time, slot_duration, price, project_type } = req.body;
    
    const service = await Service.create({
      name,
      introduction,
      image_url,
      service_start_time,
      service_end_time,
      slot_duration: slot_duration || 30,
      price,
      project_type
    });
    
    res.status(201).json({
      success: true,
      message: '创建服务项目成功',
      data: service
    });
  } catch (error) {
    console.error('创建服务项目错误:', error);
    res.status(500).json({
      success: false,
      message: '创建服务项目失败',
      error: error.message
    });
  }
};

/**
 * 更新服务项目
 */
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, introduction, image_url, service_start_time, service_end_time, slot_duration, price, project_type } = req.body;
    
    const service = await Service.findByPk(id);
    
    if (!service) {
      return res.status(404).json({
        success: false,
        message: '服务项目不存在'
      });
    }
    
    await service.update({
      name,
      introduction,
      image_url,
      service_start_time,
      service_end_time,
      slot_duration,
      price,
      project_type
    });
    
    res.json({
      success: true,
      message: '更新服务项目成功',
      data: service
    });
  } catch (error) {
    console.error('更新服务项目错误:', error);
    res.status(500).json({
      success: false,
      message: '更新服务项目失败',
      error: error.message
    });
  }
};

/**
 * 删除服务项目
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    
    const service = await Service.findByPk(id);
    
    if (!service) {
      return res.status(404).json({
        success: false,
        message: '服务项目不存在'
      });
    }
    
    await service.destroy();
    
    res.json({
      success: true,
      message: '删除服务项目成功'
    });
  } catch (error) {
    console.error('删除服务项目错误:', error);
    res.status(500).json({
      success: false,
      message: '删除服务项目失败',
      error: error.message
    });
  }
};

/**
 * 获取服务项目的可用时间槽
 */
exports.getAvailableSlots = async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;
    
    if (!date) {
      return res.status(400).json({
        success: false,
        message: '缺少日期参数'
      });
    }
    
    // 查找服务项目
    const service = await Service.findByPk(id);
    
    if (!service) {
      return res.status(404).json({
        success: false,
        message: '服务项目不存在'
      });
    }
    
    // 生成所有时间槽
    const allSlots = generateTimeSlots(
      service.service_start_time,
      service.service_end_time,
      service.slot_duration
    );
    
    // 查询已预约的时间槽
    const bookedAppointments = await Appointment.findAll({
      where: {
        service_id: id,
        appointment_date: date,
        status: {
          [Op.in]: ['pending', 'confirmed']
        }
      },
      attributes: ['appointment_time']
    });
    
    const bookedTimes = bookedAppointments.map(a => a.appointment_time);
    
    // 计算可用时间槽
    const availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));
    
    res.json({
      success: true,
      data: {
        date,
        service_id: id,
        service_name: service.name,
        all_slots: allSlots,
        booked_slots: bookedTimes,
        available_slots: availableSlots
      }
    });
  } catch (error) {
    console.error('获取可用时间槽错误:', error);
    res.status(500).json({
      success: false,
      message: '获取可用时间槽失败',
      error: error.message
    });
  }
};

/**
 * 获取能提供该服务的医师列表
 */
exports.getServiceDoctors = async (req, res) => {
  try {
    const { id } = req.params;
    const { store_id } = req.query;
    
    // 验证服务项目是否存在
    const service = await Service.findByPk(id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: '服务项目不存在'
      });
    }
    
    // 查询提供该服务的医师ID
    const doctorServices = await DoctorService.findAll({
      where: { service_id: id },
      attributes: ['doctor_id']
    });
    
    if (doctorServices.length === 0) {
      return res.json({
        success: true,
        data: []
      });
    }
    
    const doctorIds = doctorServices.map(ds => ds.doctor_id);
    
    // 构建查询条件
    const where = { id: doctorIds };
    if (store_id) {
      where.store_id = store_id;
    }
    
    // 查询医师详情
    const doctors = await Doctor.findAll({
      where,
      include: [
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name', 'address']
        }
      ],
      order: [['created_at', 'DESC']]
    });
    
    res.json({
      success: true,
      data: doctors
    });
  } catch (error) {
    console.error('获取服务医师列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取服务医师列表失败',
      error: error.message
    });
  }
};

