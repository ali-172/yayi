<template>
  <view class="page-container">
    <!-- 功能区域 -->
    <view class="content">
      <view class="section-title">核销功能</view>
      
      <view class="scan-card" @click="handleScan">
        <view class="scan-icon">📷</view>
        <view class="scan-text">扫码核销</view>
        <view class="scan-desc">扫描用户预约码进行核销</view>
      </view>
      
      <!-- 今日核销统计 -->
      <view class="stats-card">
        <view class="stats-title">今日核销</view>
        <view class="stats-number">-</view>
        <view class="stats-desc">统计功能开发中</view>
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
            <!-- 建档状态 -->
            <view class="detail-row">
              <text class="detail-label">建档状态：</text>
              <text class="detail-value" :class="customerProfile ? 'status-verified' : 'status-pending'">
                {{ customerProfile ? '已建档' : '未建档' }}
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
    
    <!-- 客户建档弹窗 -->
    <view v-if="profileModalVisible" class="profile-modal" @click.stop>
      <view class="profile-content" @click.stop>
        <view class="profile-header">
          <text class="profile-title">客户建档</text>
          <text class="profile-close" @click="closeProfileModal">✕</text>
        </view>
        
        <scroll-view class="profile-body" scroll-y>
          <view class="profile-tip">
            <text class="tip-icon">📋</text>
            <text class="tip-text">该客户尚未建档，请先完成建档后再进行核销</text>
          </view>
          
          <CustomerProfileForm 
            ref="profileFormRef"
            :phone-disabled="true"
            :initial-data="{ customer_phone: currentAppointment?.customer_phone, customer_name: currentAppointment?.customer_name }"
          />
        </scroll-view>
        
        <view class="profile-footer">
          <button class="btn-cancel" @click="closeProfileModal">取消</button>
          <button 
            class="btn-submit" 
            :disabled="submittingProfile"
            @click="handleSubmitProfile"
          >
            <text v-if="!submittingProfile">提交建档</text>
            <text v-else>提交中...</text>
          </button>
        </view>
      </view>
    </view>
    
    <!-- 底部导航栏 -->
    <CustomTabBar :active="0" />
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getAppointmentDetail, verifyAppointment } from '@/api/appointment'
import { checkCustomerProfile, getOrCreateUserByPhone, createCustomerProfile } from '@/api/customerProfile'
import CustomTabBar from '@/components/CustomTabBar/index.vue'
import CustomerProfileForm from '@/components/CustomerProfileForm/index.vue'

const userStore = useUserStore()

const verifyModalVisible = ref(false)
const currentAppointment = ref(null)
const verifying = ref(false)
const customerProfile = ref(null)

// 建档弹窗相关
const profileModalVisible = ref(false)
const profileFormRef = ref(null)
const submittingProfile = ref(false)

// 页面加载时获取门店信息
onMounted(() => {
  if (userStore.isReceptionist && !userStore.storeInfo) {
    userStore.fetchStoreInfo()
  }
})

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
          uni.showToast({ title: '无效的预约码', icon: 'none' })
          return
        }
        
        // 获取预约详情
        uni.showLoading({ title: '加载中...' })
        
        const appointmentRes = await getAppointmentDetail(qrcodeData.id)
        
        if (appointmentRes.success && appointmentRes.data) {
          currentAppointment.value = appointmentRes.data
          
          // 检查客户是否已建档
          const profileCheck = await checkCustomerProfile(appointmentRes.data.customer_phone)
          customerProfile.value = profileCheck.profile
          
          uni.hideLoading()
          verifyModalVisible.value = true
        } else {
          uni.hideLoading()
          uni.showToast({ title: '预约不存在', icon: 'none' })
        }
        
      } catch (err) {
        uni.hideLoading()
        console.error('解析二维码失败:', err)
        uni.showToast({ title: '无效的预约码格式', icon: 'none' })
      }
    },
    fail: (err) => {
      console.error('扫码失败:', err)
      if (err.errMsg !== 'scanCode:fail cancel') {
        uni.showToast({ title: '扫码失败', icon: 'none' })
      }
    }
  })
}

// 关闭核销弹窗
const closeVerifyModal = () => {
  verifyModalVisible.value = false
  currentAppointment.value = null
  customerProfile.value = null
}

