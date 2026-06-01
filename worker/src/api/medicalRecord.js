import request from '@/utils/request'

/**
 * 创建病例
 * @param {Object} data 病例数据
 */
export function createMedicalRecord(data) {
  return request({
    url: '/medical-records',
    method: 'POST',
    data
  })
}

/**
 * 获取病例列表
 * @param {Object} params { page, pageSize, customer_phone, doctor_id }
 */
export function getMedicalRecordList(params) {
  return request({
    url: '/medical-records',
    method: 'GET',
    params
  })
}

/**
 * 获取病例详情
 * @param {Number} id 病例ID
 */
export function getMedicalRecordDetail(id) {
  return request({
    url: `/medical-records/${id}`,
    method: 'GET'
  })
}

/**
 * 生成病例PDF
 * @param {Number} id 病例ID
 */
export function generateMedicalRecordPdf(id) {
  return request({
    url: `/medical-records/${id}/generate-pdf`,
    method: 'POST'
  })
}

/**
 * 删除病例
 * @param {Number} id 病例ID
 */
export function deleteMedicalRecord(id) {
  return request({
    url: `/medical-records/${id}`,
    method: 'DELETE'
  })
}

