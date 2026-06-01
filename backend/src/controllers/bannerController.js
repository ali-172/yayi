const { Banner, Service, BannerService, MemberDiscount } = require('../models');

/**
 * 获取轮播图列表
 */
exports.getList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status } = req.query;

    const where = {};
    if (status) {
      where.status = status;
    }

    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);

    const { count, rows } = await Banner.findAndCountAll({
      where,
      include: [
        {
          model: Service,
          as: 'services',
          attributes: ['id', 'name', 'image_url', 'price'],
          through: { attributes: [] }
        }
      ],
      order: [
        ['sort_order', 'ASC'],
        ['created_at', 'DESC']
      ],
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
    console.error('获取轮播图列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取轮播图列表失败',
      error: error.message
    });
  }
};

/**
 * 获取轮播图详情
 */
exports.getDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const banner = await Banner.findByPk(id, {
      include: [
        {
          model: Service,
          as: 'services',
          through: { attributes: [] }
        }
      ]
    });

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: '轮播图不存在'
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
    const bannerData = banner.toJSON();
    if (bannerData.services && bannerData.services.length > 0) {
      bannerData.services = bannerData.services.map(service => {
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
      data: bannerData
    });
  } catch (error) {
    console.error('获取轮播图详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取轮播图详情失败',
      error: error.message
    });
  }
};

/**
 * 创建轮播图
 */
exports.create = async (req, res) => {
  try {
    const { title, image_url, detail_content, sort_order, status, service_ids } = req.body;

    const banner = await Banner.create({
      title,
      image_url,
      detail_content,
      sort_order: sort_order || 0,
      status: status || 'active'
    });

    // 关联服务项目
    if (service_ids && Array.isArray(service_ids) && service_ids.length > 0) {
      await banner.setServices(service_ids);
    }

    // 重新查询以获取关联数据
    const result = await Banner.findByPk(banner.id, {
      include: [
        {
          model: Service,
          as: 'services',
          attributes: ['id', 'name', 'image_url', 'price'],
          through: { attributes: [] }
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: '创建轮播图成功',
      data: result
    });
  } catch (error) {
    console.error('创建轮播图错误:', error);
    res.status(500).json({
      success: false,
      message: '创建轮播图失败',
      error: error.message
    });
  }
};

/**
 * 更新轮播图
 */
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, image_url, detail_content, sort_order, status, service_ids } = req.body;

    const banner = await Banner.findByPk(id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: '轮播图不存在'
      });
    }

    await banner.update({
      title,
      image_url,
      detail_content,
      sort_order,
      status
    });

    // 更新关联服务项目
    if (service_ids !== undefined) {
      await banner.setServices(service_ids || []);
    }

    // 重新查询以获取关联数据
    const result = await Banner.findByPk(banner.id, {
      include: [
        {
          model: Service,
          as: 'services',
          attributes: ['id', 'name', 'image_url', 'price'],
          through: { attributes: [] }
        }
      ]
    });

    res.json({
      success: true,
      message: '更新轮播图成功',
      data: result
    });
  } catch (error) {
    console.error('更新轮播图错误:', error);
    res.status(500).json({
      success: false,
      message: '更新轮播图失败',
      error: error.message
    });
  }
};

/**
 * 删除轮播图
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    const banner = await Banner.findByPk(id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: '轮播图不存在'
      });
    }

    // 先删除关联关系
    await banner.setServices([]);
    await banner.destroy();

    res.json({
      success: true,
      message: '删除轮播图成功'
    });
  } catch (error) {
    console.error('删除轮播图错误:', error);
    res.status(500).json({
      success: false,
      message: '删除轮播图失败',
      error: error.message
    });
  }
};
