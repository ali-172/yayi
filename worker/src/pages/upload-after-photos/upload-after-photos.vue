<template>
  <view class="page-container">
    <!-- 顶部导航 -->
    <wd-navbar
      title="上传治疗后照片"
      left-arrow
      fixed
      placeholder
      safe-area-inset-top
      custom-class="custom-navbar"
      @click-left="handleBack"
    />

    <scroll-view class="content" scroll-y>
      <view class="panel">
        <view class="panel-header">
          <wd-icon name="camera" size="40rpx" color="var(--color-primary)" />
          <view class="panel-title">
            <text class="title-main">上传治疗后照片</text>
            <text class="title-sub">请按顺序上传5张照片</text>
          </view>
        </view>
        
        <view class="photo-grid">
          <view 
            v-for="(type, index) in photoTypes" 
            :key="'after-' + index"
            class="photo-item"
            @click="handleUploadPhoto(index)"
          >
            <image 
              v-if="afterPhotos[index]" 
              :src="getFullUrl(afterPhotos[index])" 
              class="photo-image"
              mode="aspectFill"
            />
            <view v-else class="photo-placeholder">
              <wd-icon name="add" size="48rpx" color="#ccc" />
              <text class="placeholder-text">{{ type }}</text>
            </view>
            <view v-if="afterPhotos[index]" class="photo-delete" @click.stop="handleDeletePhoto(index)">
              <wd-icon name="close" size="24rpx" color="#fff" />
            </view>
            <view v-if="afterPhotos[index]" class="photo-label">{{ type }}</view>
          </view>
        </view>

        <view class="tips-section">
          <wd-icon name="info-circle" size="28rpx" color="var(--color-warning)" />
          <text class="tips-text">请确保照片清晰，光线充足，以便准确分析治疗效果</text>
        </view>
      </view>
    </scroll-view>

    <!-- 底部按钮 -->
    <view class="bottom-actions">
      <wd-button
        type="primary"
        block
        :disabled="!canSubmit"
        :loading="submitting"
        custom-class="btn-submit"
        @click="handleSubmit"
      >
        {{ submitting ? '上传中...' : '确认上传' }}
      </wd-button>
    </view>

    <wd-toast />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useToast } from 'wot-design-uni'
import { uploadAfterPhotos, generateExaminationReport } from '@/api/examinationReport'
import { getImageUrl } from '@/utils/request'

const toast = useToast()

// 报告ID
const reportId = ref(null)

// 照片类型
const photoTypes = ['正向位', '上牙列', '下牙列', '补牙像', '龋齿像']

// 照片数据
const afterPhotos = ref(['', '', '', '', ''])

// 提交状态
const submitting = ref(false)

// 是否可以提交
const canSubmit = computed(() => {
  return afterPhotos.value.every(p => p)
})

// 获取完整URL
const getFullUrl = (path) => {
  return getImageUrl(path)
}

// 页面加载
onLoad((options) => {
  if (options.id) {
    reportId.value = options.id
  }
})

// 上传照片
const handleUploadPhoto = (index) => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const tempPath = res.tempFilePaths[0]
      
      toast.loading({ msg: '上传中...' })
      
      try {
        const uploadRes = await new Promise((resolve, reject) => {
          uni.uploadFile({
            url: 'https://6sr8wc135175.vicp.fun/api/upload',
            filePath: tempPath,
            name: 'file',
            header: {
              'Authorization': `Bearer ${uni.getStorageSync('worker_token')}`
            },
            success: (res) => {
              const data = JSON.parse(res.data)
              if (data.success) {
                resolve(data.data.url)
              } else {
                reject(new Error(data.message))
              }
            },
            fail: reject
          })
        })

        afterPhotos.value[index] = uploadRes

        toast.close()
        toast.success({ msg: '上传成功' })
      } catch (err) {
        toast.close()
        console.error('上传失败:', err)
        toast.error({ msg: '上传失败' })
      }
    }
  })
}

// 删除照片
const handleDeletePhoto = (index) => {
  afterPhotos.value[index] = ''
}

// 提交
const handleSubmit = async () => {
  if (!canSubmit.value) {
    toast.warning({ msg: '请上传全部5张照片' })
    return
  }

  try {
    submitting.value = true
    toast.loading({ msg: '上传中...' })

    // 构建照片数据
    const photos = afterPhotos.value.map((url, index) => ({
      type: photoTypes[index],
      url
    }))

    // 上传治疗后照片
    const uploadRes = await uploadAfterPhotos(reportId.value, photos)

    if (!uploadRes.success) {
      throw new Error(uploadRes.message || '上传失败')
    }

    // 重新生成报告
    toast.loading({ msg: '重新生成报告...' })
    
    await generateExaminationReport(reportId.value)

    toast.close()
    toast.success({ msg: '上传成功' })

    // 返回上一页
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (err) {
    toast.close()
    console.error('提交失败:', err)
    toast.error({ msg: err.message || '提交失败' })
  } finally {
    submitting.value = false
  }
}

// 返回
const handleBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background: var(--color-bg-page);
  display: flex;
  flex-direction: column;
}

.custom-navbar {
  --wot-navbar-background: var(--color-primary);
  --wot-navbar-title-color: #fff;
  --wot-navbar-arrow-color: #fff;
}

.content {
  flex: 1;
  padding: 30rpx;
}

.panel {
  background: #fff;
  border-radius: 4rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.panel-header {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
  margin-bottom: 30rpx;
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid var(--color-border);
}

.panel-title {
  flex: 1;
}

.title-main {
  font-size: 32rpx;
  font-weight: bold;
  color: var(--color-text-primary);
  display: block;
  margin-bottom: 8rpx;
}

.title-sub {
  font-size: 24rpx;
  color: var(--color-text-secondary);
}

.photo-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.photo-item {
  width: calc(33.33% - 14rpx);
  aspect-ratio: 1;
  border-radius: 4rpx;
  overflow: hidden;
  position: relative;
  background: var(--color-bg-section);
}

.photo-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 2rpx dashed var(--color-border);
  border-radius: 4rpx;
  gap: 10rpx;
}

.placeholder-text {
  font-size: 22rpx;
  color: var(--color-text-secondary);
}

.photo-delete {
  position: absolute;
  top: 10rpx;
  right: 10rpx;
  width: 40rpx;
  height: 40rpx;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.photo-label {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  font-size: 20rpx;
  text-align: center;
  padding: 6rpx 0;
}

.tips-section {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  margin-top: 30rpx;
  padding: 20rpx;
  background: rgba(255, 152, 0, 0.1);
  border-radius: 4rpx;
}

.tips-text {
  flex: 1;
  font-size: 24rpx;
  color: var(--color-warning);
  line-height: 1.5;
}

.bottom-actions {
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
  border-top: 1rpx solid var(--color-border);
}

.btn-submit {
  --wot-button-primary-bg-color: var(--color-accent);
  --wot-button-border-radius: 4rpx;
  height: 88rpx;
  font-size: 30rpx;
  font-weight: bold;
}
</style>
