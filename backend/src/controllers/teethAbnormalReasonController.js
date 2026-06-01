const { TeethAbnormalReason } = require('../models');

// 默认异常原因（首次初始化时使用）
const DEFAULT_REASONS = ['智齿', '缺损', '义齿'];

/**
 * 获取所有异常原因列表
 */
exports.getList = async (req, res) => {
  try {
    const { enabled_only } = req.query;
    
    const where = {};
    if (enabled_only === 'true') {
      where.is_enabled = true;
    }
    
    let reasons = await TeethAbnormalReason.findAll({
      where,
      order: [['sort_order', 'ASC'], ['id', 'ASC']]
    });
    
    // 如果没有数据，初始化默认数据
    if (reasons.length === 0 && enabled_only !== 'true') {
      for (let i = 0; i < DEFAULT_REASONS.length; i++) {
        await TeethAbnormalReason.create({
          name: DEFAULT_REASONS[i],
          sort_order: i,
          is_enabled: true
        });
      }
      reasons = await TeethAbnormalReason.findAll({
        order: [['sort_order', 'ASC'], ['id', 'ASC']]
      });
    }
    
    res.json({
      success: true,
      data: reasons
    });
  } catch (error) {
    console.error('获取牙齿异常原因列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取牙齿异常原因列表失败',
      error: error.message
    });
  }
};

/**
 * 创建异常原因
 */
exports.create = async (req, res) => {
  try {
    const { name, sort_order = 0, is_enabled = true } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: '异常原因名称不能为空'
      });
    }
    
    // 检查名称是否重复
    const existing = await TeethAbnormalReason.findOne({ where: { name: name.trim() } });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: '该异常原因名称已存在'
      });
    }
    
    const reason = await TeethAbnormalReason.create({
      name: name.trim(),
      sort_order,
      is_enabled
    });
    
    res.json({
      success: true,
      message: '创建成功',
      data: reason
    });
  } catch (error) {
    console.error('创建牙齿异常原因错误:', error);
    res.status(500).json({
      success: false,
      message: '创建牙齿异常原因失败',
      error: error.message
    });
  }
};

/**
 * 更新异常原因
 */
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, sort_order, is_enabled } = req.body;
    
    const reason = await TeethAbnormalReason.findByPk(id);
    if (!reason) {
      return res.status(404).json({
        success: false,
        message: '异常原因不存在'
      });
    }
    
    // 如果修改名称，检查是否重复
    if (name && name.trim() !== reason.name) {
      const existing = await TeethAbnormalReason.findOne({ 
        where: { name: name.trim() } 
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: '该异常原因名称已存在'
        });
      }
    }
    
    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (sort_order !== undefined) updateData.sort_order = sort_order;
    if (is_enabled !== undefined) updateData.is_enabled = is_enabled;
    
    await reason.update(updateData);
    
    res.json({
      success: true,
      message: '更新成功',
      data: reason
    });
  } catch (error) {
    console.error('更新牙齿异常原因错误:', error);
    res.status(500).json({
      success: false,
      message: '更新牙齿异常原因失败',
      error: error.message
    });
  }
};

/**
 * 删除异常原因
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    
    const reason = await TeethAbnormalReason.findByPk(id);
    if (!reason) {
      return res.status(404).json({
        success: false,
        message: '异常原因不存在'
      });
    }
    
    await reason.destroy();
    
    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除牙齿异常原因错误:', error);
    res.status(500).json({
      success: false,
      message: '删除牙齿异常原因失败',
      error: error.message
    });
  }
};
