// HTTP 请求封装
import { getActivePinia } from 'pinia'
import { useUserStore } from '@/store/user'

const BASE_URL = 'http://localhost:3000/api'
const SERVER_URL = 'http://localhost:3000'

// 防重复跳转标志
let isRedirecting = false

/**
 * 处理401未授权错误
 */
function handleUnauthorized() {
  // 防止重复跳转
  if (isRedirecting) {
    return
  }
  isRedirecting = true
  
  // 清除本地存储
  uni.removeStorageSync('worker_token')
  uni.removeStorageSync('worker_userInfo')
  uni.removeStorageSync('worker_doctorInfo')
  uni.removeStorageSync('worker_storeInfo')
  
  // 尝试获取store实例并清除状态
  try {
    const pinia = getActivePinia()
    if (pinia) {
      // 尝试获取store实例
      // 注意：useUserStore需要在setup上下文中使用，这里尝试直接使用
      // 如果失败，至少本地存储已清除，跳转后store会自动同步
      const userStore = useUserStore()
      // 直接清除store状态，避免重复跳转
      userStore.token = ''
      userStore.userInfo = null
      userStore.doctorInfo = null
      userStore.storeInfo = null
    }
  } catch (err) {
    // 如果无法获取store，至少本地存储已清除，跳转后store会自动同步
    console.warn('无法获取store实例，将依赖本地存储清除:', err)
  }
  
  // 显示提示
  uni.showToast({
    title: '登录已失效，请重新登录',
    icon: 'none',
    duration: 2000
  })
  
  // 延迟跳转，确保提示显示
  setTimeout(() => {
    uni.reLaunch({
      url: '/pages/login/login',
      success: () => {
        // 跳转成功后重置标志
        setTimeout(() => {
          isRedirecting = false
        }, 1000)
      },
      fail: () => {
        // 跳转失败也重置标志，允许重试
        isRedirecting = false
      }
    })
  }, 500)
}

/**
 * 获取完整的图片URL
 * @param {String} imagePath 图片路径
 * @returns {String} 完整的图片URL
 */
export function getImageUrl(imagePath) {
  if (!imagePath) return ''
  // 如果已经是完整URL，直接返回
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }
  // 拼接服务器地址
  return SERVER_URL + (imagePath.startsWith('/') ? imagePath : '/' + imagePath)
}

/**
 * 发送 HTTP 请求
 * @param {Object} options 请求配置
 */
function request(options) {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('worker_token')
    
    // 处理请求参数：GET请求使用params，其他请求使用data
    const method = options.method || 'GET'
    const requestData = method === 'GET' 
      ? (options.params || options.data || {})
      : (options.data || {})
    
    uni.request({
      url: BASE_URL + options.url,
      method: method,
      data: requestData,
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      success: (res) => {
        // 支持所有 2xx 系列状态码
        if (res.statusCode >= 200 && res.statusCode < 300) {
          if (res.data.success) {
            resolve(res.data)
          } else {
            uni.showToast({
              title: res.data.message || '请求失败',
              icon: 'none'
            })
            reject(res.data)
          }
        } else if (res.statusCode === 401) {
          // 未授权,使用统一的处理函数
          handleUnauthorized()
          reject(res.data)
        } else {
          uni.showToast({
            title: res.data.message || '请求失败',
            icon: 'none'
          })
          reject(res.data)
        }
      },
      fail: (err) => {
        uni.showToast({
          title: '网络错误',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}

export default request

