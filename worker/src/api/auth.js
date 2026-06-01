import request from '@/utils/request'

/**
 * 用户登录
 * @param {Object} data {username, password}
 */
export function login(data) {
  return request({
    url: '/auth/login',
    method: 'POST',
    data
  })
}

/**
 * 获取当前用户信息
 */
export function getUserInfo() {
  return request({
    url: '/auth/me',
    method: 'GET'
  })
}

