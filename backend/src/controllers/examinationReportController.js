const { ExaminationReport, Doctor, Store, Service } = require('../models');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs').promises;

/**
 * 创建检查报告
 */
exports.create = async (req, res) => {
  try {
    const {
      customer_name,
      customer_phone,
      customer_gender,
      customer_age,
      doctor_id,
      doctor_name,
      store_id,
      store_name,
      examination_date,
      before_photos,
      after_photos,
      teeth_marks,
      rating,
      check_cycle,
      chief_complaint,
      doctor_advice
    } = req.body;

    // 验证必填字段
    if (!customer_name || !customer_phone || !customer_gender || !customer_age) {
      return res.status(400).json({
        success: false,
        message: '客户姓名、电话、性别、年龄不能为空'
      });
    }

    if (!doctor_id || !doctor_name) {
      return res.status(400).json({
        success: false,
        message: '医师信息不能为空'
      });
    }

    if (!before_photos || !Array.isArray(before_photos) || before_photos.length !== 5) {
      return res.status(400).json({
        success: false,
        message: '治疗前照片必须上传5张'
      });
    }

    if (!teeth_marks || typeof teeth_marks !== 'object') {
      return res.status(400).json({
        success: false,
        message: '牙齿标记数据不能为空'
      });
    }

    if (!rating) {
      return res.status(400).json({
        success: false,
        message: '评分不能为空'
      });
    }

    // 验证主诉（必填）
    if (!chief_complaint || !chief_complaint.trim()) {
      return res.status(400).json({
        success: false,
        message: '主诉不能为空'
      });
    }

    // 验证检查周期（必填）
    if (!check_cycle || !check_cycle.trim()) {
      return res.status(400).json({
        success: false,
        message: '检查周期不能为空'
      });
    }

    // 检查医师是否存在
    const doctor = await Doctor.findByPk(doctor_id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: '医师不存在'
      });
    }

    // 创建检查报告
    const report = await ExaminationReport.create({
      customer_name,
      customer_phone,
      customer_gender,
      customer_age,
      doctor_id,
      doctor_name,
      store_id: store_id || null,
      store_name: store_name || null,
      examination_date: examination_date || new Date().toISOString().split('T')[0],
      before_photos,
      after_photos: after_photos || [],
      teeth_marks,
      rating,
      check_cycle: check_cycle || null,
      chief_complaint: chief_complaint || null,
      doctor_advice: doctor_advice || null,
      status: 'draft'
    });

    res.status(201).json({
      success: true,
      message: '创建检查报告成功',
      data: report
    });
  } catch (error) {
    console.error('创建检查报告错误:', error);
    res.status(500).json({
      success: false,
      message: '创建检查报告失败',
      error: error.message
    });
  }
};

/**
 * 获取检查报告列表
 */
exports.getList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, customer_phone, doctor_id, status } = req.query;

    const where = {};
    if (customer_phone) {
      where.customer_phone = customer_phone;
    }
    if (doctor_id) {
      where.doctor_id = doctor_id;
    }
    if (status) {
      where.status = status;
    }

    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);

    const { count, rows } = await ExaminationReport.findAndCountAll({
      where,
      include: [
        {
          model: Doctor,
          as: 'doctor',
          attributes: ['id', 'name'],
          required: false
        },
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name'],
          required: false
        }
      ],
      order: [['examination_date', 'DESC'], ['created_at', 'DESC']],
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
    console.error('获取检查报告列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取检查报告列表失败',
      error: error.message
    });
  }
};

/**
 * 获取检查报告详情
 */
exports.getDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await ExaminationReport.findByPk(id, {
      include: [
        {
          model: Doctor,
          as: 'doctor',
          attributes: ['id', 'name', 'introduction'],
          required: false
        },
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name', 'address'],
          required: false
        }
      ]
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: '检查报告不存在'
      });
    }

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error('获取检查报告详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取检查报告详情失败',
      error: error.message
    });
  }
};