// 确认核销
const handleConfirmVerify = async () => {
  if (!currentAppointment.value) return
  
  if (currentAppointment.value.status !== 'booked') {
    uni.showToast({ title: '该预约无法核销', icon: 'none' })
    return
  }
  
  // 检查是否已建档
  if (!customerProfile.value) {
    // 未建档，弹出建档表单
    verifyModalVisible.value = false
    profileModalVisible.value = true
    return
  }
  
  // 已建档，执行核销
  await doVerify()
}

// 执行核销
const doVerify = async () => {
  try {
    verifying.value = true
    
    const res = await verifyAppointment(currentAppointment.value.id)
    
    if (res.success) {
      uni.showToast({ title: '核销成功', icon: 'success' })
      setTimeout(() => {
        closeVerifyModal()
      }, 1500)
    } else {
      uni.showToast({ title: res.message || '核销失败', icon: 'none' })
    }
    
  } catch (err) {
    console.error('核销失败:', err)
    uni.showToast({ title: err?.message || '核销失败', icon: 'none' })
  } finally {
    verifying.value = false
  }
}

// 关闭建档弹窗
const closeProfileModal = () => {
  profileModalVisible.value = false
}

// 提交建档
const handleSubmitProfile = async () => {
  if (!profileFormRef.value) return
  
  // 验证表单
  const errors = profileFormRef.value.validate()
  if (errors.length > 0) {
    uni.showToast({ title: errors[0], icon: 'none' })
    return
  }
  
  try {
    submittingProfile.value = true
    uni.showLoading({ title: '提交中...' })
    
    const formData = profileFormRef.value.getFormData()
    
    // 先获取或创建用户
    const userRes = await getOrCreateUserByPhone(formData.customer_phone, userStore.storeInfo?.id)
    if (!userRes.success || !userRes.data) {
      throw new Error('获取用户信息失败')
    }
    
    // 创建客户档案
    const profileData = {
      user_id: userRes.data.id,
      customer_avatar: formData.customer_avatar || '',
      customer_phone: formData.customer_phone,
      customer_name: formData.customer_name,
      birth_date: formData.birth_date,
      gender: formData.gender,
      email: formData.email || '',
      home_address: formData.home_address || '',
      source_channel: formData.source_channel,
      medical_history: formData.medical_history || ''
    }
    
    const createRes = await createCustomerProfile(profileData)
    
    uni.hideLoading()
    
    if (createRes.success) {
      uni.showToast({ title: '建档成功', icon: 'success' })
      
      // 更新客户档案状态
      customerProfile.value = createRes.data
      
      // 关闭建档弹窗
      profileModalVisible.value = false
      
      // 自动执行核销
      setTimeout(async () => {
        verifyModalVisible.value = true
        await doVerify()
      }, 500)
    } else {
      uni.showToast({ title: createRes.message || '建档失败', icon: 'none' })
    }
    
  } catch (err) {
    uni.hideLoading()
    console.error('建档失败:', err)
    uni.showToast({ title: err?.message || '建档失败', icon: 'none' })
  } finally {
    submittingProfile.value = false
  }
}
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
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

.detail-value.status-pending {
  color: #ff9800;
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

/* 建档弹窗 */
.profile-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.profile-content {
  width: 100%;
  max-width: 680rpx;
  max-height: 90vh;
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.profile-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
  flex-shrink: 0;
}

.profile-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.profile-close {
  font-size: 40rpx;
  color: #999;
  padding: 0 10rpx;
}

.profile-body {
  flex: 1;
  overflow-y: auto;
}

.profile-tip {
  display: flex;
  align-items: center;
  padding: 20rpx;
  margin: 20rpx;
  background: #fff3e0;
  border-radius: 12rpx;
}

.tip-icon {
  font-size: 36rpx;
  margin-right: 16rpx;
}

.tip-text {
  font-size: 26rpx;
  color: #ff9800;
  flex: 1;
}

.profile-footer {
  display: flex;
  gap: 20rpx;
  padding: 20rpx 30rpx;
  border-top: 1rpx solid #f0f0f0;
  flex-shrink: 0;
}

.btn-submit {
  flex: 1;
  height: 80rpx;
  border-radius: 16rpx;
  font-size: 28rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  font-weight: bold;
}

.btn-submit[disabled] {
  opacity: 0.5;
}
</style>
