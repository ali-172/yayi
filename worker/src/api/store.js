import request from '@/utils/request'

/**
 * 获取门店详情
 * @param {Number} id 门店ID
 */
export function getStoreDetail(id) {
  return request({
    url: `/stores/${id}`,
    method: 'GET'
  })
}

/**
 * 获取门店列表
 */
export function getStoreList(params) {
  return request({
    url: '/stores',
    method: 'GET',
    params
  })
}

/**
 * 获取门店的服务项目列表
 * @param {Number} id 门店ID
 */
export function getStoreServices(id) {
  return request({
    url: `/stores/${id}/services`,
    method: 'GET'
  })
}

