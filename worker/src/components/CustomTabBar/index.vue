<template>
  <view class="tabbar-container">
    <view 
      v-for="(tab, index) in tabs" 
      :key="index" 
      class="tab-item"
      :class="{ active: active === index }"
      @click="handleTabClick(tab, index)"
    >
      <text class="tab-icon">{{ active === index ? tab.activeIcon : tab.icon }}</text>
      <text class="tab-text">{{ tab.text }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/store/user'
import { receptionistTabs, doctorTabs } from '@/config/tabbar'

const props = defineProps({
  active: {
    type: Number,
    default: 0
  }
})

const userStore = useUserStore()

// 根据角色获取对应的 Tab 配置
const tabs = computed(() => {
  if (userStore.isReceptionist) {
    return receptionistTabs
  } else if (userStore.isDoctor) {
    return doctorTabs
  }
  return []
})

// Tab 点击处理
const handleTabClick = (tab, index) => {
  if (index === props.active) {
    // 已经在当前页面，不做处理
    return
  }
  
  // 切换到目标页面
  uni.reLaunch({
    url: tab.path
  })
}
</script>

<style scoped>
.tabbar-container {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100rpx;
  background: #ffffff;
  border-top: 1rpx solid #e5e5e5;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 999;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10rpx 0;
  transition: all 0.3s ease;
}

.tab-icon {
  font-size: 44rpx;
  margin-bottom: 4rpx;
  transition: all 0.3s ease;
}

.tab-text {
  font-size: 22rpx;
  color: #666;
  transition: all 0.3s ease;
}

.tab-item.active .tab-text {
  color: #667eea;
  font-weight: bold;
}

.tab-item.active .tab-icon {
  transform: scale(1.1);
}
</style>

