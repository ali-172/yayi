<template>
  <view class="login-container">
    <view class="login-box">
      <!-- 标题 -->
      <view class="title">医师预约系统</view>
      
      <!-- 表单 -->
      <view class="form">
        <view class="form-item">
          <view class="input-wrapper">
            <text class="input-icon">👤</text>
            <input 
              v-model="formData.username" 
              class="form-input" 
              placeholder="请输入账号"
              placeholder-class="input-placeholder"
            />
          </view>
        </view>
        
        <view class="form-item">
          <view class="input-wrapper">
            <text class="input-icon">🔒</text>
            <input 
              v-model="formData.password" 
              class="form-input" 
              type="password"
              placeholder="请输入密码"
              placeholder-class="input-placeholder"
              @confirm="handleLogin"
            />
          </view>
        </view>
        
        <!-- 记住登录 -->
        <view class="remember-box">
          <checkbox-group @change="handleRememberChange">
            <label class="remember-label">
              <checkbox :checked="rememberLogin" color="#667eea" />
              <text class="remember-text">记住登录</text>
            </label>
          </checkbox-group>
        </view>
        
        <!-- 登录按钮 -->
        <button 
          class="btn-login" 
          :disabled="loading"
          @click="handleLogin"
        >
          <text v-if="!loading">登 录</text>
          <text v-else>登录中...</text>
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { login } from '@/api/auth'

const userStore = useUserStore()

const formData = ref({
  username: '',
  password: ''
})

const rememberLogin = ref(false)
const loading = ref(false)

// 加载记住的登录信息
onMounted(() => {
  const savedUsername = uni.getStorageSync('worker_saved_username')
  const savedPassword = uni.getStorageSync('worker_saved_password')
  
  if (savedUsername && savedPassword) {
    formData.value.username = savedUsername
    formData.value.password = savedPassword
    rememberLogin.value = true
  }
  
  // 如果已经登录，根据角色跳转到对应首页
  if (userStore.isLogin) {
    let targetUrl = '/pages/login/login'
    
    if (userStore.isReceptionist) {
      targetUrl = '/pages/tabs/receptionist-home'
    } else if (userStore.isDoctor) {
      targetUrl = '/pages/tabs/doctor-home'
    }
    
    uni.reLaunch({
      url: targetUrl
    })
  }
})

// 记住登录状态变化
const handleRememberChange = (e) => {
  rememberLogin.value = e.detail.value.length > 0
}

// 登录
const handleLogin = async () => {
  // 验证输入
  if (!formData.value.username) {
    uni.showToast({
      title: '请输入账号',
      icon: 'none'
    })
    return
  }
  
  if (!formData.value.password) {
    uni.showToast({
      title: '请输入密码',
      icon: 'none'
    })
    return
  }
  
  try {
    loading.value = true
    
    const res = await login({
      username: formData.value.username,
      password: formData.value.password
    })
    
    // 检查角色是否是前台或医师
    if (res.data.user.role !== 'receptionist' && res.data.user.role !== 'doctor') {
      uni.showToast({
        title: '您没有权限登录工人端',
        icon: 'none',
        duration: 2000
      })
      loading.value = false
      return
    }
    
    // 保存登录信息
    userStore.login(res.data.token, res.data.user)
    
    // 如果选择记住登录，保存账号密码
    if (rememberLogin.value) {
      uni.setStorageSync('worker_saved_username', formData.value.username)
      uni.setStorageSync('worker_saved_password', formData.value.password)
    } else {
      uni.removeStorageSync('worker_saved_username')
      uni.removeStorageSync('worker_saved_password')
    }
    
    uni.showToast({
      title: '登录成功',
      icon: 'success'
    })
    
    // 根据角色跳转到不同的首页
    setTimeout(() => {
      let targetUrl = '/pages/login/login'
      
      if (res.data.user.role === 'receptionist') {
        targetUrl = '/pages/tabs/receptionist-home'
      } else if (res.data.user.role === 'doctor') {
        targetUrl = '/pages/tabs/doctor-home'
      }
      
      uni.reLaunch({
        url: targetUrl
      })
    }, 500)
    
  } catch (err) {
    console.error('登录失败:', err)
    uni.showToast({
      title: err?.message || '登录失败，请重试',
      icon: 'none',
      duration: 2000
    })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
  box-sizing: border-box;
}

.login-box {
  width: 100%;
  max-width: 600rpx;
  background: #ffffff;
  border-radius: 30rpx;
  padding: 80rpx 50rpx 60rpx;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.2);
  box-sizing: border-box;
}

.title {
  text-align: center;
  font-size: 48rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 80rpx;
  letter-spacing: 4rpx;
}

.form {
  width: 100%;
  box-sizing: border-box;
}

.form-item {
  margin-bottom: 32rpx;
  box-sizing: border-box;
}

.input-wrapper {
  display: flex;
  align-items: center;
  width: 100%;
  height: 96rpx;
  background: #f8f9fa;
  border-radius: 20rpx;
  padding: 0 24rpx;
  box-sizing: border-box;
  transition: all 0.3s ease;
  border: 2rpx solid transparent;
}

.input-wrapper:focus-within {
  background: #ffffff;
  border-color: #667eea;
  box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.15);
}

.input-icon {
  font-size: 36rpx;
  margin-right: 20rpx;
  flex-shrink: 0;
}

.form-input {
  flex: 1;
  height: 100%;
  background: transparent;
  border: none;
  font-size: 30rpx;
  color: #333;
  box-sizing: border-box;
}

.input-placeholder {
  color: #bbb;
  font-size: 28rpx;
}

.remember-box {
  margin-bottom: 50rpx;
  padding-left: 4rpx;
}

.remember-label {
  display: flex;
  align-items: center;
}

.remember-text {
  margin-left: 16rpx;
  font-size: 28rpx;
  color: #666;
}

.btn-login {
  width: 100%;
  height: 100rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  font-size: 34rpx;
  font-weight: bold;
  letter-spacing: 8rpx;
  border-radius: 20rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10rpx 30rpx rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.btn-login:active {
  transform: translateY(2rpx);
  box-shadow: 0 6rpx 20rpx rgba(102, 126, 234, 0.3);
}

.btn-login[disabled] {
  opacity: 0.6;
  transform: none;
}
</style>

