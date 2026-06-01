const { exec } = require('child_process');
const path = require('path');
const fs = require('fs').promises;

/**
 * 生成病历PDF
 * @param {Object} data - 病例数据
 * @param {string} data.patient_name - 患者姓名
 * @param {string} data.patient_gender - 患者性别
 * @param {string} data.patient_age - 患者年龄
 * @param {string} data.doctor_name - 医师名字
 * @param {string} data.visit_date - 就诊日期（格式：YYYY年MM月DD日）
 * @param {string} data.chief_complaint - 主诉
 * @param {string} data.present_illness - 现病史
 * @param {string} data.examination - 检查内容
 * @param {string} data.auxiliary_examination - 辅助检查
 * @param {string} data.diagnosis - 诊断
 * @param {string} data.treatment_plan - 治疗方案
 * @param {string} data.treatment - 治疗
 * @param {string} data.medical_advice - 医嘱
 * @param {Array<string>} data.image_urls - 影像图片URL列表
 * @param {string} data.base_url - 基础URL（用于下载图片）
 * @param {string} outputDir - 输出目录
 * @param {string} filename - 输出文件名（不含扩展名）
 * @returns {Promise<{success: boolean, pdfPath?: string, message?: string}>}
 */
async function generateMedicalRecordPdf(data, outputDir, filename) {
  return new Promise(async (resolve, reject) => {
    try {
      // 确保输出目录存在
      await fs.mkdir(outputDir, { recursive: true });
      
      // 构建替换字典（{V}占位符用于图片插入，不在这里设置文本）
      const replacements = {
        '{A}': data.patient_name || '',
        '{B}': data.patient_gender || '',
        '{C}': data.patient_age || '',
        '{D}': data.doctor_name || '',
        '{E}': data.visit_date || '',
        '{F}': data.chief_complaint || '',
        '{G}': data.present_illness || '',
        '{H}': data.examination || '',
        '{I}': data.auxiliary_examination || '',
        '{J}': data.diagnosis || '',
        '{K}': data.treatment_plan || '',
        '{L}': data.treatment || '',
        '{M}': data.medical_advice || '',
        '{V}': '' // 图片占位符，不设置文本，由Python脚本插入图片
      };
      
      // 获取图片URL列表
      const imageUrls = Array.isArray(data.image_urls) ? data.image_urls : [];
      const baseUrl = data.base_url || '';
      
      // 构建文件路径
      const templatePath = path.join(__dirname, '../../bingli/病历模板.docx');
      const outputDocxPath = path.join(outputDir, `${filename}.docx`);
      const outputPdfPath = path.join(outputDir, `${filename}.pdf`);
      
      // 检查模板文件是否存在
      try {
        await fs.access(templatePath);
      } catch (error) {
        return reject(new Error(`模板文件不存在: ${templatePath}`));
      }
      
      // 构建Python脚本路径
      const pythonScriptPath = path.join(__dirname, '../../bingli/generate_record.py');
      
      // 构建参数对象
      const params = {
        template_path: templatePath,
        replacements: replacements,
        output_docx_path: outputDocxPath,
        output_pdf_path: outputPdfPath,
        image_urls: imageUrls,
        base_url: baseUrl
      };
      
      // 构建命令
      const command = `python "${pythonScriptPath}" "${JSON.stringify(params).replace(/"/g, '\\"')}"`;
      
      // 执行Python脚本
      exec(command, { cwd: path.join(__dirname, '../../') }, async (error, stdout, stderr) => {
        if (error) {
          console.error('Python脚本执行错误:', error);
          console.error('stderr:', stderr);
          return reject(new Error(`PDF生成失败: ${error.message}`));
        }
        
        // 解析输出
        let result;
        try {
          // Python脚本输出JSON到stdout
          const output = stdout.trim();
          if (output) {
            result = JSON.parse(output);
          } else {
            // 如果没有输出，检查文件是否生成
            try {
              await fs.access(outputPdfPath);
              result = { success: true, pdf_path: outputPdfPath };
            } catch (fileError) {
              return reject(new Error('PDF文件未生成'));
            }
          }
        } catch (parseError) {
          // 如果解析失败，检查文件是否生成
          try {
            await fs.access(outputPdfPath);
            result = { success: true, pdf_path: outputPdfPath };
          } catch (fileError) {
            return reject(new Error(`输出解析失败: ${parseError.message}`));
          }
        }
        
        if (result.success) {
          // 确保PDF文件存在
          try {
            await fs.access(result.pdf_path || outputPdfPath);
            resolve({
              success: true,
              pdfPath: result.pdf_path || outputPdfPath
            });
          } catch (fileError) {
            reject(new Error('PDF文件未生成'));
          }
        } else {
          reject(new Error(result.message || 'PDF生成失败'));
        }
      });
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = {
  generateMedicalRecordPdf
};