/**
 * 更新检查报告
 */
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const report = await ExaminationReport.findByPk(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: '检查报告不存在'
      });
    }

    // 验证主诉（必填）
    if (updateData.chief_complaint !== undefined && (!updateData.chief_complaint || !updateData.chief_complaint.trim())) {
      return res.status(400).json({
        success: false,
        message: '主诉不能为空'
      });
    }

    // 验证检查周期（必填）
    if (updateData.check_cycle !== undefined && (!updateData.check_cycle || !updateData.check_cycle.trim())) {
      return res.status(400).json({
        success: false,
        message: '检查周期不能为空'
      });
    }

    // 更新报告
    await report.update(updateData);

    res.json({
      success: true,
      message: '更新检查报告成功',
      data: report
    });
  } catch (error) {
    console.error('更新检查报告错误:', error);
    res.status(500).json({
      success: false,
      message: '更新检查报告失败',
      error: error.message
    });
  }
};

/**
 * 上传治疗后照片
 */
exports.uploadAfterPhotos = async (req, res) => {
  try {
    const { id } = req.params;
    const { after_photos } = req.body;

    if (!after_photos || !Array.isArray(after_photos) || after_photos.length !== 5) {
      return res.status(400).json({
        success: false,
        message: '治疗后照片必须上传5张'
      });
    }

    const report = await ExaminationReport.findByPk(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: '检查报告不存在'
      });
    }

    await report.update({ after_photos });

    res.json({
      success: true,
      message: '上传治疗后照片成功',
      data: report
    });
  } catch (error) {
    console.error('上传治疗后照片错误:', error);
    res.status(500).json({
      success: false,
      message: '上传治疗后照片失败',
      error: error.message
    });
  }
};

/**
 * 生成检查报告图片
 */
exports.generateReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { force } = req.body; // 是否强制重新生成

    const report = await ExaminationReport.findByPk(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: '检查报告不存在'
      });
    }

    // 如果不是强制重新生成，且报告图片已存在，直接返回
    if (!force && report.report_images && report.report_images.length === 3) {
      try {
        // 检查第一张图片是否存在
        const firstImagePath = path.join(__dirname, '../../', report.report_images[0]);
        await fs.access(firstImagePath);
        return res.json({
          success: true,
          message: '报告图片已存在',
          data: {
            report_images: report.report_images
          }
        });
      } catch (error) {
        // 图片文件不存在，需要重新生成
      }
    }
    
    // 如果是强制重新生成，先删除旧的图片文件
    if (force && report.report_images && report.report_images.length > 0) {
      for (const imagePath of report.report_images) {
        try {
          const fullPath = path.join(__dirname, '../../', imagePath);
          await fs.unlink(fullPath);
        } catch (error) {
          // 忽略删除错误
        }
      }
    }

    // 动态导入生成器
    const { generateCombinedExaminationReport } = require('../utils/examinationReportGenerator');

    // 构建输出目录
    const outputDir = path.join(__dirname, '../../uploads/examination-reports');
    
    // 确保目录存在
    await fs.mkdir(outputDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filenamePrefix = `report_${report.customer_name}_${timestamp}`;

    // 计算牙齿统计数据
    const teethStats = calculateTeethStats(report.teeth_marks);

    // 构建基础URL
    const baseUrl = process.env.SERVER_URL || 'https://6sr8wc135175.vicp.fun';

    // 生成报告长图
    const result = await generateCombinedExaminationReport({
      customerName: report.customer_name,
      customerGender: report.customer_gender,
      customerAge: report.customer_age,
      examinationDate: report.examination_date,
      storeName: report.store_name || '口腔门诊部',
      chiefComplaint: report.chief_complaint || '',
      rating: report.rating,
      checkCycle: report.check_cycle || '',
      doctorAdvice: report.doctor_advice || '',
      beforePhotos: report.before_photos,
      afterPhotos: report.after_photos || [],
      teethMarks: report.teeth_marks,
      teethStats,
      baseUrl
    }, outputDir, filenamePrefix);

    if (result.success) {
      // 更新报告的图片路径（单张长图）
      const relativePath = path.relative(path.join(__dirname, '../../'), result.imagePath).replace(/\\/g, '/');
      
      await report.update({
        report_images: [relativePath],
        status: 'completed'
      });

      res.json({
        success: true,
        message: '报告生成成功',
        data: {
          report_images: [relativePath]
        }
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.message || '报告生成失败'
      });
    }
  } catch (error) {
    console.error('生成检查报告错误:', error);
    res.status(500).json({
      success: false,
      message: '生成检查报告失败',
      error: error.message
    });
  }
};

