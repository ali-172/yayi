<template>
  <view class="page-container">
    <wd-toast />
    <wd-message-box />
    
    <!-- 顶部导航 -->
    <wd-navbar 
      title="个人中心" 
      fixed 
      placeholder
      safe-area-inset-top
      custom-style="background: #0078D4;"
      :custom-class="'navbar-custom'"
    />
    
    <!-- 头部信息 -->
    <view class="header-section">
      <view class="user-avatar">
        <image 
          v-if="doctorAvatarUrl" 
          :src="doctorAvatarUrl" 
          class="avatar-image"
          mode="aspectFill"
        />
        <wd-icon v-else name="user" size="60rpx" color="#fff" />
      </view>
      <text class="user-name">{{ userStore.doctorName }}</text>
      <wd-tag type="primary" custom-class="role-tag">{{ userStore.roleName }}</wd-tag>
    </view>
    
    <!-- 内容区域 -->
    <view class="page-content">
      <!-- 医师信息 -->
      <view class="info-section">
        <view class="section-header">
          <wd-icon name="user" size="36rpx" color="#0078D4" />
          <text class="section-title">医师信息</text>
        </view>
        
        <view v-if="userStore.doctorInfo" class="info-card">
          <wd-cell-group border>
            <wd-cell 
              title="服务时间" 
              :value="userStore.doctorInfo.service_start_time + ' - ' + userStore.doctorInfo.service_end_time"
              icon="clock"
            />
          </wd-cell-group>
        </view>
        
        <view v-else class="warning-card">
          <wd-icon name="warn-bold" size="36rpx" color="#FAAD14" />
          <text class="warning-text">未找到医师信息，请联系管理员</text>
        </view>
      </view>
      
      <!-- 门店信息 -->
      <view class="info-section">
        <view class="section-header">
          <wd-icon name="location" size="36rpx" color="#0078D4" />
          <text class="section-title">所属门店</text>
        </view>
        
        <view v-if="userStore.storeInfo" class="info-card">
          <wd-cell-group border>
            <wd-cell 
              title="门店名称" 
              :value="userStore.storeInfo.name"
              icon="shop"
            />
            <wd-cell 
              title="门店地址" 
              :value="userStore.storeInfo.address"
              icon="location"
            />
            <wd-cell 
              title="联系电话" 
              :value="userStore.storeInfo.contact_phone"
              icon="phone"
              is-link
              @click="handleCallStore"
            />
          </wd-cell-group>
        </view>
        
        <view v-else class="warning-card">
          <wd-icon name="warn-bold" size="36rpx" color="#FAAD14" />
          <text class="warning-text">未关联门店</text>
        </view>
      </view>
      
      <!-- 功能菜单 -->
      <view class="menu-section">
        <wd-cell-group border>
          <wd-cell 
            title="退出登录" 
            icon="power-off"
            is-link
            @click="handleLogout"
          />
        </wd-cell-group>
      </view>
    </view>
    
    <!-- 底部导航栏 -->
    <CustomTabBar :active="3" />
  </view>
</template>

<script setup>
import { onMounted, computed } from 'vue'
import { useUserStore } from '@/store/user'
import CustomTabBar from '@/components/CustomTabBar/index.vue'
import { getImageUrl } from '@/utils/request'
import { useToast, useMessage } from 'wot-design-uni'

const userStore = useUserStore()
const toast = useToast()
const messageBox = useMessage()

// 获取完整的医师头像URL
const doctorAvatarUrl = computed(() => {
  return getImageUrl(userStore.doctorInfo?.image_url)
})

// 页面加载时获取医师和门店信息
onMounted(() => {
  if (userStore.isDoctor && !userStore.doctorInfo) {
    userStore.fetchDoctorInfo()
  }
})

// 拨打门店电话
const handleCallStore = () => {
  if (userStore.storeInfo?.contact_phone) {
    uni.makePhoneCall({
      phoneNumber: userStore.storeInfo.contact_phone
    })
  }
}

// 退出登录
const handleLogout = () => {
  messageBox.confirm({
    title: '确认退出',
    msg: '确定要退出登录吗？'
  }).then(() => {
    userStore.logout()
  }).catch(() => {
    // 取消
  })
}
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

// 头部信息
.header-section {
  background: linear-gradient(135deg, $color-primary 0%, $color-accent 100%);
  padding: $gap-xl $page-padding;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.user-avatar {
  width: 140rpx;
  height: 140rpx;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: $gap-md;
  overflow: hidden;
}

.avatar-image {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
}

.user-name {
  font-size: $font-size-xxl;
  font-weight: $font-weight-bold;
  color: $text-white;
  margin-bottom: $gap-sm;
}

:deep(.role-tag) {
  border-radius: $radius-full !important;
  background: rgba(255, 255, 255, 0.25) !important;
  border: none !important;
  color: $text-white !important;
}

.page-content {
  padding: $page-padding;
}

// 信息区块
.info-section {
  margin-bottom: $card-margin;
}

.section-header {
  display: flex;
  align-items: center;
  gap: $gap-sm;
  margin-bottom: $gap-md;
}

.section-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.info-card {
  background: $bg-primary;
  border-radius: $card-radius;
  overflow: hidden;
  box-shadow: $shadow-sm;
  
  :deep(.wd-cell-group) {
    margin: 0;
  }
  
  :deep(.wd-cell) {
    padding: $gap-md $card-padding;
  }
}

.warning-card {
  display: flex;
  align-items: center;
  gap: $gap-sm;
  padding: $gap-lg;
  background: $color-warning-bg;
  border-radius: $card-radius;
}

.warning-text {
  font-size: $font-size-sm;
  color: $color-warning;
}

// 菜单区块
.menu-section {
  background: $bg-primary;
  border-radius: $card-radius;
  overflow: hidden;
  box-shadow: $shadow-sm;
  
  :deep(.wd-cell-group) {
    margin: 0;
  }
  
  :deep(.wd-cell) {
    padding: $gap-md $card-padding;
  }
}
</style>
