<template>
  <view class="pdf-viewer-container">
    <!-- 顶部导航 -->
    <wd-navbar
      title="PDF预览"
      left-arrow
      fixed
      safe-area-inset-top
      custom-class="custom-navbar"
      @click-left="handleBack"
    >
      <template #right>
        <view class="print-btn" @click="handlePrintClick">
          <wd-icon name="share" size="36rpx" color="#fff" />
          <text class="print-text">打印</text>
        </view>
      </template>
    </wd-navbar>

    <!-- PDF查看器 -->
    <web-view
      v-if="viewerUrl && !showFallback"
      class="pdf-webview"
      :src="viewerUrl"
      @error="handleWebViewError"
      @message="handleMessage"
      @load="handleWebViewLoad"
    ></web-view>

    <!-- 备用PDF预览界面 -->
    <view v-if="showFallback || showError" class="fallback-container">
      <view class="fallback-card">
        <view class="fallback-header">
          <wd-icon name="file" size="80rpx" color="var(--color-primary)" />
          <text class="fallback-title">PDF文件</text>
        </view>

        <view class="pdf-info">
          <text class="info-label">文件地址：</text>
          <text class="info-value">{{ pdfUrl }}</text>
        </view>

        <view class="action-buttons">
          <wd-button
            type="primary"
            block
            custom-class="action-btn"
            @click="handlePrint(pdfUrl)"
          >
            <wd-icon name="share" size="32rpx" color="#fff" />
            <text style="margin-left: 12rpx;">打印PDF</text>
          </wd-button>
        </view>
      </view>

      <view class="tips-card">
        <wd-icon name="info-circle" size="32rpx" color="var(--color-warning)" />
        <view class="tips-content">
          <text class="tips-title">提示</text>
          <text class="tips-text">PDF预览器加载失败。您可以通过浏览器打开PDF文件进行预览和打印。</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

// PDF URL
const pdfUrl = ref('')

// 错误状态
const showError = ref(false)
const errorMessage = ref('加载失败，请重试')

// 备用界面状态
const showFallback = ref(false)

// 构建viewer URL
const viewerUrl = computed(() => {
  if (!pdfUrl.value) return ''

  try {
    const systemInfo = uni.getSystemInfoSync()
    let baseUrl = '/static/pdfjs/viewer.html'

    const encodedPdfUrl = encodeURIComponent(pdfUrl.value)
    const finalUrl = `${baseUrl}?pdfUrl=${encodedPdfUrl}`

    console.log('构建的viewer URL:', finalUrl, '平台:', systemInfo.platform)
    return finalUrl
  } catch (error) {
    console.error('构建viewer URL失败:', error)
    const encodedPdfUrl = encodeURIComponent(pdfUrl.value)
    return `/static/pdfjs/viewer.html?pdfUrl=${encodedPdfUrl}`
  }
})

// 页面加载
onLoad((options) => {
  console.log('PDF预览页面加载，参数:', options)

  if (options.pdfUrl) {
    pdfUrl.value = decodeURIComponent(options.pdfUrl)
    console.log('PDF URL:', pdfUrl.value)
  } else {
    showError.value = true
    errorMessage.value = '未提供PDF文件地址'
  }

  window.addEventListener('message', handleWindowMessage)
})

// 清理事件监听器
onBeforeUnmount(() => {
  window.removeEventListener('message', handleWindowMessage)
})

// 返回上一页
const handleBack = () => {
  uni.navigateBack({
    fail: () => {
      uni.reLaunch({
        url: '/pages/tabs/doctor-home'
      })
    }
  })
}

// 处理web-view加载错误
const handleWebViewError = (e) => {
  console.error('web-view加载失败:', e)
  showError.value = true
  errorMessage.value = 'PDF预览器加载失败，切换到备用界面'
  setTimeout(() => {
    showFallback.value = true
    showError.value = false
  }, 3000)
}

// 处理web-view加载成功
const handleWebViewLoad = () => {
  console.log('web-view加载成功')
  showError.value = false
  showFallback.value = false
}

// 处理打印按钮点击
const handlePrintClick = () => {
  handlePrint(pdfUrl.value)
}

