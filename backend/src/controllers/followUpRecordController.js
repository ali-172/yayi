const { FollowUpRecord, CustomerProfile, User } = require('../models');
const { Op } = require('sequelize');

/**
 * 创建跟进记录
 */
exports.create = async (req, res) => {
  try {
    const {
      customer_profile_id,
      follow_up_date,
      follower_name,
      follower_id,
      content,
      is_initial
    } = req.body;
    
    // 验证必填字段
    if (!customer_profile_id || !follow_up_date || !follower_name || !content) {
      return res.status(400).json({
        success: false,
        message: '客户档案ID、跟进日期、跟进人姓名和跟进内容不能为空'
      });
    }
    
    // 检查客户档案是否存在
    const profile = await CustomerProfile.findByPk(customer_profile_id);
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: '客户档案不存在'
      });
    }
    
    // 创建跟进记录
    const record = await FollowUpRecord.create({
      customer_profile_id,
      follow_up_date,
      follower_name,
      follower_id,
      content,
      is_initial: is_initial || false
    });
    
    res.status(201).json({
      success: true,
      message: '创建跟进记录成功',
      data: record
    });
  } catch (error) {
    console.error('创建跟进记录错误:', error);
    res.status(500).json({
      success: false,
      message: '创建跟进记录失败',
      error: error.message
    });
  }
};

/**
 * 根据客户档案ID获取跟进记录列表
 */
exports.getListByProfileId = async (req, res) => {
  try {
    const { profileId } = req.params;
    
    // 检查客户档案是否存在
    const profile = await CustomerProfile.findByPk(profileId);
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: '客户档案不存在'
      });
    }
    
    // 查询跟进记录列表，按跟进日期倒序排列
    const records = await FollowUpRecord.findAll({
      where: { customer_profile_id: profileId },
      order: [['follow_up_date', 'DESC']],
      include: [
        {
          model: CustomerProfile,
          as: 'customer_profile',
          attributes: ['id', 'customer_name', 'customer_phone', 'profile_number']
        }
      ]
    });
    
    res.json({
      success: true,
      data: records
    });
  } catch (error) {
    console.error('获取跟进记录列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取跟进记录列表失败',
      error: error.message
    });
  }
};

/**
 * 获取跟进记录详情
 */
exports.getDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const record = await FollowUpRecord.findByPk(id, {
      include: [
        {
          model: CustomerProfile,
          as: 'customer_profile',
          attributes: ['id', 'customer_name', 'customer_phone', 'profile_number']
        }
      ]
    });
    
    if (!record) {
      return res.status(404).json({
        success: false,
        message: '跟进记录不存在'
      });
    }
    
    res.json({
      success: true,
      data: record
    });
  } catch (error) {
    console.error('获取跟进记录详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取跟进记录详情失败',
      error: error.message
    });
  }
};

/**
 * 更新跟进记录
 */
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      follow_up_date,
      follower_name,
      follower_id,
      content
    } = req.body;
    
    const record = await FollowUpRecord.findByPk(id);
    
    if (!record) {
      return res.status(404).json({
        success: false,
        message: '跟进记录不存在'
      });
    }
    
    // 准备更新数据
    const updateData = {};
    if (follow_up_date) updateData.follow_up_date = follow_up_date;
    if (follower_name) updateData.follower_name = follower_name;
    if (follower_id !== undefined) updateData.follower_id = follower_id;
    if (content) updateData.content = content;
    
    await record.update(updateData);
    
    res.json({
      success: true,
      message: '更新跟进记录成功',
      data: record
    });
  } catch (error) {
    console.error('更新跟进记录错误:', error);
    res.status(500).json({
      success: false,
      message: '更新跟进记录失败',
      error: error.message
    });
  }
};

/**
 * 删除跟进记录
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    
    const record = await FollowUpRecord.findByPk(id);
    
    if (!record) {
      return res.status(404).json({
        success: false,
        message: '跟进记录不存在'
      });
    }
    
    // 不允许删除初始记录
    if (record.is_initial) {
      return res.status(400).json({
        success: false,
        message: '初始跟进记录不允许删除'
      });
    }
    
    await record.destroy();
    
    res.json({
      success: true,
      message: '删除跟进记录成功'
    });
  } catch (error) {
    console.error('删除跟进记录错误:', error);
    res.status(500).json({
      success: false,
      message: '删除跟进记录失败',
      error: error.message
    });
  }
};

