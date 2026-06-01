<template>
  <view class="page-container">
    <wd-toast />
    
    <!-- 顶部导航 -->
    <wd-navbar 
      title="医师工作台" 
      fixed 
      placeholder
      safe-area-inset-top
      custom-style="background: #0078D4;"
      :custom-class="'navbar-custom'"
    >
      <template #left>
        <view class="navbar-doctor">
          <wd-icon name="user" color="#fff" size="32rpx" />
          <text class="doctor-name">{{ doctorName }}</text>
        </view>
      </template>
    </wd-navbar>
    
    <!-- 功能区域 -->
    <view class="page-content">
      <!-- 今日概览 -->
      <view class="overview-section">
        <text class="section-title">今日概览</text>
        <view class="stats-grid">
          <view class="stats-item">
            <text class="stats-value">{{ todayStats.appointments || '-' }}</text>
            <text class="stats-label">待接诊</text>
          </view>
          <view class="stats-item">
            <text class="stats-value">{{ todayStats.completed || '-' }}</text>
            <text class="stats-label">已完成</text>
          </view>
          <view class="stats-item">
            <text class="stats-value">{{ todayStats.customers || '-' }}</text>
            <text class="stats-label">总客户</text>
          </view>
        </view>
      </view>
      
      <!-- 快捷功能 -->
      <view class="quick-actions">
        <text class="section-title">快捷功能</text>
        <view class="action-grid">
          <view class="action-item" @click="goToAppointments">
            <view class="action-icon-wrapper primary">
              <wd-icon name="calendar" size="48rpx" color="#0078D4" />
            </view>
            <text class="action-label">我的预约</text>
          </view>
          <view class="action-item" @click="goToCustomers">
            <view class="action-icon-wrapper accent">
              <wd-icon name="user-group" size="48rpx" color="#00A99D" />
            </view>
            <text class="action-label">我的客户</text>
          </view>
          <view class="action-item" @click="goToProfile">
            <view class="action-icon-wrapper info">
              <wd-icon name="setting" size="48rpx" color="#1890FF" />
            </view>
            <text class="action-label">个人中心</text>
          </view>
        </view>
      </view>
      
      <!-- 最近预约 -->
      <view class="recent-section" v-if="recentAppointments.length > 0">
        <view class="section-header">
          <text class="section-title">最近预约</text>
          <view class="view-all" @click="goToAppointments">
            <text>查看全部</text>
            <wd-icon name="arrow-right" size="28rpx" color="#8F959E" />
          </view>
        </view>
        <view class="appointment-list">
          <view 
            v-for="item in recentAppointments" 
            :key="item.id" 
            class="appointment-item"
            @click="handleViewDetail(item)"
          >
            <view class="appointment-info">
              <text class="customer-name">{{ item.customer_name }}</text>
              <text class="service-name">{{ item.service?.name || '-' }}</text>
            </view>
            <view class="appointment-time">
              <text class="time-text">{{ item.appointment_time }}</text>
              <wd-tag type="success" custom-class="status-tag">已预约</wd-tag>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view class="empty-section" v-else>
        <wd-status-tip 
          image="content" 
          tip="暂无预约"
        >
          <template #tip>
            <text class="empty-tip">当前没有待接诊的预约</text>
          </template>
        </wd-status-tip>
      </view>
    </view>
    
    <!-- 底部导航栏 -->
    <CustomTabBar :active="0" />
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getAppointmentList } from '@/api/appointment'
import CustomTabBar from '@/components/CustomTabBar/index.vue'
import { useToast } from 'wot-design-uni'

const userStore = useUserStore()
const toast = useToast()

// 医师名称
const doctorName = computed(() => userStore.doctorInfo?.name || '医师')

// 今日统计
const todayStats = ref({
  appointments: '-',
  completed: '-',
  customers: '-'
})

// 最近预约
const recentAppointments = ref([])

// 加载数据
const loadData = async () => {
  try {
    // 确保已获取医师信息
    if (!userStore.doctorInfo) {
      await userStore.fetchDoctorInfo()
    }
    
    if (!userStore.doctorId) {
      return
    }
    
    // 获取已预约状态的预约列表
    const res = await getAppointmentList({
      doctor_id: userStore.doctorId,
      status: 'booked',
      page: 1,
      pageSize: 5
    })
    
    if (res.success && res.data) {
      recentAppointments.value = res.data.list || []
      todayStats.value.appointments = res.data.total || 0
    }
    
  } catch (err) {
    console.error('加载数据失败:', err)
  }
}

