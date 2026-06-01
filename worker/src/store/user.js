import { defineStore } from 'pinia'
import { getMyDoctorInfo } from '@/api/doctor'
import { getStoreDetail } from '@/api/store'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: uni.getStorageSync('worker_token') || '',
    userInfo: uni.getStorageSync('worker_userInfo') || null,
    doctorInfo: uni.getStorageSync('worker_doctorInfo') || null,
    storeInfo: uni.getStorageSync('worker_storeInfo') || null
  }),
  
  getters: {
    // 是否已登录
    isLogin: (state) => !!state.token,
    
    // 是否是前台
    isReceptionist: (state) => state.userInfo?.role === 'receptionist',
    
    // 是否是医师
    isDoctor: (state) => state.userInfo?.role === 'doctor',
    
    // 获取角色名称
    roleName: (state) => {
      const roleMap = {
        'receptionist': '前台',
        'doctor': '医师',
        'admin': '管理员'
      }
      return roleMap[state.userInfo?.role] || '未知角色'
    },
    
    // 获取门店名称
    storeName: (state) => {
      return state.storeInfo?.name || '未知门店'
    },
    
    // 获取医师名称
    doctorName: (state) => {
      return state.doctorInfo?.name || '未知医师'
    },
    
    // 获取医师ID
    doctorId: (state) => {
      return state.doctorInfo?.id || null
    }
  },
  
  actions: {
    // 设置 Token
    setToken(token) {
      this.token = token
      uni.setStorageSync('worker_token', token)
    },
    
    // 设置用户信息
    setUserInfo(userInfo) {
      this.userInfo = userInfo
      uni.setStorageSync('worker_userInfo', userInfo)
    },
    
    // 设置医师信息
    setDoctorInfo(doctorInfo) {
      this.doctorInfo = doctorInfo
      uni.setStorageSync('worker_doctorInfo', doctorInfo)
    },
    
    // 设置门店信息
    setStoreInfo(storeInfo) {
      this.storeInfo = storeInfo
      uni.setStorageSync('worker_storeInfo', storeInfo)
    },
    
    // 登录
    login(token, userInfo) {
      this.setToken(token)
      this.setUserInfo(userInfo)
    },
    
    // 获取医师信息（医师角色专用）
    async fetchDoctorInfo() {
      try {
        if (!this.isDoctor) {
          console.warn('当前用户不是医师角色')
          return false
        }
        
        const res = await getMyDoctorInfo()
        
        if (res.success && res.data) {
          this.setDoctorInfo(res.data)
          
          // 同时保存门店信息
          if (res.data.store) {
            this.setStoreInfo(res.data.store)
          }
          
          return true
        } else {
          console.error('获取医师信息失败:', res.message)
          return false
        }
      } catch (err) {
        console.error('获取医师信息异常:', err)
        return false
      }
    },
    
    // 获取门店信息（前台角色专用）
    async fetchStoreInfo() {
      try {
        if (!this.isReceptionist) {
          console.warn('当前用户不是前台角色')
          return false
        }
        
        const storeId = this.userInfo?.store_id
        if (!storeId) {
          console.error('用户未关联门店')
          return false
        }
        
        const res = await getStoreDetail(storeId)
        
        if (res.success && res.data) {
          this.setStoreInfo(res.data)
          return true
        } else {
          console.error('获取门店信息失败:', res.message)
          return false
        }
      } catch (err) {
        console.error('获取门店信息异常:', err)
        return false
      }
    },
    
    // 登出
    logout() {
      // 清除store状态
      this.token = ''
      this.userInfo = null
      this.doctorInfo = null
      this.storeInfo = null
      
      // 清除本地存储
      uni.removeStorageSync('worker_token')
      uni.removeStorageSync('worker_userInfo')
      uni.removeStorageSync('worker_doctorInfo')
      uni.removeStorageSync('worker_storeInfo')
      
      // 显示提示（如果还没有显示过）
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
            console.log('已跳转到登录页')
          },
          fail: (err) => {
            console.error('跳转登录页失败:', err)
            // 如果reLaunch失败，尝试使用navigateTo
            uni.navigateTo({
              url: '/pages/login/login'
            })
          }
        })
      }, 500)
    }
  }
})

