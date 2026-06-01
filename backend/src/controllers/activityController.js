const { Activity, Service, MemberDiscount, sequelize } = require('../models');

// 获取活动列表
exports.getActivityList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status } = req.query;
    const where = {};
    if (status) {
      where.status = status;
    }

    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);

    const { count, rows } = await Activity.findAndCountAll({
      where,
      include: [
        {
          model: Service,
          as: 'services',
          through: { attributes: [] }
        }
      ],
      order: [['sort_order', 'ASC'], ['created_at', 'DESC']],
      limit,
      offset,
      distinct: true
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
    console.error('获取活动列表失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误',
      error: error.message
    });
  }
};

// 获取活动详情
exports.getActivityDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const activity = await Activity.findByPk(id, {
      include: [
        {
          model: Service,
          as: 'services',
          through: { attributes: [] }
        }
      ]
    });

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: '活动不存在'
      });
    }

    // 获取所有折扣配置
    const discounts = await MemberDiscount.findAll();
    const discountMap = {};
    discounts.forEach(d => {
      if (!discountMap[d.project_type]) discountMap[d.project_type] = {};
      discountMap[d.project_type][d.member_level] = parseFloat(d.discount_rate);
    });

    // 为关联服务计算会员价格
    const activityData = activity.toJSON();
    if (activityData.services && activityData.services.length > 0) {
      activityData.services = activityData.services.map(service => {
        const price = parseFloat(service.price) || 0;
        const typeDiscounts = discountMap[service.project_type] || {};
        service.member_prices = {
          normal: Math.round(price * (typeDiscounts.normal || 1) * 100) / 100,
          vip: Math.round(price * (typeDiscounts.vip || 1) * 100) / 100,
          platinum: Math.round(price * (typeDiscounts.platinum || 1) * 100) / 100,
          gold: Math.round(price * (typeDiscounts.gold || 1) * 100) / 100
        };
        return service;
      });
    }

    res.json({
      success: true,
      data: activityData
    });
  } catch (error) {
    console.error('获取活动详情失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误',
      error: error.message
    });
  }
};

// 创建活动
exports.createActivity = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { title, description, image_url, detail_content, sort_order, status, service_ids } = req.body;

    const activity = await Activity.create({
      title,
      description,
      image_url,
      detail_content,
      sort_order: sort_order || 0,
      status: status || 'active'
    }, { transaction: t });

    if (service_ids && Array.isArray(service_ids) && service_ids.length > 0) {
      const services = await Service.findAll({
        where: { id: service_ids },
        transaction: t
      });
      await activity.setServices(services, { transaction: t });
    }

    await t.commit();

    // Fetch fresh instance with services
    const newActivity = await Activity.findByPk(activity.id, {
      include: [{ model: Service, as: 'services', through: { attributes: [] } }]
    });

    res.status(201).json({
      success: true,
      message: '创建成功',
      data: newActivity
    });
  } catch (error) {
    await t.rollback();
    console.error('创建活动失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误',
      error: error.message
    });
  }
};

// 更新活动
exports.updateActivity = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { title, description, image_url, detail_content, sort_order, status, service_ids } = req.body;

    const activity = await Activity.findByPk(id);
    if (!activity) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: '活动不存在'
      });
    }

    await activity.update({
      title,
      description,
      image_url,
      detail_content,
      sort_order,
      status
    }, { transaction: t });

    if (service_ids && Array.isArray(service_ids)) {
      const services = await Service.findAll({
        where: { id: service_ids },
        transaction: t
      });
      await activity.setServices(services, { transaction: t });
    }

    await t.commit();

    const updatedActivity = await Activity.findByPk(id, {
      include: [{ model: Service, as: 'services', through: { attributes: [] } }]
    });

    res.json({
      success: true,
      message: '更新成功',
      data: updatedActivity
    });
  } catch (error) {
    await t.rollback();
    console.error('更新活动失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误',
      error: error.message
    });
  }
};

// 删除活动
exports.deleteActivity = async (req, res) => {
  try {
    const { id } = req.params;
    const activity = await Activity.findByPk(id);
    
    if (!activity) {
      return res.status(404).json({
        success: false,
        message: '活动不存在'
      });
    }

    // 先删除关联关系
    await activity.setServices([]);
    await activity.destroy();

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除活动失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误',
      error: error.message
    });
  }
};

