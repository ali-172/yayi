<template>
  <view class="viewer-container">
    <!-- 顶部导航 -->
    <wd-navbar
      title="报告预览"
      left-arrow
      fixed
      safe-area-inset-top
      custom-class="custom-navbar"
      @click-left="goBack"
    />
    
    <!-- 长图滚动查看 -->
    <scroll-view 
      class="image-scroll" 
      scroll-y 
      :scroll-top="scrollTop"
      @scroll="onScroll"
    >
      <image 
        :src="imageUrl" 
        class="long-image" 
        mode="widthFix"
        @load="onImageLoad"
        @error="onImageError"
      />
    </scroll-view>

    <!-- 滚动进度指示 -->
    <view class="scroll-indicator" v-if="showIndicator">
      <view class="indicator-bar">
        <view class="indicator-progress" :style="{ height: scrollProgress + '%' }"></view>
      </view>
    </view>

    <!-- 加载失败 -->
    <view v-if="loadError" class="error-state">
      <wd-status-tip
        image="error"
        tip="图片加载失败"
      >
        <wd-button
          type="primary"
          size="small"
          custom-class="retry-btn"
          @click="retryLoad"
        >
          重试
        </wd-button>
      </wd-status-tip>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const imageUrl = ref('')
const scrollTop = ref(0)
const scrollProgress = ref(0)
const showIndicator = ref(false)
const loadError = ref(false)
const imageHeight = ref(0)
const containerHeight = ref(0)

// 页面加载
onLoad((options) => {
  if (options.url) {
    imageUrl.value = decodeURIComponent(options.url)
  }
  
  // 获取容器高度
  uni.getSystemInfo({
    success: (res) => {
      containerHeight.value = res.windowHeight
    }
  })
})

// 图片加载成功
const onImageLoad = (e) => {
  loadError.value = false
  // 获取图片实际高度
  const { height, width } = e.detail
  const screenWidth = uni.getSystemInfoSync().windowWidth
  imageHeight.value = (height / width) * screenWidth
  showIndicator.value = imageHeight.value > containerHeight.value
}

// 图片加载失败
const onImageError = () => {
  loadError.value = true
}

// 重试加载
const retryLoad = () => {
  loadError.value = false
  const url = imageUrl.value
  imageUrl.value = ''
  setTimeout(() => {
    imageUrl.value = url
  }, 100)
}

// 滚动事件
const onScroll = (e) => {
  const { scrollTop: top } = e.detail
  const maxScroll = imageHeight.value - containerHeight.value
  if (maxScroll > 0) {
    scrollProgress.value = Math.min(100, (top / maxScroll) * 100)
  }
}

// 返回
const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.viewer-container {
  width: 100vw;
  height: 100vh;
  background: #000;
  position: relative;
}

.custom-navbar {
  --wot-navbar-background: rgba(0, 0, 0, 0.6);
  --wot-navbar-title-color: #fff;
  --wot-navbar-arrow-color: #fff;
}

.image-scroll {
  width: 100%;
  height: 100vh;
  padding-top: 88rpx;
  box-sizing: border-box;
}

.long-image {
  width: 100%;
}

/* 滚动进度指示器 */
.scroll-indicator {
  position: fixed;
  right: 20rpx;
  top: 50%;
  transform: translateY(-50%);
  z-index: 50;
}

.indicator-bar {
  width: 8rpx;
  height: 200rpx;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4rpx;
  overflow: hidden;
}

.indicator-progress {
  width: 100%;
  background: var(--color-accent);
  border-radius: 4rpx;
  transition: height 0.1s;
}

/* 错误状态 */
.error-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.retry-btn {
  --wot-button-primary-bg-color: var(--color-accent);
  --wot-button-border-radius: 4rpx;
  margin-top: 30rpx;
}
</style>
