/**
 * Coze 智能体插件接口控制器
 * 根据AI客服提示词规范实现的8个核心接口
 */
const { User, Store, Doctor, Service, Appointment } = require('../models');
const { Op } = require('sequelize');
const { generateTimeSlots, normalizeTime } = require('../utils/timeSlot');
const cozeConfig = require('../config/coze');

/**
 * 获取Coze配置
 */
exports.getConfig = async (req, res) => {
  try {
    const { scene = 'ai-service' } = req.query;
    const bot = cozeConfig.bots[scene];
    if (!bot) {
      return res.status(400).json({ success: false, message: `未知的场景: ${scene}` });
    }
    res.json({
      success: true,
      data: {
        apiBase: cozeConfig.apiBase,
        token: cozeConfig.token,
        botId: bot.botId,
        botName: bot.name
      }
    });
  } catch (error) {
    console.error('获取Coze配置失败:', error);
    res.status(500).json({ success: false, message: '获取配置失败' });
  }
};

/**
 * 1. 门店查询 (getStores)
 * 参数: keyword (可选) - 门店名称关键词
 *       user_id (可选) - 用户ID，自动获取用户保存的位置
 *       latitude (可选) - 用户纬度（优先级高于user_id）
 *       longitude (可选) - 用户经度（优先级高于user_id）
 * 返回: 门店ID、名称、地址、联系电话、评分、距离（如有位置信息）
 */
