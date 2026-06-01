import request from '@/utils/request'

/**
 * 获取当前登录用户的医师信息
 */
export function getMyDoctorInfo() {
  return request({
    url: '/doctors/my-info',
    method: 'GET'
  })
}

/**
 * 获取医师详情
 * @param {Number} id 医师ID
 */
export function getDoctorDetail(id) {
  return request({
    url: `/doctors/${id}`,
    method: 'GET'
  })
}

