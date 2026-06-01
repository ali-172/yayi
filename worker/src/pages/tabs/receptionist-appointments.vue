<template>
  <view class="page-container">
    <wd-toast />
    <wd-message-box />
    
    <!-- 顶部导航 -->
    <wd-navbar 
      title="门店预约" 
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
    
    <!-- 筛选器 -->
    <view class="filter-section">
      <!-- 状态筛选 -->
      <scroll-view class="filter-scroll" scroll-x>
        <view class="filter-group">
          <view 
            class="filter-item" 
            :class="{active: statusFilter === 'all'}"
            @click="handleStatusFilter('all')"
          >
            全部
          </view>
          <view 
            class="filter-item" 
            :class="{active: statusFilter === 'booked'}"
            @click="handleStatusFilter('booked')"
          >
            已预约
          </view>
          <view 
            class="filter-item" 
            :class="{active: statusFilter === 'verified'}"
            @click="handleStatusFilter('verified')"
          >
            已核销
          </view>
          <view 
            class="filter-item" 
            :class="{active: statusFilter === 'cancelled'}"
            @click="handleStatusFilter('cancelled')"
          >
            已取消
          </view>
        </view>
      </scroll-view>
      
      <!-- 日期筛选 -->
      <scroll-view class="filter-scroll" scroll-x>
        <view class="filter-group">
          <view 
            class="filter-item" 
            :class="{active: dateFilter === 'all'}"
            @click="handleDateFilter('all')"
          >
            全部日期
          </view>
          <view 
            class="filter-item" 
            :class="{active: dateFilter === 'today'}"
            @click="handleDateFilter('today')"
          >
            今日
          </view>
          <view 
            class="filter-item" 
            :class="{active: dateFilter === 'tomorrow'}"
            @click="handleDateFilter('tomorrow')"
          >
            明日
          </view>
        </view>
      </scroll-view>
    </view>
    
    <!-- 内容区域 -->
    <view class="page-content">
      <!-- 加载状态 -->
      <view v-if="loading && appointmentList.length === 0" class="loading-wrapper">
        <wd-loading size="60rpx" color="#0078D4" />
        <text class="loading-text">加载中...</text>
      </view>
      
      <!-- 预约列表 -->
      <scroll-view 
        v-else-if="appointmentList.length > 0" 
        class="appointment-scroll"
        scroll-y
        @scrolltolower="handleLoadMore"
      >
        <view class="appointment-list">
          <view 
            v-for="appointment in appointmentList" 
            :key="appointment.id" 
            class="appointment-card"
          >
            <view class="card-header">
              <text class="appointment-id">#{{ appointment.id }}</text>
              <wd-tag :type="getStatusType(appointment.status)" custom-class="status-tag">
                {{ statusText(appointment.status) }}
              </wd-tag>
            </view>
            
            <view class="card-body">
              <wd-cell-group border>
                <wd-cell 
                  title="客户姓名" 
                  :value="appointment.customer_name"
                  icon="user"
                />
                <wd-cell 
                  title="联系电话" 
                  :value="appointment.customer_phone"
                  icon="phone"
                />
                <wd-cell 
                  title="服务项目" 
                  :value="appointment.service?.name || '-'"
                  icon="goods"
                />
                <wd-cell 
                  v-if="appointment.doctor"
                  title="医师" 
                  :value="appointment.doctor.name"
                  icon="user"
                />
                <wd-cell 
                  title="预约时间" 
                  :value="appointment.appointment_date + ' ' + appointment.appointment_time"
                  icon="calendar"
                  value-class="time-value"
                />
                <wd-cell 
                  v-if="appointment.remark"
                  title="备注" 
                  :value="appointment.remark"
                  icon="note"
                />
              </wd-cell-group>
            </view>
            
            <view class="card-footer" v-if="appointment.status === 'booked'">
              <wd-button 
                type="warning" 
                size="small" 
                plain
                custom-class="action-btn"
                @click="handleCancelAppointment(appointment)"
              >
                取消预约
              </wd-button>
            </view>
          </view>
        </view>
        
        <!-- 加载更多提示 -->
        <view v-if="appointmentList.length < total" class="load-more">
          <text class="load-more-text">共 {{ total }} 条记录</text>
        </view>
      </scroll-view>
      
      <!-- 空状态 -->
      <view v-else class="empty-wrapper">
        <wd-status-tip 
          image="content" 
          tip="暂无预约"
        >
          <template #tip>
            <text class="empty-tip">暂无预约记录</text>
          </template>
        </wd-status-tip>
      </view>
    </view>
    
    <!-- 取消预约确认弹窗 -->
    <wd-popup 
      v-model="cancelModalVisible" 
      position="center"
      :close-on-click-modal="true"
      custom-style="width: 90%; max-width: 640rpx; border-radius: 16rpx;"
      @close="closeCancelModal"
    >
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">确认取消预约</text>
          <wd-icon name="close" size="40rpx" color="#8F959E" @click="closeCancelModal" />
        </view>
        
        <view class="modal-body" v-if="cancelingAppointment">
          <view class="warning-tip">
            <wd-icon name="warn-bold" size="36rpx" color="#FAAD14" />
            <text>确定要取消以下预约吗？</text>
          </view>
          
          <wd-cell-group border>
            <wd-cell title="预约编号" :value="'#' + cancelingAppointment.id" />
            <wd-cell title="客户姓名" :value="cancelingAppointment.customer_name" />
            <wd-cell title="服务项目" :value="cancelingAppointment.service?.name || '-'" />
            <wd-cell title="预约时间" :value="cancelingAppointment.appointment_date + ' ' + cancelingAppointment.appointment_time" value-class="text-primary-color" />
          </wd-cell-group>
        </view>
        
        <view class="modal-footer">
          <wd-button plain custom-class="modal-btn" @click="closeCancelModal">返回</wd-button>
          <wd-button 
            type="warning" 
            custom-class="modal-btn"
            :loading="canceling"
            @click="confirmCancelAppointment"
          >
            确认取消
          </wd-button>
        </view>
      </view>
    </wd-popup>
    
    <!-- 底部导航栏 -->
    <CustomTabBar :active="1" />
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getAppointmentList, updateAppointment } from '@/api/appointment'
import CustomTabBar from '@/components/CustomTabBar/index.vue'
import { useToast } from 'wot-design-uni'