exports.getStores = async (req, res) => {
  try {
    const { keyword, user_id, latitude, longitude } = req.query;
    const where = {};
    if (keyword) {
      where.name = { [Op.like]: `%${keyword}%` };
    }

    const stores = await Store.findAll({
      where,
      attributes: ['id', 'name', 'address', 'contact_phone', 'rating', 'latitude', 'longitude']
    });

    // 计算距离的辅助函数（Haversine公式）
    const calculateDistance = (lat1, lng1, lat2, lng2) => {
      const R = 6371000; // 地球半径（米）
      const toRad = (deg) => deg * (Math.PI / 180);
      const dLat = toRad(lat2 - lat1);
      const dLng = toRad(lng2 - lng1);
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
                Math.sin(dLng / 2) * Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    // 格式化距离
    const formatDistance = (meters) => {
      if (meters < 1000) return `${Math.round(meters)}米`;
      return `${(meters / 1000).toFixed(1)}公里`;
    };

    // 获取用户位置：优先使用传入的经纬度，否则从用户表获取
    let userLat = parseFloat(latitude);
    let userLng = parseFloat(longitude);
    
    if ((isNaN(userLat) || isNaN(userLng)) && user_id) {
      const user = await User.findByPk(user_id, {
        attributes: ['latitude', 'longitude']
      });
      if (user && user.latitude && user.longitude) {
        userLat = parseFloat(user.latitude);
        userLng = parseFloat(user.longitude);
      }
    }
    
    const hasUserLocation = !isNaN(userLat) && !isNaN(userLng);

    let result = stores.map(store => {
      const item = {
        id: store.id,
        name: store.name,
        address: store.address,
        contact_phone: store.contact_phone,
        rating: parseFloat(store.rating) || 5.0
      };

      // 如果用户有位置且门店有坐标，计算距离
      if (hasUserLocation && store.latitude && store.longitude) {
        const meters = calculateDistance(
          userLat, userLng,
          parseFloat(store.latitude), parseFloat(store.longitude)
        );
        item.distance = formatDistance(meters);
        item.distance_meters = Math.round(meters);
      }

      return item;
    });

    // 如果有距离信息，按距离排序
    if (hasUserLocation) {
      result.sort((a, b) => {
        if (a.distance_meters && b.distance_meters) return a.distance_meters - b.distance_meters;
        if (a.distance_meters) return -1;
        if (b.distance_meters) return 1;
        return 0;
      });
    }

    res.json({
      success: true,
      data: result,
      nearest_store: hasUserLocation && result.length > 0 && result[0].distance_meters 
        ? `最近的门店是${result[0].name}，距离您${result[0].distance}` 
        : null
    });
  } catch (error) {
    console.error('获取门店列表失败:', error);
    res.status(500).json({ success: false, message: '获取门店列表失败' });
  }
};


/**
 * 2. 项目查询 (getServices)
 * 参数: store_name (可选), keyword (可选)
 * 返回: 服务ID、名称、介绍、价格、时长、所属门店
 */
exports.getServices = async (req, res) => {
  try {
    const { store_name, keyword } = req.query;
    const where = {};
    if (keyword) {
      where.name = { [Op.like]: `%${keyword}%` };
    }

    // Service没有store_id，需要通过Doctor关联查询门店
    const services = await Service.findAll({
      where,
      attributes: ['id', 'name', 'introduction', 'price', 'slot_duration']
    });

    // 如果指定了门店名称，需要筛选该门店有医生能提供的服务
    let result = services;
    if (store_name) {
      const store = await Store.findOne({
        where: { name: { [Op.like]: `%${store_name}%` } }
      });
      if (store) {
        // 获取该门店的所有医生能提供的服务
        const doctors = await Doctor.findAll({
          where: { store_id: store.id },
          attributes: ['id']
        });
        // 这里简化处理，假设门店的医生可以提供所有服务
        result = services.map(s => ({ ...s.toJSON(), store_name: store.name }));
      } else {
        result = [];
      }
    }

    res.json({
      success: true,
      data: (store_name ? result : services).map(service => {
        const s = service.toJSON ? service.toJSON() : service;
        return {
          id: s.id,
          name: s.name,
          description: s.introduction,
          price: parseFloat(s.price) || 0,
          duration: s.slot_duration,
          store_name: s.store_name || null
        };
      })
    });
  } catch (error) {
    console.error('获取服务列表失败:', error);
    res.status(500).json({ success: false, message: '获取服务列表失败' });
  }
};

/**
 * 3. 医生查询 (getDoctors)
 * 参数: store_name (可选), service_name (可选), keyword (可选)
 * 返回: 医生ID、姓名、介绍、所属门店
 */
exports.getDoctors = async (req, res) => {
  try {
    const { store_name, service_name, keyword } = req.query;
    const where = {};
    if (keyword) {
      where.name = { [Op.like]: `%${keyword}%` };
    }

    // 构建门店筛选条件
    let storeWhere = {};
    if (store_name) {
      storeWhere.name = { [Op.like]: `%${store_name}%` };
    }

    const doctors = await Doctor.findAll({
      where,
      attributes: ['id', 'name', 'introduction', 'store_id'],
      include: [{
        model: Store,
        as: 'store',
        where: store_name ? storeWhere : undefined,
        required: !!store_name,
        attributes: ['id', 'name']
      }]
    });

    res.json({
      success: true,
      data: doctors.map(doctor => ({
        id: doctor.id,
        name: doctor.name,
        introduction: doctor.introduction,
        store_name: doctor.store?.name || null
      }))
    });
  } catch (error) {
    console.error('获取医生列表失败:', error);
    res.status(500).json({ success: false, message: '获取医生列表失败' });
  }
};

/**
 * 4. 可预约时间查询 (getAvailableSlots)
 * 参数: service_name (必填), doctor_name (必填), date (必填), store_name (可选)
 * 返回: 可预约时间列表及统计信息
 * 
 * 时间段状态说明：
 * - booked: 已预约（占用）
 * - verified: 已核销（占用）
 * - cancelled: 已取消（释放，可重新预约）
 */
exports.getAvailableSlots = async (req, res) => {
  try {
    const { service_name, doctor_name, date, store_name } = req.query;

    if (!service_name) {
      return res.status(400).json({ success: false, message: '请提供服务名称' });
    }
    if (!doctor_name) {
      return res.status(400).json({ success: false, message: '请提供医生名称' });
    }
    if (!date) {
      return res.status(400).json({ success: false, message: '请提供预约日期' });
    }

    // 查找服务
    const service = await Service.findOne({
      where: { name: { [Op.like]: `%${service_name}%` } }
    });
    if (!service) {
      return res.status(404).json({ success: false, message: '未找到该服务项目' });
    }

    // 查找医生（包含工作时间字段）
    const doctorWhere = { name: { [Op.like]: `%${doctor_name}%` } };
    let doctor = await Doctor.findOne({
      where: doctorWhere,
      include: [{ model: Store, as: 'store' }],
      attributes: ['id', 'name', 'introduction', 'store_id', 'service_start_time', 'service_end_time']
    });

    // 如果指定了门店，进一步筛选
    if (store_name && doctor) {
      const store = await Store.findOne({
        where: { name: { [Op.like]: `%${store_name}%` } }
      });
      if (store && doctor.store_id !== store.id) {
        doctor = null;
      }
    }

    if (!doctor) {
      return res.status(404).json({ success: false, message: '未找到符合条件的医生' });
    }

    // 计算Service和Doctor时间范围的交集
    const serviceStart = normalizeTime(service.service_start_time) || '09:00';
    const serviceEnd = normalizeTime(service.service_end_time) || '18:00';
    const doctorStart = normalizeTime(doctor.service_start_time) || '09:00';
    const doctorEnd = normalizeTime(doctor.service_end_time) || '18:00';
    
    // 有效时间范围 = 两者的交集
    const workStart = serviceStart > doctorStart ? serviceStart : doctorStart;
    const workEnd = serviceEnd < doctorEnd ? serviceEnd : doctorEnd;
    const slotDuration = service.slot_duration || 30;
    
    // 如果交集为空（开始时间 >= 结束时间），返回空时段
    if (workStart >= workEnd) {
      return res.json({
        success: true,
        data: {
          available_slots: [],
          has_available: false,
          message: `${date} 该医生在此服务时间段内无法提供服务`,
          summary: {
            date,
            service_name: service.name,
            doctor_name: doctor.name,
            total_slots: 0,
            available_count: 0,
            booked_count: 0,
            verified_count: 0
          }
        }
      });
    }
    
    const allSlots = generateTimeSlots(workStart, workEnd, slotDuration);

    // 查询已占用的时间（仅 booked 和 verified 状态占用，cancelled 状态已释放）
    const occupiedAppointments = await Appointment.findAll({
      where: {
        service_id: service.id,
        appointment_date: date,
        status: { [Op.in]: ['booked', 'verified'] }
      },
      attributes: ['appointment_time', 'status']
    });

    const bookedTimes = occupiedAppointments
      .filter(a => a.status === 'booked')
      .map(a => normalizeTime(a.appointment_time));
    
    const verifiedTimes = occupiedAppointments
      .filter(a => a.status === 'verified')
      .map(a => normalizeTime(a.appointment_time));

    const occupiedTimes = [...bookedTimes, ...verifiedTimes];
    const availableSlots = allSlots.filter(slot => !occupiedTimes.includes(normalizeTime(slot)));

    // 构建详细返回信息
    const totalSlots = allSlots.length;
    const availableCount = availableSlots.length;
    const bookedCount = bookedTimes.length;
    const verifiedCount = verifiedTimes.length;

    // 无可用时段时返回明确提示
    if (availableCount === 0) {
      return res.json({
        success: true,
        data: {
          available_slots: [],
          has_available: false,
          message: `${date} 该服务已约满，共${totalSlots}个时段，${bookedCount}个已预约，${verifiedCount}个已核销`,
          summary: {
            date,
            service_name: service.name,
            doctor_name: doctor.name,
            total_slots: totalSlots,
            available_count: 0,
            booked_count: bookedCount,
            verified_count: verifiedCount
          }
        }
      });
    }

    // 有可用时段时返回详细信息
    res.json({
      success: true,
      data: {
        available_slots: availableSlots,
        has_available: true,
        message: `${date} 共${totalSlots}个时段，可预约${availableCount}个`,
        summary: {
          date,
          service_name: service.name,
          doctor_name: doctor.name,
          total_slots: totalSlots,
          available_count: availableCount,
          booked_count: bookedCount,
          verified_count: verifiedCount
        }
      }
    });
  } catch (error) {
    console.error('获取可预约时间失败:', error);
    res.status(500).json({ success: false, message: '获取可预约时间失败' });
  }
};


/**
 * 5. 用户信息查询 (getUserInfo)
 * 参数: user_id (必填)
 * 返回: 用户ID、昵称、脱敏手机号、是否已绑定手机
 */
exports.getUserInfo = async (req, res) => {
  try {
    const { user_id } = req.query;

    if (!user_id) {
      return res.status(400).json({ success: false, message: '请提供用户ID' });
    }

    const user = await User.findByPk(user_id, {
      attributes: ['id', 'nickname', 'phone']
    });

    if (!user) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    // 脱敏手机号
    const maskPhone = (phone) => {
      if (!phone || phone.length < 7) return phone;
      return phone.substring(0, 3) + '****' + phone.substring(phone.length - 4);
    };

    res.json({
      success: true,
      data: {
        id: user.id,
        nickname: user.nickname,
        phone: maskPhone(user.phone),
        has_bindphone: !!user.phone
      }
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({ success: false, message: '获取用户信息失败' });
  }
};

/**
 * 6. 预约记录查询 (getUserAppointments)
 * 参数: user_id (必填), service_name, date, date_from, date_to, store_name, status
 * 返回: 预约ID、门店名称、服务名称、医生姓名、预约日期时间、状态
 */
exports.getUserAppointments = async (req, res) => {
  try {
    const { user_id, service_name, date, date_from, date_to, store_name, status } = req.query;

    if (!user_id) {
      return res.status(400).json({ success: false, message: '请提供用户ID' });
    }

    const where = { user_id };

    // 状态筛选（数据库已经是 booked/verified/cancelled）
    if (status) {
      where.status = status;
    }

    // 日期筛选
    if (date) {
      where.appointment_date = date;
    } else if (date_from || date_to) {
      where.appointment_date = {};
      if (date_from) where.appointment_date[Op.gte] = date_from;
      if (date_to) where.appointment_date[Op.lte] = date_to;
    }

    // 构建关联查询条件
    const includeOptions = [
      { model: Doctor, as: 'doctor', attributes: ['id', 'name'] },
      { 
        model: Service, 
        as: 'service', 
        attributes: ['id', 'name'],
        where: service_name ? { name: { [Op.like]: `%${service_name}%` } } : undefined,
        required: !!service_name
      },
      { 
        model: Store, 
        as: 'store', 
        attributes: ['id', 'name'],
        where: store_name ? { name: { [Op.like]: `%${store_name}%` } } : undefined,
        required: !!store_name
      }
    ];

    const appointments = await Appointment.findAll({
      where,
      include: includeOptions,
      order: [['appointment_date', 'DESC'], ['appointment_time', 'DESC']]
    });

    res.json({
      success: true,
      data: appointments.map(apt => ({
        id: apt.id,
        store_name: apt.store?.name,
        service_name: apt.service?.name,
        doctor_name: apt.doctor?.name,
        appointment_date: apt.appointment_date,
        appointment_time: apt.appointment_time,
        status: apt.status
      }))
    });
  } catch (error) {
    console.error('查询预约记录失败:', error);
    res.status(500).json({ success: false, message: '查询预约记录失败' });
  }
};

/**
 * 7. 创建预约 (createAppointment)
 * 参数: user_id, store_name, service_name, doctor_name, appointment_date, appointment_time, customer_name, customer_phone, remark
 * 返回: 预约ID、预约详情、状态
 */
exports.createAppointment = async (req, res) => {
  try {
    const {
      user_id,
      store_name,
      service_name,
      doctor_name,
      appointment_date,
      appointment_time,
      customer_name,
      customer_phone,
      remark
    } = req.body;

    // 参数验证
    if (!user_id) {
      return res.status(400).json({ success: false, message: '请提供用户ID' });
    }
    if (!store_name) {
      return res.status(400).json({ success: false, message: '请提供门店名称' });
    }
    if (!service_name) {
      return res.status(400).json({ success: false, message: '请提供服务名称' });
    }
    if (!doctor_name) {
      return res.status(400).json({ success: false, message: '请提供医生名称' });
    }
    if (!appointment_date) {
      return res.status(400).json({ success: false, message: '请提供预约日期' });
    }
    if (!appointment_time) {
      return res.status(400).json({ success: false, message: '请提供预约时间' });
    }
    if (!customer_name) {
      return res.status(400).json({ success: false, message: '请提供客户姓名' });
    }
    if (!customer_phone) {
      return res.status(400).json({ success: false, message: '请提供客户手机号' });
    }

    // 查找门店
    const store = await Store.findOne({
      where: { name: { [Op.like]: `%${store_name}%` } }
    });
    if (!store) {
      return res.status(404).json({ success: false, message: '未找到该门店' });
    }

    // 查找服务
    const service = await Service.findOne({
      where: { name: { [Op.like]: `%${service_name}%` } }
    });
    if (!service) {
      return res.status(404).json({ success: false, message: '未找到该服务项目' });
    }

    // 查找医生
    const doctor = await Doctor.findOne({
      where: { name: { [Op.like]: `%${doctor_name}%` } }
    });
    if (!doctor) {
      return res.status(404).json({ success: false, message: '未找到该医生' });
    }

    // 检查时间是否可用（唯一约束：service_id + appointment_date + appointment_time）
    const normalizedTime = normalizeTime(appointment_time);
    const existingAppointment = await Appointment.findOne({
      where: {
        service_id: service.id,
        appointment_date,
        appointment_time: normalizedTime
      }
    });

    if (existingAppointment) {
      // 如果已取消的预约，可以重新预约同一时间段
      if (existingAppointment.status === 'cancelled') {
        // 更新已取消的预约记录
        await existingAppointment.update({
          user_id,
          doctor_id: doctor.id,
          store_id: store.id,
          customer_name,
          customer_phone,
          remark,
          status: 'booked'
        });
        return res.json({
          success: true,
          data: {
            id: existingAppointment.id,
            store_name: store.name,
            service_name: service.name,
            doctor_name: doctor.name,
            appointment_date,
            appointment_time: normalizedTime,
            status: 'booked'
          }
        });
      }
      return res.status(400).json({ success: false, message: '该时间段已被预约，请选择其他时间' });
    }

    // 创建预约
    const appointment = await Appointment.create({
      user_id,
      doctor_id: doctor.id,
      service_id: service.id,
      store_id: store.id,
      appointment_date,
      appointment_time: normalizedTime,
      customer_name,
      customer_phone,
      remark,
      status: 'booked'
    });

    res.json({
      success: true,
      data: {
        id: appointment.id,
        store_name: store.name,
        service_name: service.name,
        doctor_name: doctor.name,
        appointment_date,
        appointment_time: normalizedTime,
        status: 'booked'
      }
    });
  } catch (error) {
    console.error('创建预约失败:', error);
    res.status(500).json({ success: false, message: '创建预约失败' });
  }
};

/**
 * 8. 取消预约 (cancelAppointment)
 * 参数: user_id (必填), appointment_id (必填), reason (可选)
 * 返回: 取消结果
 */
exports.cancelAppointment = async (req, res) => {
  try {
    const { user_id, appointment_id, reason } = req.body;

    if (!user_id) {
      return res.status(400).json({ success: false, message: '请提供用户ID' });
    }
    if (!appointment_id) {
      return res.status(400).json({ success: false, message: '请提供预约ID' });
    }

    const appointment = await Appointment.findOne({
      where: { id: appointment_id, user_id }
    });

    if (!appointment) {
      return res.status(404).json({ success: false, message: '预约不存在' });
    }

    if (appointment.status === 'cancelled') {
      return res.status(400).json({ success: false, message: '该预约已取消' });
    }

    if (appointment.status === 'verified') {
      return res.status(400).json({ success: false, message: '已完成的预约无法取消' });
    }

    await appointment.update({
      status: 'cancelled'
    });

    res.json({ success: true, message: '预约已成功取消' });
  } catch (error) {
    console.error('取消预约失败:', error);
    res.status(500).json({ success: false, message: '取消预约失败' });
  }
};

// ==================== 兼容旧接口 ====================

exports.getStoreServices = async (req, res) => {
  req.query.store_id = req.params.store_id;
  return exports.getServices(req, res);
};

exports.getServiceDoctors = async (req, res) => {
  req.query.service_id = req.params.service_id;
  return exports.getDoctors(req, res);
};

exports.cancelAppointmentById = async (req, res) => {
  req.body.appointment_id = req.params.appointment_id;
  return exports.cancelAppointment(req, res);
};
