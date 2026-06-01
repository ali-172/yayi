import request from '@/utils/request'

/**
 * 获取启用的牙齿异常原因列表
 */
export function getTeethAbnormalReasons() {
  return request({
    url: '/teeth-abnormal-reasons',
    method: 'GET',
    params: { enabled_only: 'true' }
  })
}
