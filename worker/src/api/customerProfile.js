import request from '@/utils/request'

/**
 * 获取客户档案列表
 * @param {Object} params { page, pageSize, search, storeId }
 */
export function getCustomerList(params) {
  return request({
    url: '/customer-profiles',
    method: 'GET',
    params
  })
}

/**
 * 获取客户档案详情
 * @param {Number} id 档案ID
 */
export function getCustomerDetail(id) {
  return request({
    url: `/customer-profiles/${id}`,
    method: 'GET'
  })
}

/**
 * 根据客户电话获取客户档案
 * @param {String} phone 客户电话
 */
export function getCustomerByPhone(phone) {
  return request({
    url: `/customer-profiles/phone/${phone}`,
    method: 'GET'
  })
}

/**
 * 检查客户是否已建档（不抛出404错误）
 * @param {String} phone 客户电话
 * @returns {Promise<{exists: boolean, profile: Object|null}>}
 */
export async function checkCustomerProfile(phone) {
  try {
    const res = await request({
      url: `/customer-profiles/phone/${phone}`,
      method: 'GET'
    })
    return {
      exists: true,
      profile: res.data
    }
  } catch (err) {
    // 404 表示未建档，不是错误
    if (err?.message === '客户档案不存在') {
      return {
        exists: false,
        profile: null
      }
    }
    throw err
  }
}

/**
 * 根据手机号获取或创建用户
 * @param {String} phone 手机号
 * @param {Number} storeId 门店ID
 */
export function getOrCreateUserByPhone(phone, storeId) {
  return request({
    url: '/users/get-or-create-by-phone',
    method: 'POST',
    data: { phone, store_id: storeId }
  })
}

/**
 * 创建客户档案
 * @param {Object} data 档案数据
 */
export function createCustomerProfile(data) {
  return request({
    url: '/customer-profiles',
    method: 'POST',
    data
  })
}

/**
 * 更新客户档案
 * @param {Number} id 档案ID
 * @param {Object} data 档案数据
 */
export function updateCustomerProfile(id, data) {
  return request({
    url: `/customer-profiles/${id}`,
    method: 'PUT',
    data
  })
}

