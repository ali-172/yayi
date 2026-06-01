<template>
  <view class="page-container">
    <wd-toast />
    
    <!-- 顶部导航 -->
    <wd-navbar 
      title="我的客户" 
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
      
      <!-- 客户列表 -->
      <view v-else-if="customers.length > 0" class="customer-list">
        <view 
          v-for="item in customers" 
          :key="item.id" 
          class="customer-card"
          @click="handleViewDetail(item)"
        >
          <view class="card-header">
            <view class="customer-avatar">
              <image 
                v-if="getCustomerAvatar(item)" 
                :src="getCustomerAvatar(item)" 
                class="avatar-image"
                mode="aspectFill"
              />
              <text v-else class="avatar-text">{{ item.customer_name.charAt(0) }}</text>
            </view>
            <view class="customer-info">
              <text class="customer-name">{{ item.customer_name }}</text>
              <text class="customer-phone">{{ item.customer_phone }}</text>
            </view>
            <wd-tag type="primary" custom-class="status-tag">已核销</wd-tag>
          </view>
          
          <view class="card-body">
            <wd-cell-group border>
              <wd-cell 
                title="服务项目" 
                :value="item.service?.name || '-'"
                icon="goods"
              />
              <wd-cell 
                title="核销时间" 
                :value="item.appointment_date + ' ' + item.appointment_time"
                icon="calendar"
              />
              <wd-cell 
                title="服务次数" 
                :value="(item.total_verified || 1) + ' 次'"
                icon="list"
              />
              <wd-cell 
                v-if="item.store"
                title="服务门店" 
                :value="item.store.name"
                icon="location"
              />
            </wd-cell-group>
          </view>
          
          <view class="card-footer">
            <wd-button 
              type="primary" 
              size="small" 
              plain
              custom-class="action-btn"
              @click.stop="handleViewDetail(item)"
            >
              查看详情
            </wd-button>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view v-else class="empty-wrapper">
        <wd-status-tip 
          image="content" 
          tip="暂无客户"
        >
          <template #tip>
            <text class="empty-tip">当前没有已核销的客户记录</text>
          </template>
        </wd-status-tip>
      </view>
    </view>
    
    <!-- 底部导航栏 -->
    <CustomTabBar :active="2" />
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getVerifiedCustomers } from '@/api/appointment'
import CustomTabBar from '@/components/CustomTabBar/index.vue'
import { getImageUrl } from '@/utils/request'
import { useToast } from 'wot-design-uni'

const userStore = useUserStore()
const toast = useToast()

// 获取客户头像URL
const getCustomerAvatar = (customer) => {
  // 优先使用客户档案头像
  if (customer.user?.customer_profile?.customer_avatar) {
    return getImageUrl(customer.user.customer_profile.customer_avatar)
  }
  // 其次使用用户头像
  if (customer.user?.avatar) {
    return getImageUrl(customer.user.avatar)
  }
  return ''
}

const loading = ref(false)
const customers = ref([])

// 加载客户列表
const loadCustomers = async () => {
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
    
    // 获取已核销客户列表（按手机号去重）
    const res = await getVerifiedCustomers({
      doctor_id: userStore.doctorId,
      page: 1,
      pageSize: 100
    })
    
    if (res.success && res.data) {
      customers.value = res.data.list || []
    } else {
      customers.value = []
    }
    
  } catch (err) {
    console.error('加载客户列表失败:', err)
    toast.error('加载失败')
  } finally {
    loading.value = false
  }
}

// 刷新
const handleRefresh = () => {
  loadCustomers()
}

// 查看客户详情
const handleViewDetail = (customer) => {
  // 获取客户头像
  const avatar = getCustomerAvatar(customer)
  
  // 跳转到客户详情页
  uni.navigateTo({
    url: `/pages/customer-detail/customer-detail?customer_name=${encodeURIComponent(customer.customer_name)}&customer_phone=${encodeURIComponent(customer.customer_phone)}&customer_avatar=${encodeURIComponent(avatar || '')}`
  })
}

// 页面加载
onMounted(() => {
  loadCustomers()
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

// 客户列表
.customer-list {
  display: flex;
  flex-direction: column;
  gap: $card-margin;
}

.customer-card {
  background: $bg-primary;
  border-radius: $card-radius;
  overflow: hidden;
  box-shadow: $shadow-md;
}

.card-header {
  display: flex;
  align-items: center;
  padding: $card-padding;
  border-bottom: 1rpx solid $border-light;
}

.customer-avatar {
  width: $avatar-md;
  height: $avatar-md;
  background: linear-gradient(135deg, $color-primary 0%, $color-accent 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: $gap-md;
  flex-shrink: 0;
  overflow: hidden;
}

.avatar-image {
  width: $avatar-md;
  height: $avatar-md;
  border-radius: 50%;
}

.avatar-text {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-white;
}

.customer-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: $gap-xs;
}

.customer-name {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.customer-phone {
  font-size: $font-size-sm;
  color: $text-tertiary;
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

// 空状态
.empty-wrapper {
  padding: 200rpx $page-padding;
}

.empty-tip {
  font-size: $font-size-sm;
  color: $text-tertiary;
}
</style>
