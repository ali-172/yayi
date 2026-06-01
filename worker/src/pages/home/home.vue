<template>
  <view class="home-container">
    <!-- 头部信息 -->
    <view class="header">
      <view class="user-info">
        <view class="avatar">
          <text class="avatar-icon">{{ userStore.isReceptionist ? '👔' : '👨‍⚕️' }}</text>
        </view>
        <view class="user-detail">
          <text class="user-name">{{ userStore.userInfo?.username || '未知用户' }}</text>
          <text class="user-role">{{ userStore.roleName }}</text>
        </view>
      </view>
      
      <view class="logout-btn" @click="handleLogout">
        <text class="logout-icon">🚪</text>
        <text class="logout-text">退出</text>
      </view>
    </view>
    
    <!-- 功能区域 -->
    <view class="content">
      <!-- 前台功能：扫码核销 -->
      <view v-if="userStore.isReceptionist" class="function-area">
        <view class="section-title">核销功能</view>
        
        <view class="scan-card" @click="handleScan">
          <view class="scan-icon">📷</view>
          <view class="scan-text">扫码核销</view>
          <view class="scan-desc">扫描用户预约码进行核销</view>
        </view>
        
        <!-- 今日核销统计（可选，暂时显示提示） -->
        <view class="stats-card">
          <view class="stats-title">今日核销</view>
          <view class="stats-number">-</view>
          <view class="stats-desc">统计功能开发中</view>
        </view>
      </view>
      
      <!-- 医师功能（预留） -->
      <view v-else-if="userStore.isDoctor" class="function-area">
        <view class="section-title">医师工作台</view>
        
        <view class="empty-state">
          <text class="empty-icon">🏥</text>
          <text class="empty-text">功能开发中...</text>
          <text class="empty-desc">医师端功能即将上线</text>
        </view>
      </view>
      
      <!-- 其他角色 -->
      <view v-else class="function-area">
        <view class="empty-state">
          <text class="empty-icon">⚠️</text>
          <text class="empty-text">无权限</text>
          <text class="empty-desc">您的角色无法使用此功能</text>
        </view>
      </view>
    </view>
    
    <!-- 核销确认弹窗 -->
    <view v-if="verifyModalVisible" class="verify-modal" @click="closeVerifyModal">
      <view class="verify-content" @click.stop>
        <view class="verify-header">
          <text class="verify-title">确认核销</text>
          <text class="verify-close" @click="closeVerifyModal">✕</text>
        </view>
        
        <view class="verify-body">
          <!-- 预约信息 -->
          <view v-if="currentAppointment" class="appointment-detail">
            <view class="detail-row">
              <text class="detail-label">预约编号：</text>
              <text class="detail-value">{{ currentAppointment.id }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">服务项目：</text>
              <text class="detail-value">{{ currentAppointment.service?.name || '-' }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">门店：</text>
              <text class="detail-value">{{ currentAppointment.store?.name || '-' }}</text>
            </view>
            <view class="detail-row" v-if="currentAppointment.doctor">
              <text class="detail-label">医师：</text>
              <text class="detail-value">{{ currentAppointment.doctor.name }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">预约时间：</text>
              <text class="detail-value highlight">
                {{ currentAppointment.appointment_date }} {{ currentAppointment.appointment_time }}
              </text>
            </view>
            <view class="detail-row">
              <text class="detail-label">客户姓名：</text>
              <text class="detail-value">{{ currentAppointment.customer_name }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">联系电话：</text>
              <text class="detail-value">{{ currentAppointment.customer_phone }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">状态：</text>
              <text class="detail-value" :class="`status-${currentAppointment.status}`">
                {{ statusText(currentAppointment.status) }}
              </text>
            </view>
          </view>
          
          <!-- 操作按钮 -->
          <view class="verify-actions">
            <button class="btn-cancel" @click="closeVerifyModal">取消</button>
            <button 
              class="btn-confirm" 
              :disabled="verifying || currentAppointment?.status !== 'booked'"
              @click="handleConfirmVerify"
            >
              <text v-if="!verifying">确认核销</text>
              <text v-else>核销中...</text>
            </button>
          </view>
          
          <view v-if="currentAppointment?.status !== 'booked'" class="warning-tip">
            ⚠️ 该预约已{{ statusText(currentAppointment?.status) }}，无法核销
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useUserStore } from '@/store/user'
import { getAppointmentDetail, verifyAppointment } from '@/api/appointment'

const userStore = useUserStore()

const verifyModalVisible = ref(false)
const currentAppointment = ref(null)
const verifying = ref(false)

// 状态文本映射
const statusText = (status) => {
  const map = {
    'booked': '已预约',
    'verified': '已核销',
    'cancelled': '已取消'
  }
  return map[status] || status
}

// 扫码
const handleScan = () => {
  uni.scanCode({
    scanType: ['qrCode'],
    success: async (res) => {
      console.log('扫码结果:', res.result)
      
      try {
        // 解析二维码内容
        const qrcodeData = JSON.parse(res.result)
        
        if (qrcodeData.type !== 'appointment') {
          uni.showToast({
            title: '无效的预约码',
            icon: 'none'
          })
          return
        }
        
        // 获取预约详情
        uni.showLoading({
          title: '加载中...'
        })
        
        const appointmentRes = await getAppointmentDetail(qrcodeData.id)
        
        uni.hideLoading()
        
        if (appointmentRes.success && appointmentRes.data) {
          currentAppointment.value = appointmentRes.data
          verifyModalVisible.value = true
        } else {
          uni.showToast({
            title: '预约不存在',
            icon: 'none'
          })
        }
        
      } catch (err) {
        uni.hideLoading()
        console.error('解析二维码失败:', err)
        uni.showToast({
          title: '无效的预约码格式',
          icon: 'none'
        })
      }
    },
    fail: (err) => {
      console.error('扫码失败:', err)
      if (err.errMsg !== 'scanCode:fail cancel') {
        uni.showToast({
          title: '扫码失败',
          icon: 'none'
        })
      }
    }
  })
}

// 关闭核销弹窗
const closeVerifyModal = () => {
  verifyModalVisible.value = false
  currentAppointment.value = null
}

// 确认核销
const handleConfirmVerify = async () => {
  if (!currentAppointment.value) return
  
  if (currentAppointment.value.status !== 'booked') {
    uni.showToast({
      title: '该预约无法核销',
      icon: 'none'
    })
    return
  }
  
  try {
    verifying.value = true
    
    const res = await verifyAppointment(currentAppointment.value.id)
    
    if (res.success) {
      uni.showToast({
        title: '核销成功',
        icon: 'success'
      })
      
      // 关闭弹窗
      setTimeout(() => {
        closeVerifyModal()
      }, 1500)
    } else {
      uni.showToast({
        title: res.message || '核销失败',
        icon: 'none'
      })
    }
    
  } catch (err) {
    console.error('核销失败:', err)
    uni.showToast({
      title: err?.message || '核销失败',
      icon: 'none'
    })
  } finally {
    verifying.value = false
  }
}

// 退出登录
const handleLogout = () => {
  uni.showModal({
    title: '确认退出',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
      }
    }
  })
}
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 60rpx 40rpx 40rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;
}

.avatar-icon {
  font-size: 50rpx;
}

.user-detail {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 36rpx;
  font-weight: bold;
  color: #ffffff;
  margin-bottom: 8rpx;
}

.user-role {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.2);
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
  align-self: flex-start;
}

