<template>
  <view class="page-container">
    <wd-toast />
    
    <!-- 顶部导航 -->
    <wd-navbar 
      title="我的预约" 
      fixed 
      placeholder
      safe-area-inset-top
      custom-style="background: #0078D4;"
      :custom-class="'navbar-custom'"
    >
      <template #right>
        <view class="navbar-action" @click="handleRefresh">
          <wd-icon name="refresh" color="#fff" size="40rpx" />
        </view>
      </template>
    </wd-navbar>
    
    <!-- 内容区域 -->
    <view class="page-content">
      <!-- 加载状态 -->
      <view v-if="loading" class="loading-wrapper">
        <wd-loading size="60rpx" color="#0078D4" />
        <text class="loading-text">加载中...</text>
      </view>
      
      <!-- 预约列表 -->
      <view v-else-if="appointments.length > 0" class="appointment-list">
        <view 
          v-for="item in appointments" 
          :key="item.id" 
          class="appointment-card"
          @click="handleViewDetail(item)"
        >
          <view class="card-header">
            <text class="appointment-id">#{{ item.id }}</text>
            <wd-tag type="success" custom-class="status-tag">已预约</wd-tag>
          </view>
          
          <view class="card-body">
            <wd-cell-group border>
              <wd-cell 
                title="客户姓名" 
                :value="item.customer_name"
                icon="user"
              />
              <wd-cell 
                title="联系电话" 
                :value="item.customer_phone"
                icon="phone"
              />
              <wd-cell 
                title="服务项目" 
                :value="item.service?.name || '-'"
                icon="goods"
              />
              <wd-cell 
                title="预约时间" 
                :value="item.appointment_date + ' ' + item.appointment_time"
                icon="calendar"
                value-class="time-value"
              />
            </wd-cell-group>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view v-else class="empty-wrapper">
        <wd-status-tip 
          image="content" 
          tip="暂无预约"
        >
          <template #tip>
            <text class="empty-tip">当前没有已预约的客户</text>
          </template>
        </wd-status-tip>
      </view>
    </view>
    
    <!-- 底部导航栏 -->
    <CustomTabBar :active="1" />
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getAppointmentList } from '@/api/appointment'
import CustomTabBar from '@/components/CustomTabBar/index.vue'
import { useToast } from 'wot-design-uni'

const userStore = useUserStore()
const toast = useToast()

const loading = ref(false)
const appointments = ref([])

// 加载预约列表
const loadAppointments = async () => {
  try {
    loading.value = true
    
    // 确保已获取医师信息
    if (!userStore.doctorInfo) {
      await userStore.fetchDoctorInfo()
    }
    
    if (!userStore.doctorId) {
      toast.warning('未找到医师信息')
      return
    }
    
    // 获取已预约状态的预约列表
    const res = await getAppointmentList({
      doctor_id: userStore.doctorId,
      status: 'booked',
      page: 1,
      pageSize: 100
    })
    
    if (res.success && res.data) {
      appointments.value = res.data.list || []
    }
    
  } catch (err) {
    console.error('加载预约列表失败:', err)
    toast.error('加载失败')
  } finally {
    loading.value = false
  }
}

// 刷新
const handleRefresh = () => {
  loadAppointments()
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

// 页面加载
onMounted(() => {
  loadAppointments()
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

.navbar-action {
  padding: $gap-sm;
}

.page-content {
  padding: $page-padding;
}

// 加载状态
.loading-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx $page-padding;
  gap: $gap-md;
}

.loading-text {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

// 预约列表
.appointment-list {
  display: flex;
  flex-direction: column;
  gap: $card-margin;
}

.appointment-card {
  background: $bg-primary;
  border-radius: $card-radius;
  overflow: hidden;
  box-shadow: $shadow-md;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $gap-md $card-padding;
  border-bottom: 1rpx solid $border-light;
}

.appointment-id {
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

:deep(.status-tag) {
  border-radius: $radius-sm !important;
}

.card-body {
  :deep(.wd-cell-group) {
    margin: 0;
  }
  
  :deep(.wd-cell) {
    padding: $gap-md $card-padding;
  }
  
  :deep(.time-value) {
    color: $color-primary !important;
    font-weight: $font-weight-bold;
  }
}

// 空状态
.empty-wrapper {
  padding: 200rpx $page-padding;
}

.empty-tip {
  font-size: $font-size-sm;
  color: $text-tertiary;
}
</style>
