import request from '@/utils/request'

/**
 * 创建检查报告
 * @param {Object} data 报告数据
 */
export function createExaminationReport(data) {
  return request({
    url: '/examination-reports',
    method: 'POST',
    data
  })
}

/**
 * 获取检查报告列表
 * @param {Object} params { page, pageSize, customer_phone, doctor_id, status }
 */
export function getExaminationReportList(params) {
  return request({
    url: '/examination-reports',
    method: 'GET',
    params
  })
}

/**
 * 获取检查报告详情
 * @param {Number} id 报告ID
 */
export function getExaminationReportDetail(id) {
  return request({
    url: `/examination-reports/${id}`,
    method: 'GET'
  })
}

/**
 * 更新检查报告
 * @param {Number} id 报告ID
 * @param {Object} data 更新数据
 */
export function updateExaminationReport(id, data) {
  return request({
    url: `/examination-reports/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 上传治疗后照片
 * @param {Number} id 报告ID
 * @param {Array} afterPhotos 治疗后照片数组
 */
export function uploadAfterPhotos(id, afterPhotos) {
  return request({
    url: `/examination-reports/${id}/after-photos`,
    method: 'POST',
    data: { after_photos: afterPhotos }
  })
}

/**
 * 生成检查报告图片
 * @param {Number} id 报告ID
 * @param {Boolean} force 是否强制重新生成（默认true）
 */
export function generateExaminationReport(id, force = true) {
  return request({
    url: `/examination-reports/${id}/generate`,
    method: 'POST',
    data: { force }
  })
}

/**
 * 删除检查报告
 * @param {Number} id 报告ID
 */
export function deleteExaminationReport(id) {
  return request({
    url: `/examination-reports/${id}`,
    method: 'DELETE'
  })
}

