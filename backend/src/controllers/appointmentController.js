const { Appointment, Service, Store, Doctor, User, CustomerProfile } = require('../models');
const { Op } = require('sequelize');
const { generateTimeSlots, parseTime, formatTime, normalizeTime } = require('../utils/timeSlot');
const { grantPointsOnVerify } = require('./pointController');

/**
 * 获取指定医师的已核销客户（按手机号去重，返回最近核销记录与核销次数）
 */
exports.getVerifiedCustomersByDoctor = async (req, res) => {
  try {
    const { doctor_id, page = 1, pageSize = 20 } = req.query;

    if (!doctor_id) {
      return res.status(400).json({
        success: false,
        message: '缺少必需参数：doctor_id'
      });
    }

    const where = {
      status: 'verified',
      doctor_id
    };

    // 先统计去重后的客户总数（按手机号）
    const total = await Appointment.count({
      where,
      col: 'customer_phone',
      distinct: true
    });

    // 获取按时间倒序的已核销预约，后续在内存中按手机号去重并保留最新记录
    const appointments = await Appointment.findAll({
      where,
      include: [
        {
          model: Service,
          as: 'service',
          attributes: ['id', 'name']
        },
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name', 'address']
        },
        {
          model: Doctor,
          as: 'doctor',
          attributes: ['id', 'name'],
          required: false
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'nickname', 'avatar', 'phone'],
          required: false,
          include: [
            {
              model: CustomerProfile,
              as: 'customer_profile',
              attributes: ['id', 'customer_avatar', 'customer_name', 'customer_phone'],
              required: false
            }
          ]
        }
      ],
      order: [
        ['appointment_date', 'DESC'],
        ['appointment_time', 'DESC'],
        ['id', 'DESC']
      ],
      // 预取一定数量，避免数据量过大；若非常大可改为分批流式处理
      limit: Math.max(total, page * pageSize * 2) || pageSize * 2
    });

    // 内存聚合：按手机号去重，保留最新记录，并统计核销次数
    const aggregatedMap = new Map();
    for (const appt of appointments) {
      const phone = appt.customer_phone;
      if (!phone) continue;

      if (!aggregatedMap.has(phone)) {
        aggregatedMap.set(phone, {
          latest: appt,
          count: 1
        });
      } else {
        const entry = aggregatedMap.get(phone);
        entry.count += 1;
      }
    }

    // 转为数组并分页
    const aggregatedList = Array.from(aggregatedMap.values())
      .map(({ latest, count }) => ({
        id: latest.id,
        customer_name: latest.customer_name,
        customer_phone: latest.customer_phone,
        appointment_date: latest.appointment_date,
        appointment_time: latest.appointment_time,
        service: latest.service,
        store: latest.store,
        user: latest.user,
        doctor: latest.doctor,
        total_verified: count
      }))
      // 再次按最新核销时间排序，确保分页有序
      .sort((a, b) => {
        const dateA = `${a.appointment_date} ${a.appointment_time}`;
        const dateB = `${b.appointment_date} ${b.appointment_time}`;
        return dateA < dateB ? 1 : dateA > dateB ? -1 : 0;
      });

    const offset = (page - 1) * pageSize;
    const paged = aggregatedList.slice(offset, offset + parseInt(pageSize));

    res.json({
      success: true,
      data: {
        list: paged,
        total,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('获取已核销客户列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取已核销客户列表失败',
      error: error.message
    });
  }
};

/**
 * 获取预约列表
 */
exports.getList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, service_id, store_id, status, date, my } = req.query;
    
    const where = {};
    if (service_id) where.service_id = service_id;
    if (store_id) where.store_id = store_id;
    if (status) where.status = status;
    if (date) where.appointment_date = date;
    
    // 如果传入my=true，只查询当前用户的预约
    if (my === 'true' && req.user) {
      where.user_id = req.user.id;
    }
    
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    const { count, rows } = await Appointment.findAndCountAll({
      where,
      include: [
        {
          model: Service,
          as: 'service',
          attributes: ['id', 'name']
        },
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name', 'address']
        },
        {
          model: Doctor,
          as: 'doctor',
          attributes: ['id', 'name'],
          required: false
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'nickname', 'avatar'],
          required: false,
          include: [
            {
              model: CustomerProfile,
              as: 'customer_profile',
              attributes: ['id', 'customer_avatar', 'customer_name', 'customer_phone'],
              required: false
            }
          ]
        }
      ],
      order: [['appointment_date', 'DESC'], ['appointment_time', 'ASC']],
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
    console.error('获取预约列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取预约列表失败',
      error: error.message
    });
  }
};

