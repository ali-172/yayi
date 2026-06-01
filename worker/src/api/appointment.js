import request from '@/utils/request'

/**
 * 获取预约列表
 * @param {Object} params 查询参数
 */
export function getAppointmentList(params) {
  return request({
    url: '/appointments',
    method: 'GET',
    params
  })
}

/**
 * 获取已核销客户列表（按手机号去重）
 * @param {Object} params { doctor_id, page, pageSize }
 */
export function getVerifiedCustomers(params) {
  return request({
    url: '/appointments/verified-customers',
    method: 'GET',
    params
  })
}

/**
 * 获取预约详情
 * @param {Number} id 预约ID
 */
export function getAppointmentDetail(id) {
  return request({
    url: `/appointments/${id}`,
    method: 'GET'
  })
}

/**
 * 更新预约状态（核销）
 * @param {Number} id 预约ID
 * @param {Object} data {status, remark}
 */
export function updateAppointment(id, data) {
  return request({
    url: `/appointments/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 核销预约
 * @param {Number} id 预约ID
 */
export function verifyAppointment(id) {
  return updateAppointment(id, { status: 'verified' })
}

/**
 * 取消预约
 * @param {Number} id 预约ID
 */
export function cancelAppointment(id) {
  return updateAppointment(id, { status: 'cancelled' })
}