// 处理打印请求
const handlePrint = (printPdfUrl) => {
  console.log('处理打印请求，PDF URL:', printPdfUrl)

  if (!printPdfUrl) {
    uni.showToast({
      title: '无法获取PDF地址',
      icon: 'none'
    })
    return
  }

  uni.showActionSheet({
    itemList: ['使用系统分享', '用浏览器打开'],
    success: (res) => {
      if (res.tapIndex === 0) {
        // #ifdef APP-PLUS
        uni.showLoading({ title: '正在准备分享...' })

        const downloadTask = plus.downloader.createDownload(printPdfUrl, {
          filename: 'temp_print.pdf'
        }, function(download, status) {
          uni.hideLoading()

          if (status === 200) {
            console.log('文件下载成功:', download.filename)

            plus.share.sendWithSystem({
              type: 'file',
              href: download.filename
            }, function() {
              console.log('分享成功')
              plus.io.resolveLocalFileSystemURL(download.filename, function(entry) {
                entry.remove(function() {
                  console.log('临时文件已清理')
                })
              })
            }, function(error) {
              console.error('分享失败:', error)
              plus.io.resolveLocalFileSystemURL(download.filename, function(entry) {
                entry.remove()
              })

              uni.showModal({
                title: '分享失败',
                content: '系统分享功能不可用，是否用浏览器打开PDF进行打印？',
                success: (modalRes) => {
                  if (modalRes.confirm) {
                    plus.runtime.openURL(printPdfUrl)
                  }
                }
              })
            })
          } else {
            console.error('文件下载失败:', status)
            uni.showToast({
              title: '文件下载失败',
              icon: 'none'
            })
          }
        })

        downloadTask.start()
        // #endif

        // #ifndef APP-PLUS
        uni.showToast({
          title: '该功能仅在APP中可用',
          icon: 'none'
        })
        // #endif
      } else if (res.tapIndex === 1) {
        // #ifdef APP-PLUS
        plus.runtime.openURL(printPdfUrl)
        // #endif

        // #ifdef H5
        window.open(printPdfUrl, '_blank')
        // #endif
      }
    },
    fail: (err) => {
      console.error('显示打印选项失败:', err)
      uni.showModal({
        title: '打印选项',
        content: '是否用浏览器打开PDF进行打印？',
        success: (modalRes) => {
          if (modalRes.confirm) {
            // #ifdef APP-PLUS
            plus.runtime.openURL(printPdfUrl)
            // #endif

            // #ifdef H5
            window.open(printPdfUrl, '_blank')
            // #endif
          }
        }
      })
    }
  })
}

// 处理window的message事件
const handleWindowMessage = (event) => {
  console.log('收到window message事件:', event)

  try {
    const messageData = event.data

    if (messageData && messageData.data) {
      const innerData = messageData.data
      console.log('处理window message中的数据:', innerData)

      if (innerData.type === 'print') {
        handlePrint(innerData.pdfUrl)
      } else if (innerData.type === 'openBrowser') {
        openInBrowser()
      }
    } else if (messageData && messageData.type) {
      if (messageData.type === 'print') {
        handlePrint(messageData.pdfUrl)
      } else if (messageData.type === 'openBrowser') {
        openInBrowser()
      }
    }
  } catch (error) {
    console.error('处理window message事件时出错:', error)
  }
}

// 接收web-view消息
const handleMessage = (e) => {
  console.log('收到web-view消息:', e.detail)

  try {
    const messageData = e.detail.data

    if (Array.isArray(messageData) && messageData.length > 0) {
      const data = messageData[0]

      if (data && data.type === 'print') {
        handlePrint(data.pdfUrl)
      } else if (data && data.type === 'openBrowser') {
        openInBrowser()
      }
    } else if (messageData) {
      if (messageData.type === 'print') {
        handlePrint(messageData.pdfUrl)
      } else if (messageData.type === 'openBrowser') {
        openInBrowser()
      }
    }
  } catch (error) {
    console.error('处理web-view消息时出错:', error)
    uni.showToast({
      title: '消息处理失败',
      icon: 'none'
    })
  }
}

// 用浏览器打开
const openInBrowser = () => {
  if (!pdfUrl.value) {
    uni.showToast({
      title: 'PDF地址无效',
      icon: 'none'
    })
    return
  }

  uni.showModal({
    title: '提示',
    content: '将在浏览器中打开PDF文件',
    success: (res) => {
      if (res.confirm) {
        // #ifdef APP-PLUS
        plus.runtime.openURL(pdfUrl.value)
        // #endif
        
        // #ifdef H5
        window.open(pdfUrl.value, '_blank')
        // #endif
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.pdf-viewer-container {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-bg-page);
}

.custom-navbar {
  --wot-navbar-background: var(--color-primary);
  --wot-navbar-title-color: #fff;
  --wot-navbar-arrow-color: #fff;
}

.print-btn {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 12rpx 20rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 4rpx;
}

.print-text {
  color: #fff;
  font-size: 26rpx;
}

.pdf-webview {
  flex: 1;
  width: 100%;
  margin-top: 88rpx;
}

/* 备用界面样式 */
.fallback-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 30rpx;
  padding-top: 118rpx;
  gap: 30rpx;
}

.fallback-card {
  background: #fff;
  border-radius: 4rpx;
  padding: 40rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.fallback-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 40rpx;
}

.fallback-title {
  font-size: 36rpx;
  font-weight: bold;
  color: var(--color-text-primary);
}

.pdf-info {
  background: var(--color-bg-section);
  border-radius: 4rpx;
  padding: 24rpx;
  margin-bottom: 30rpx;
}

.info-label {
  font-size: 26rpx;
  color: var(--color-text-secondary);
  display: block;
  margin-bottom: 12rpx;
}

.info-value {
  font-size: 24rpx;
  color: var(--color-text-primary);
  word-break: break-all;
  line-height: 1.5;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.action-btn {
  --wot-button-primary-bg-color: var(--color-primary);
  --wot-button-border-radius: 4rpx;
  height: 88rpx;
}

.tips-card {
  display: flex;
  gap: 20rpx;
  background: rgba(255, 152, 0, 0.1);
  border-radius: 4rpx;
  padding: 24rpx;
}

.tips-content {
  flex: 1;
}

.tips-title {
  font-size: 28rpx;
  font-weight: bold;
  color: var(--color-warning);
  display: block;
  margin-bottom: 8rpx;
}

.tips-text {
  font-size: 24rpx;
  color: var(--color-warning);
  line-height: 1.5;
}
</style>