/**
 * 获取预约详情
 */
exports.getDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const appointment = await Appointment.findByPk(id, {
      include: [
        {
          model: Service,
          as: 'service',
          attributes: ['id', 'name', 'introduction']
        },
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name', 'address', 'contact_phone']
        },
        {
          model: Doctor,
          as: 'doctor',
          attributes: ['id', 'name', 'introduction'],
          required: false
        }
      ]
    });
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: '预约不存在'
      });
    }
    
    res.json({
      success: true,
      data: appointment
    });
  } catch (error) {
    console.error('获取预约详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取预约详情失败',
      error: error.message
    });
  }
};

/**
 * 创建预约
 */
exports.create = async (req, res) => {
  try {
    const {
      service_id,
      doctor_id,
      store_id,
      appointment_date,
      appointment_time,
      customer_name,
      customer_phone,
      remark
    } = req.body;
    
    // 验证服务项目是否存在
    const service = await Service.findByPk(service_id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: '服务项目不存在'
      });
    }
    
    // 验证门店是否存在
    const store = await Store.findByPk(store_id);
    if (!store) {
      return res.status(404).json({
        success: false,
        message: '门店不存在'
      });
    }
    
    // 如果指定了医师，验证医师是否存在
    if (doctor_id) {
      const doctor = await Doctor.findByPk(doctor_id);
      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: '医师不存在'
        });
      }
    }
    
    // 检查服务时间槽是否已被预约
    const existingServiceAppointment = await Appointment.findOne({
      where: {
        service_id,
        appointment_date,
        appointment_time,
        status: {
          [Op.in]: ['booked']
        }
      }
    });
    
    if (existingServiceAppointment) {
      return res.status(400).json({
        success: false,
        message: '该服务在此时间段已被预约'
      });
    }
    
    // 如果指定了医师，检查医师在该时间是否已有其他预约
    if (doctor_id) {
      const existingDoctorAppointment = await Appointment.findOne({
        where: {
          doctor_id,
          appointment_date,
          appointment_time,
          status: {
            [Op.in]: ['booked']
          }
        }
      });
      
      if (existingDoctorAppointment) {
        return res.status(400).json({
          success: false,
          message: '该医师在此时间段已有其他预约'
        });
      }
    }
    
    // 创建预约
    const appointment = await Appointment.create({
      service_id,
      doctor_id,
      store_id,
      appointment_date,
      appointment_time,
      customer_name,
      customer_phone,
      remark,
      status: 'booked',
      user_id: req.user ? req.user.id : null  // 保存当前登录用户ID
    });
    
    res.status(201).json({
      success: true,
      message: '创建预约成功',
      data: appointment
    });
  } catch (error) {
    console.error('创建预约错误:', error);
    
    // 处理唯一性约束错误
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: '该时间段已被预约'
      });
    }
    
    res.status(500).json({
      success: false,
      message: '创建预约失败',
      error: error.message
    });
  }
};

/**
 * 更新预约
 */
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remark } = req.body;
    
    const appointment = await Appointment.findByPk(id);
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: '预约不存在'
      });
    }
    
    const oldStatus = appointment.status;
    
    await appointment.update({
      status,
      remark
    });
    
    // 如果状态从非核销变为核销，发放积分
    if (oldStatus !== 'verified' && status === 'verified') {
      const pointResult = await grantPointsOnVerify(id);
      if (!pointResult.success) {
        console.warn('积分发放失败:', pointResult.message);
      }
    }
    
    res.json({
      success: true,
      message: '更新预约成功',
      data: appointment
    });
  } catch (error) {
    console.error('更新预约错误:', error);
    res.status(500).json({
      success: false,
      message: '更新预约失败',
      error: error.message
    });
  }
};