const userStore = useUserStore()
const toast = useToast()

// 预约列表相关状态
const appointmentList = ref([])
const loading = ref(false)
const statusFilter = ref('all')
const dateFilter = ref('all')
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)
const cancelModalVisible = ref(false)
const cancelingAppointment = ref(null)
const canceling = ref(false)

// 页面加载时获取门店信息和预约列表
onMounted(async () => {
  if (userStore.isReceptionist && !userStore.storeInfo) {
    await userStore.fetchStoreInfo()
  }
  
  if (userStore.storeInfo) {
    fetchAppointments()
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

// 状态类型映射
const getStatusType = (status) => {
  const map = {
    'booked': 'success',
    'verified': 'primary',
    'cancelled': 'info'
  }
  return map[status] || 'default'
}

// 获取预约列表
const fetchAppointments = async () => {
  if (!userStore.storeInfo?.id) {
    console.error('门店信息未加载')
    return
  }
  
  try {
    loading.value = true
    
    const params = {
      store_id: userStore.storeInfo.id,
      page: page.value,
      pageSize: pageSize.value
    }
    
    // 状态筛选
    if (statusFilter.value !== 'all') {
      params.status = statusFilter.value
    }
    
    // 日期筛选
    if (dateFilter.value !== 'all') {
      const today = new Date()
      if (dateFilter.value === 'today') {
        params.date = formatDate(today)
      } else if (dateFilter.value === 'tomorrow') {
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)
        params.date = formatDate(tomorrow)
      }
    }
    
    const res = await getAppointmentList(params)
    
    if (res.success && res.data) {
      appointmentList.value = res.data.list || []
      total.value = res.data.total || 0
    } else {
      toast.error(res.message || '获取预约列表失败')
    }
    
  } catch (err) {
    console.error('获取预约列表失败:', err)
    toast.error(err?.message || '获取预约列表失败')
  } finally {
    loading.value = false
  }
}

// 格式化日期为 YYYY-MM-DD
const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 显示取消预约弹窗
const handleCancelAppointment = (appointment) => {
  cancelingAppointment.value = appointment
  cancelModalVisible.value = true
}

// 确认取消预约
const confirmCancelAppointment = async () => {
  if (!cancelingAppointment.value) return
  
  try {
    canceling.value = true
    
    const res = await updateAppointment(cancelingAppointment.value.id, {
      status: 'cancelled'
    })
    
    if (res.success) {
      toast.success('取消预约成功')
      cancelModalVisible.value = false
      cancelingAppointment.value = null
      fetchAppointments()
    } else {
      toast.error(res.message || '取消预约失败')
    }
    
  } catch (err) {
    console.error('取消预约失败:', err)
    toast.error(err?.message || '取消预约失败')
  } finally {
    canceling.value = false
  }
}

// 关闭取消预约弹窗
const closeCancelModal = () => {
  cancelModalVisible.value = false
  cancelingAppointment.value = null
}

// 处理状态筛选
const handleStatusFilter = (status) => {
  statusFilter.value = status
  page.value = 1
  fetchAppointments()
}

// 处理日期筛选
const handleDateFilter = (filter) => {
  dateFilter.value = filter
  page.value = 1
  fetchAppointments()
}

// 刷新
const handleRefresh = () => {
  page.value = 1
  fetchAppointments()
}

// 加载更多
const handleLoadMore = () => {
  if (appointmentList.value.length >= total.value) return
  page.value++
  fetchAppointments()
}
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background: $bg-page;
  padding-bottom: calc(#{$tabbar-height} + #{$safe-area-bottom});
  display: flex;
  flex-direction: column;
}

:deep(.navbar-custom) {
  .wd-navbar__title {
    color: #fff !important;
  }
}

.navbar-action {
  padding: $gap-sm;
}

// 筛选器
.filter-section {
  background: $bg-primary;
  padding: $gap-md $page-padding;
  border-bottom: 1rpx solid $border-light;
}

.filter-scroll {
  white-space: nowrap;
  margin-bottom: $gap-sm;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.filter-group {
  display: inline-flex;
  gap: $gap-sm;
}

.filter-item {
  display: inline-block;
  padding: $gap-sm $gap-md;
  background: $bg-secondary;
  border-radius: $radius-md;
  font-size: $font-size-sm;
  color: $text-secondary;
  transition: all 0.3s;
  
  &.active {
    background: $color-primary;
    color: $text-white;
    font-weight: $font-weight-bold;
  }
}

.page-content {
  flex: 1;
  display: flex;
  flex-direction: column;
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
.appointment-scroll {
  flex: 1;
  height: 0;
}

.appointment-list {
  padding: $page-padding;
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

.card-footer {
  display: flex;
  justify-content: flex-end;
  padding: $gap-md $card-padding;
  border-top: 1rpx solid $border-light;
}

:deep(.action-btn) {
  border-radius: $radius-sm !important;
}

.load-more {
  padding: $gap-lg;
  text-align: center;
}

.load-more-text {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

// 空状态
.empty-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $page-padding;
}

.empty-tip {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

// 弹窗样式
.modal-content {
  background: $bg-primary;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $gap-md $card-padding;
  border-bottom: 1rpx solid $border-light;
}

.modal-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.modal-body {
  padding: $gap-md 0;
}

.modal-footer {
  display: flex;
  gap: $gap-md;
  padding: $gap-md $card-padding;
  border-top: 1rpx solid $border-light;
}

:deep(.modal-btn) {
  flex: 1;
  border-radius: $radius-sm !important;
}

:deep(.text-primary-color) {
  color: $color-primary !important;
  font-weight: $font-weight-bold;
}

.warning-tip {
  display: flex;
  align-items: center;
  gap: $gap-sm;
  padding: $gap-md;
  margin: 0 $card-padding $gap-md;
  background: $color-warning-bg;
  border-radius: $radius-md;
  font-size: $font-size-sm;
  color: $color-warning;
}
</style>
