const { MedicalRecord, Doctor, Appointment } = require('../models');
const { Op } = require('sequelize');
const { generateMedicalRecordPdf } = require('../utils/bingliGenerator');
const path = require('path');
const fs = require('fs').promises;

/**
 * 格式化日期为中文格式
 * @param {Date|string} date - 日期对象或日期字符串
 * @returns {string} 格式化的日期字符串（YYYY年MM月DD日）
 */
const formatDateChinese = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}年${month}月${day}日`;
};

/**
 * 创建病例
 */
exports.create = async (req, res) => {
  try {
    const {
      appointment_id,
      customer_name,
      customer_phone,
      customer_gender,
      customer_age,
      doctor_id,
      doctor_name,
      visit_date,
      chief_complaint,
      present_illness,
      examination,
      auxiliary_examination,
      diagnosis,
      treatment_plan,
      treatment,
      medical_advice,
      images
    } = req.body;
    
    // 验证必填字段
    if (!customer_name || !customer_phone || !customer_gender || !customer_age || !doctor_id || !doctor_name) {
      return res.status(400).json({
        success: false,
        message: '患者姓名、电话、性别、年龄、医师ID和医师名字不能为空'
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
    
    // 如果提供了预约ID，检查预约是否存在
    if (appointment_id) {
      const appointment = await Appointment.findByPk(appointment_id);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: '预约不存在'
        });
      }
    }
    
    // 检查每日限制：每个医师每天只能为同一客户创建一个病例
    const today = visit_date || new Date().toISOString().split('T')[0];
    const existingRecord = await MedicalRecord.findOne({
      where: {
        doctor_id,
        customer_phone,
        visit_date: today
      }
    });
    
    if (existingRecord) {
      return res.status(400).json({
        success: false,
        message: '该医师今天已为该客户创建过病例，每天只能创建一个'
      });
    }
    
    // 如果没有提供就诊日期，使用今天
    const finalVisitDate = visit_date || new Date().toISOString().split('T')[0];
    
    // 创建病例
    const medicalRecord = await MedicalRecord.create({
      appointment_id: appointment_id || null,
      customer_name,
      customer_phone,
      customer_gender,
      customer_age,
      doctor_id,
      doctor_name,
      visit_date: finalVisitDate,
      chief_complaint: chief_complaint || null,
      present_illness: present_illness || null,
      examination: examination || null,
      auxiliary_examination: auxiliary_examination || null,
      diagnosis: diagnosis || null,
      treatment_plan: treatment_plan || null,
      treatment: treatment || null,
      medical_advice: medical_advice || null,
      images: images || []
    });
    
    res.status(201).json({
      success: true,
      message: '创建病例成功',
      data: medicalRecord
    });
  } catch (error) {
    console.error('创建病例错误:', error);
    res.status(500).json({
      success: false,
      message: '创建病例失败',
      error: error.message
    });
  }
};

/**
 * 获取病例列表
 */
exports.getList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, customer_phone, doctor_id } = req.query;
    
    const where = {};
    if (customer_phone) {
      where.customer_phone = customer_phone;
    }
    if (doctor_id) {
      where.doctor_id = doctor_id;
    }
    
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    const { count, rows } = await MedicalRecord.findAndCountAll({
      where,
      include: [
        {
          model: Doctor,
          as: 'doctor',
          attributes: ['id', 'name'],
          required: false
        },
        {
          model: Appointment,
          as: 'appointment',
          attributes: ['id', 'appointment_date', 'appointment_time'],
          required: false
        }
      ],
      order: [['visit_date', 'DESC'], ['created_at', 'DESC']],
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
    console.error('获取病例列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取病例列表失败',
      error: error.message
    });
  }
};

/**
 * 获取病例详情
 */
exports.getDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const medicalRecord = await MedicalRecord.findByPk(id, {
      include: [
        {
          model: Doctor,
          as: 'doctor',
          attributes: ['id', 'name', 'introduction'],
          required: false
        },
        {
          model: Appointment,
          as: 'appointment',
          attributes: ['id', 'appointment_date', 'appointment_time', 'service_id', 'store_id'],
          required: false
        }
      ]
    });
    
    if (!medicalRecord) {
      return res.status(404).json({
        success: false,
        message: '病例不存在'
      });
    }
    
    res.json({
      success: true,
      data: medicalRecord
    });
  } catch (error) {
    console.error('获取病例详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取病例详情失败',
      error: error.message
    });
  }
};

/**
 * 生成病例PDF
 */
exports.generatePdf = async (req, res) => {
  try {
    const { id } = req.params;
    
    const medicalRecord = await MedicalRecord.findByPk(id);
    
    if (!medicalRecord) {
      return res.status(404).json({
        success: false,
        message: '病例不存在'
      });
    }
    
    // 如果PDF已存在，直接返回
    if (medicalRecord.pdf_path) {
      try {
        const pdfPath = path.join(__dirname, '../../', medicalRecord.pdf_path);
        await fs.access(pdfPath);
        return res.json({
          success: true,
          message: 'PDF已存在',
          data: {
            pdf_path: medicalRecord.pdf_path
          }
        });
      } catch (error) {
        // PDF文件不存在，需要重新生成
      }
    }
    
    // 准备数据
    const visitDate = formatDateChinese(medicalRecord.visit_date);
    
    // 构建输出目录和文件名
    const outputDir = path.join(__dirname, '../../uploads/medical-records');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `病历_${medicalRecord.customer_name}_${timestamp}`;
    
    // 获取图片URL列表
    const imageUrls = Array.isArray(medicalRecord.images) 
      ? medicalRecord.images 
      : (medicalRecord.images ? [medicalRecord.images] : []);
    
    // 构建基础URL（用于下载图片）
    const baseUrl = process.env.SERVER_URL || 'https://6sr8wc135175.vicp.fun';
    
    // 生成PDF
    const result = await generateMedicalRecordPdf({
      patient_name: medicalRecord.customer_name,
      patient_gender: medicalRecord.customer_gender,
      patient_age: String(medicalRecord.customer_age),
      doctor_name: medicalRecord.doctor_name,
      visit_date: visitDate,
      chief_complaint: medicalRecord.chief_complaint || '',
      present_illness: medicalRecord.present_illness || '',
      examination: medicalRecord.examination || '',
      auxiliary_examination: medicalRecord.auxiliary_examination || '',
      diagnosis: medicalRecord.diagnosis || '',
      treatment_plan: medicalRecord.treatment_plan || '',
      treatment: medicalRecord.treatment || '',
      medical_advice: medicalRecord.medical_advice || '',
      image_urls: imageUrls,
      base_url: baseUrl
    }, outputDir, filename);
    
    if (result.success) {
      // 更新病例的PDF路径（相对于项目根目录）
      const relativePdfPath = path.relative(path.join(__dirname, '../../'), result.pdfPath);
      await medicalRecord.update({
        pdf_path: relativePdfPath.replace(/\\/g, '/') // 统一使用正斜杠
      });
      
      res.json({
        success: true,
        message: 'PDF生成成功',
        data: {
          pdf_path: medicalRecord.pdf_path
        }
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.message || 'PDF生成失败'
      });
    }
  } catch (error) {
    console.error('生成PDF错误:', error);
    res.status(500).json({
      success: false,
      message: '生成PDF失败',
      error: error.message
    });
  }
};

/**
 * 删除病例
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    
    const medicalRecord = await MedicalRecord.findByPk(id);
    
    if (!medicalRecord) {
      return res.status(404).json({
        success: false,
        message: '病例不存在'
      });
    }
    
    // 如果存在PDF文件，删除它
    if (medicalRecord.pdf_path) {
      try {
        const pdfPath = path.join(__dirname, '../../', medicalRecord.pdf_path);
        await fs.unlink(pdfPath);
      } catch (error) {
        console.error('删除PDF文件失败:', error);
        // 继续删除记录，不因文件删除失败而阻止
      }
    }
    
    await medicalRecord.destroy();
    
    res.json({
      success: true,
      message: '删除病例成功'
    });
  } catch (error) {
    console.error('删除病例错误:', error);
    res.status(500).json({
      success: false,
      message: '删除病例失败',
      error: error.message
    });
  }
};