/**
 * 删除预约
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    
    const appointment = await Appointment.findByPk(id);
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: '预约不存在'
      });
    }
    
    await appointment.destroy();
    
    res.json({
      success: true,
      message: '删除预约成功'
    });
  } catch (error) {
    console.error('删除预约错误:', error);
    res.status(500).json({
      success: false,
      message: '删除预约失败',
      error: error.message
    });
  }
};

/**
 * 获取可用时间槽（同时考虑服务和医师的可用性）
 */
exports.getAvailableTimeSlots = async (req, res) => {
  try {
    const { service_id, doctor_id, date } = req.query;
    
    // 验证必需参数
    if (!service_id || !doctor_id || !date) {
      return res.status(400).json({
        success: false,
        message: '缺少必需参数：service_id, doctor_id, date'
      });
    }
    
    // 查找服务项目
    const service = await Service.findByPk(service_id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: '服务项目不存在'
      });
    }
    
    // 查找医师
    const doctor = await Doctor.findByPk(doctor_id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: '医师不存在'
      });
    }
    
    // 计算服务和医师工作时间的交集
    const serviceStart = parseTime(service.service_start_time);
    const serviceEnd = parseTime(service.service_end_time);
    const doctorStart = parseTime(doctor.service_start_time);
    const doctorEnd = parseTime(doctor.service_end_time);
    
    // 取交集
    const intersectionStart = Math.max(serviceStart, doctorStart);
    const intersectionEnd = Math.min(serviceEnd, doctorEnd);
    
    // 如果没有交集，返回空数组
    if (intersectionStart >= intersectionEnd) {
      return res.json({
        success: true,
        data: {
          date,
          service_id,
          doctor_id,
          available_slots: []
        }
      });
    }
    
    // 生成所有可能的时间槽
    const allSlots = generateTimeSlots(
      formatTime(intersectionStart),
      formatTime(intersectionEnd),
      service.slot_duration
    );
    
    // 查询该服务在指定日期的已预约时间槽
    const serviceBookedAppointments = await Appointment.findAll({
      where: {
        service_id,
        appointment_date: date,
        status: {
          [Op.in]: ['booked']
        }
      },
      attributes: ['appointment_time']
    });
    
    // 查询该医师在指定日期的已预约时间槽
    const doctorBookedAppointments = await Appointment.findAll({
      where: {
        doctor_id,
        appointment_date: date,
        status: {
          [Op.in]: ['booked']
        }
      },
      attributes: ['appointment_time']
    });
    
    // 合并已占用的时间槽，标准化时间格式为 "HH:MM"
    const bookedTimes = new Set([
      ...serviceBookedAppointments.map(a => normalizeTime(a.appointment_time)),
      ...doctorBookedAppointments.map(a => normalizeTime(a.appointment_time))
    ]);
    
    // 过滤出可用时间槽
    const availableSlots = allSlots.filter(slot => !bookedTimes.has(slot));
    
    // 生成带状态的时间槽列表
    const slotsWithStatus = allSlots.map(slot => ({
      time: slot,
      available: !bookedTimes.has(slot),
      reason: bookedTimes.has(slot) ? '已被预约' : null
    }));
    
    res.json({
      success: true,
      data: {
        date,
        service_id,
        doctor_id,
        service_name: service.name,
        doctor_name: doctor.name,
        service_time: `${formatTime(intersectionStart)}-${formatTime(intersectionEnd)}`,
        slot_duration: service.slot_duration,
        all_slots: slotsWithStatus,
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
 * 取消预约
 */
exports.cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找预约
    const appointment = await Appointment.findByPk(id);
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: '预约不存在'
      });
    }
    
    // 验证用户权限：只能取消自己的预约
    if (appointment.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: '无权取消此预约'
      });
    }
    
    // 验证预约状态：只能取消已预约状态的预约
    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: '只能取消已预约状态的预约'
      });
    }
    
    // 更新状态为已取消
    await appointment.update({
      status: 'cancelled'
    });
    
    res.json({
      success: true,
      message: '取消预约成功',
      data: appointment
    });
  } catch (error) {
    console.error('取消预约错误:', error);
    res.status(500).json({
      success: false,
      message: '取消预约失败',
      error: error.message
    });
  }
};