// 查看预约详情
const handleViewDetail = (appointment) => {
  uni.showModal({
    title: '预约详情',
    content: `客户：${appointment.customer_name}\n电话：${appointment.customer_phone}\n服务：${appointment.service?.name || '-'}\n时间：${appointment.appointment_date} ${appointment.appointment_time}`,
    showCancel: false,
    confirmText: '知道了'
  })
}

// 跳转到预约列表
const goToAppointments = () => {
  uni.switchTab({
    url: '/pages/tabs/doctor-appointments'
  })
}

// 跳转到客户列表
const goToCustomers = () => {
  uni.switchTab({
    url: '/pages/tabs/doctor-customers'
  })
}

// 跳转到个人中心
const goToProfile = () => {
  uni.switchTab({
    url: '/pages/tabs/doctor-profile'
  })
}

// 页面加载
onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
@import '@/styles/theme.scss';
@import '@/styles/variables.scss';

.page-container {
  min-height: 100vh;
  background: $bg-page;
  padding-bottom: calc(#{$tabbar-height} + #{$safe-area-bottom});
}

:deep(.navbar-custom) {
  .wd-navbar__title {
    color: #fff !important;
  }
}

.navbar-doctor {
  display: flex;
  align-items: center;
  gap: $gap-xs;
}

.doctor-name {
  font-size: $font-size-sm;
  color: #fff;
  max-width: 200rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.page-content {
  padding: $page-padding;
}

.section-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-primary;
  margin-bottom: $gap-md;
  display: block;
}

// 今日概览
.overview-section {
  background: $bg-primary;
  border-radius: $card-radius;
  padding: $card-padding;
  box-shadow: $shadow-md;
  margin-bottom: $card-margin;
}

.stats-grid {
  display: flex;
  justify-content: space-around;
}

.stats-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stats-value {
  font-size: $font-size-title;
  font-weight: $font-weight-bold;
  color: $color-primary;
  margin-bottom: $gap-xs;
}

.stats-label {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

// 快捷功能
.quick-actions {
  background: $bg-primary;
  border-radius: $card-radius;
  padding: $card-padding;
  box-shadow: $shadow-sm;
  margin-bottom: $card-margin;
}

.action-grid {
  display: flex;
  justify-content: space-around;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $gap-sm;
}

.action-icon-wrapper {
  width: 100rpx;
  height: 100rpx;
  border-radius: $radius-lg;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &.primary {
    background: $color-primary-bg;
  }
  
  &.accent {
    background: $color-accent-bg;
  }
  
  &.info {
    background: $color-info-bg;
  }
}

.action-label {
  font-size: $font-size-sm;
  color: $text-secondary;
}

// 最近预约
.recent-section {
  background: $bg-primary;
  border-radius: $card-radius;
  padding: $card-padding;
  box-shadow: $shadow-sm;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: $gap-md;
  
  .section-title {
    margin-bottom: 0;
  }
}

.view-all {
  display: flex;
  align-items: center;
  gap: $gap-xs;
  font-size: $font-size-sm;
  color: $text-tertiary;
}

.appointment-list {
  display: flex;
  flex-direction: column;
}

.appointment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $gap-md 0;
  border-bottom: 1rpx solid $border-light;
  
  &:last-child {
    border-bottom: none;
  }
}

.appointment-info {
  display: flex;
  flex-direction: column;
  gap: $gap-xs;
}

.customer-name {
  font-size: $font-size-md;
  font-weight: $font-weight-medium;
  color: $text-primary;
}

.service-name {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

.appointment-time {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: $gap-xs;
}

.time-text {
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
  color: $color-primary;
}

:deep(.status-tag) {
  border-radius: $radius-sm !important;
}

// 空状态
.empty-section {
  background: $bg-primary;
  border-radius: $card-radius;
  padding: $gap-xl $card-padding;
  box-shadow: $shadow-sm;
}

.empty-tip {
  font-size: $font-size-sm;
  color: $text-tertiary;
}
</style>