/**
 * 删除检查报告
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await ExaminationReport.findByPk(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: '检查报告不存在'
      });
    }

    // 删除报告图片文件
    if (report.report_images && report.report_images.length > 0) {
      for (const imagePath of report.report_images) {
        try {
          const fullPath = path.join(__dirname, '../../', imagePath);
          await fs.unlink(fullPath);
        } catch (error) {
          console.error('删除报告图片失败:', error);
        }
      }
    }

    await report.destroy();

    res.json({
      success: true,
      message: '删除检查报告成功'
    });
  } catch (error) {
    console.error('删除检查报告错误:', error);
    res.status(500).json({
      success: false,
      message: '删除检查报告失败',
      error: error.message
    });
  }
};

/**
 * 获取当前用户的检查报告列表（用户端专用）
 */
exports.getMyReports = async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const userId = req.user.id;

    // 获取用户信息（包含手机号）
    const { User } = require('../models');
    const user = await User.findByPk(userId);
    
    if (!user || !user.phone) {
      return res.json({
        success: true,
        data: {
          list: [],
          total: 0,
          page: parseInt(page),
          pageSize: parseInt(pageSize)
        }
      });
    }

    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);

    const { count, rows } = await ExaminationReport.findAndCountAll({
      where: {
        customer_phone: user.phone,
        status: 'completed' // 只返回已完成的报告
      },
      include: [
        {
          model: Doctor,
          as: 'doctor',
          attributes: ['id', 'name'],
          required: false
        },
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name'],
          required: false
        }
      ],
      order: [['examination_date', 'DESC'], ['created_at', 'DESC']],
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
    console.error('获取我的检查报告列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取检查报告列表失败',
      error: error.message
    });
  }
};

/**
 * 获取当前用户的检查报告详情（用户端专用）
 */
exports.getMyReportDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // 获取用户信息（包含手机号）
    const { User } = require('../models');
    const user = await User.findByPk(userId);
    
    if (!user || !user.phone) {
      return res.status(404).json({
        success: false,
        message: '用户信息不完整'
      });
    }

    const report = await ExaminationReport.findOne({
      where: {
        id,
        customer_phone: user.phone // 确保只能查看自己的报告
      },
      include: [
        {
          model: Doctor,
          as: 'doctor',
          attributes: ['id', 'name', 'introduction'],
          required: false
        },
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name', 'address'],
          required: false
        }
      ]
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: '检查报告不存在或无权限查看'
      });
    }

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error('获取检查报告详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取检查报告详情失败',
      error: error.message
    });
  }
};

/**
 * 计算牙齿统计数据
 */
function calculateTeethStats(teethMarks) {
  const stats = {
    totalTeeth: 32,
    currentTeeth: 32,    // 现有牙齿数量 = 32 - 缺失数量
    missingCount: 0,     // 缺失数量（蓝色标记）
    wisdomCount: 0,      // 智齿数量
    damagedCount: 0,     // 缺损数量
    prostheticsCount: 0, // 义齿数量
    abnormalReasons: []  // 异常原因分组统计 [{reason, count, images}]
  };

  if (!teethMarks || typeof teethMarks !== 'object') {
    return stats;
  }

  // 用于分组统计异常原因
  const reasonMap = {};

  Object.values(teethMarks).forEach(mark => {
    if (mark.status === 'missing') {
      stats.missingCount++;
    } else if (mark.status === 'abnormal') {
      const reason = mark.reason || '未知异常';
      
      // 分组统计
      if (!reasonMap[reason]) {
        reasonMap[reason] = { reason, count: 0, images: [] };
      }
      reasonMap[reason].count++;
      
      // 收集该异常原因对应的图片
      if (mark.image) {
        reasonMap[reason].images.push(mark.image);
      }

      // 兼容旧逻辑
      switch (reason) {
        case '智齿':
          stats.wisdomCount++;
          break;
        case '缺损':
          stats.damagedCount++;
          break;
        case '义齿':
          stats.prostheticsCount++;
          break;
        default:
          stats.damagedCount++;
          break;
      }
    }
  });

  stats.currentTeeth = stats.totalTeeth - stats.missingCount;
  
  // 转换为数组
  stats.abnormalReasons = Object.values(reasonMap);

  return stats;
}