.logout-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx;
}

.logout-icon {
  font-size: 36rpx;
  margin-bottom: 4rpx;
}

.logout-text {
  font-size: 20rpx;
  color: #ffffff;
}

.content {
  padding: 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 24rpx;
}

.function-area {
  width: 100%;
}

.scan-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 24rpx;
  padding: 60rpx 40rpx;
  text-align: center;
  box-shadow: 0 10rpx 40rpx rgba(102, 126, 234, 0.3);
  margin-bottom: 30rpx;
}

.scan-icon {
  font-size: 100rpx;
  margin-bottom: 20rpx;
}

.scan-text {
  font-size: 36rpx;
  font-weight: bold;
  color: #ffffff;
  margin-bottom: 12rpx;
}

.scan-desc {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.9);
}

.stats-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 40rpx;
  text-align: center;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
}

.stats-title {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 16rpx;
}

.stats-number {
  font-size: 60rpx;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 8rpx;
}

.stats-desc {
  font-size: 22rpx;
  color: #999;
}

.empty-state {
  text-align: center;
  padding: 120rpx 40rpx;
}

.empty-icon {
  display: block;
  font-size: 100rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  display: block;
  font-size: 32rpx;
  color: #666;
  margin-bottom: 12rpx;
}

.empty-desc {
  display: block;
  font-size: 26rpx;
  color: #999;
}

/* 核销弹窗 */
.verify-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.verify-content {
  width: 100%;
  max-width: 620rpx;
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
}

.verify-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.verify-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.verify-close {
  font-size: 40rpx;
  color: #999;
  padding: 0 10rpx;
}

.verify-body {
  padding: 30rpx;
}

.appointment-detail {
  background: #f8f8f8;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.detail-row {
  display: flex;
  margin-bottom: 16rpx;
  font-size: 26rpx;
  line-height: 1.6;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.detail-label {
  color: #666;
  min-width: 140rpx;
  flex-shrink: 0;
}

.detail-value {
  flex: 1;
  color: #333;
  font-weight: 500;
}

.detail-value.highlight {
  color: #667eea;
  font-weight: bold;
}

.detail-value.status-booked {
  color: #4caf50;
}

.detail-value.status-verified {
  color: #2196f3;
}

.detail-value.status-cancelled {
  color: #999;
}

.verify-actions {
  display: flex;
  gap: 20rpx;
}

.btn-cancel,
.btn-confirm {
  flex: 1;
  height: 80rpx;
  border-radius: 16rpx;
  font-size: 28rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-confirm {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  font-weight: bold;
}

.btn-confirm[disabled] {
  opacity: 0.5;
}

.warning-tip {
  margin-top: 20rpx;
  padding: 16rpx;
  background: #fff3e0;
  border-radius: 12rpx;
  font-size: 24rpx;
  color: #ff9800;
  text-align: center;
}
</style>

