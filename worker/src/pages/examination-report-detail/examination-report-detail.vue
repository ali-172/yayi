<template>
  <view class="page-container">
    <wd-toast />
    <wd-message-box />
    
    <!-- 顶部导航 -->
    <wd-navbar 
      title="检查报告详情" 
      fixed 
      placeholder
      safe-area-inset-top
      left-arrow
      custom-style="background: #0078D4;"
      :custom-class="'navbar-custom'"
      @click-left="handleBack"
    >
      <template #right>
        <view class="navbar-action" @click="handleShare">
          <wd-icon name="share" color="#fff" size="40rpx" />
        </view>
      </template>
    </wd-navbar>

    <scroll-view class="page-content" scroll-y v-if="report">
      <!-- 报告状态 -->
      <view class="status-card" :class="report.status">
        <wd-icon :name="report.status === 'completed' ? 'check' : 'clock'" size="36rpx" :color="report.status === 'completed' ? '#00A99D' : '#FAAD14'" />
        <text class="status-text">
          {{ report.status === 'completed' ? '报告已生成' : '报告生成中' }}
        </text>
      </view>

      <!-- 基本信息 -->
      <view class="info-card">
        <view class="card-header">
          <wd-icon name="user" size="36rpx" color="#0078D4" />
          <text class="card-title">基本信息</text>
        </view>
        <wd-cell-group border>
          <wd-cell title="客户姓名" :value="report.customer_name" />
          <wd-cell title="性别" :value="report.customer_gender" />
          <wd-cell title="年龄" :value="report.customer_age + '岁'" />
          <wd-cell title="检查日期" :value="formatDate(report.examination_date)" />
          <wd-cell title="就诊机构" :value="report.store_name || '-'" />
          <wd-cell title="主诉" :value="report.chief_complaint || '-'" />
        </wd-cell-group>
      </view>

      <!-- 评分 -->
      <view class="info-card">
        <view class="card-header">
          <wd-icon name="star" size="36rpx" color="#0078D4" />
          <text class="card-title">检查评分</text>
        </view>
        <view class="rating-display">
          <view 
            v-for="option in ratingOptions" 
            :key="option.value"
            class="rating-item"
            :class="{ active: report.rating === option.value }"
            :style="{ backgroundColor: report.rating === option.value ? option.color : '' }"
          >
            <text>{{ option.label }}</text>
          </view>
        </view>
      </view>

      <!-- 牙齿统计 -->
      <view class="info-card">
        <view class="card-header">
          <wd-icon name="check" size="36rpx" color="#00A99D" />
          <text class="card-title">牙齿检查结果</text>
        </view>
        <view class="teeth-stats">
          <view class="stat-item">
            <text class="stat-value">{{ teethStats.currentTeeth }}</text>
            <text class="stat-label">现有牙齿</text>
          </view>
          <view class="stat-item">
            <text class="stat-value">{{ teethStats.missingCount }}</text>
            <text class="stat-label">缺失</text>
          </view>
          <view class="stat-item">
            <text class="stat-value">{{ teethStats.wisdomCount }}</text>
            <text class="stat-label">智齿</text>
          </view>
          <view class="stat-item">
            <text class="stat-value">{{ teethStats.damagedCount }}</text>
            <text class="stat-label">缺损</text>
          </view>
          <view class="stat-item">
            <text class="stat-value">{{ teethStats.prostheticsCount }}</text>
            <text class="stat-label">义齿</text>
          </view>
        </view>
        <view class="check-cycle" v-if="report.check_cycle">
          <text class="cycle-label">建议检查周期：</text>
          <wd-tag type="primary" custom-class="cycle-tag">{{ report.check_cycle }}</wd-tag>
        </view>
      </view>

      <!-- 医师建议 -->
      <view class="info-card" v-if="report.doctor_advice">
        <view class="card-header">
          <wd-icon name="note" size="36rpx" color="#0078D4" />
          <text class="card-title">医师建议</text>
        </view>
        <view class="advice-content">
          <text>{{ report.doctor_advice }}</text>
        </view>
      </view>

      <!-- 报告长图 -->
      <view class="info-card" v-if="report.report_images && report.report_images.length > 0">
        <view class="card-header">
          <wd-icon name="picture" size="36rpx" color="#0078D4" />
          <text class="card-title">报告图片</text>
        </view>
        <view class="report-long-image" @click="viewFullReport">
          <image 
            :src="getFullUrl(report.report_images[0])" 
            class="long-image-preview" 
            mode="widthFix" 
          />
          <view class="view-hint">
            <wd-icon name="eye" size="28rpx" color="#fff" />
            <text>点击查看完整报告</text>
          </view>
        </view>
      </view>

      <!-- 治疗后照片上传入口 -->
      <view class="info-card" v-if="!hasAfterPhotos">
        <view class="card-header">
          <wd-icon name="camera" size="36rpx" color="#0078D4" />
          <text class="card-title">治疗后照片</text>
        </view>
        <view class="upload-entry" @click="handleUploadAfterPhotos">
          <wd-icon name="add" size="60rpx" color="#C9CDD4" />
          <text class="upload-text">上传治疗后照片</text>
          <text class="upload-hint">点击上传5张治疗后照片，可重新生成报告</text>
        </view>
      </view>

      <!-- 操作按钮 -->
      <view class="action-buttons">
        <wd-button 
          custom-class="action-btn regenerate-btn"
          :loading="regenerating"
          :disabled="regenerating"
          @click="handleRegenerate"
        >
          重新生成报告
        </wd-button>
        <wd-button 
          plain
          custom-class="action-btn"
          @click="handleEdit"
        >
          编辑报告
        </wd-button>
      </view>
    </scroll-view>

    <!-- 加载状态 -->
    <view v-else class="loading-wrapper">
      <wd-loading size="60rpx" color="#0078D4" />
      <text class="loading-text">加载中...</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getExaminationReportDetail, generateExaminationReport } from '@/api/examinationReport'
import { getImageUrl } from '@/utils/request'
import { useToast, useMessage } from 'wot-design-uni'

const toast = useToast()
const messageBox = useMessage()

// 报告数据
const report = ref(null)
const reportId = ref(null)
const regenerating = ref(false)

// 评分选项
const ratingOptions = [
  { value: '注意', label: '注意', color: '#FF6B6B' },
  { value: '及格', label: '及格', color: '#FFD93D' },
  { value: '良好', label: '良好', color: '#6BCB77' },
  { value: '健康', label: '健康', color: '#4D96FF' }
]

// 计算牙齿统计
const teethStats = computed(() => {
  const marks = report.value?.teeth_marks || {}
  const stats = {
    totalTeeth: 32,
    currentTeeth: 32,
    missingCount: 0,
    wisdomCount: 0,
    damagedCount: 0,
    prostheticsCount: 0
  }

  Object.values(marks).forEach(mark => {
    if (mark.status === 'missing') {
      stats.missingCount++
    } else if (mark.status === 'abnormal') {
      switch (mark.reason) {
        case '智齿':
          stats.wisdomCount++
          break
        case '缺损':
          stats.damagedCount++
          break
        case '义齿':
          stats.prostheticsCount++
          break
      }
    }
  })

  stats.currentTeeth = stats.totalTeeth - stats.missingCount

  return stats
})

// 是否有治疗后照片
const hasAfterPhotos = computed(() => {
  return report.value?.after_photos && report.value.after_photos.length > 0
})

// 获取完整URL
const getFullUrl = (path) => {
  return getImageUrl(path)
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// 页面加载
onLoad(async (options) => {
  if (options.id) {
    reportId.value = options.id
    await loadReport()
  }
})

// 加载报告
const loadReport = async () => {
  try {
    const res = await getExaminationReportDetail(reportId.value)
    if (res.success) {
      report.value = res.data
    } else {
      toast.error(res.message || '加载失败')
    }
  } catch (err) {
    console.error('加载报告失败:', err)
    toast.error('加载失败')
  }
}

// 查看完整报告（长图滚动查看）
const viewFullReport = () => {
  if (!report.value?.report_images?.length) return
  uni.navigateTo({
    url: `/pages/report-long-image-viewer/report-long-image-viewer?url=${encodeURIComponent(getFullUrl(report.value.report_images[0]))}`
  })
}

// 分享
const handleShare = () => {
  if (!report.value?.report_images?.length) {
    toast.warning('报告尚未生成')
    return
  }

  // #ifdef H5
  const shareUrl = window.location.href
  uni.setClipboardData({
    data: shareUrl,
    success: () => {
      toast.success('链接已复制')
    }
  })
  // #endif

  // #ifndef H5
  uni.showActionSheet({
    itemList: ['保存报告图片'],
    success: (res) => {
      if (res.tapIndex === 0) {
        saveImage(getFullUrl(report.value.report_images[0]))
      }
    }
  })
  // #endif
}

// 保存图片
const saveImage = (url) => {
  uni.downloadFile({
    url,
    success: (res) => {
      if (res.statusCode === 200) {
        uni.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            toast.success('保存成功')
          },
          fail: () => {
            toast.error('保存失败')
          }
        })
      }
    }
  })
}

// 重新生成报告
const handleRegenerate = async () => {
  try {
    regenerating.value = true
    toast.loading('生成中...')

    const res = await generateExaminationReport(reportId.value)

    toast.close()

    if (res.success) {
      toast.success('生成成功')
      await loadReport()
    } else {
      toast.error(res.message || '生成失败')
    }
  } catch (err) {
    toast.close()
    console.error('生成失败:', err)
    toast.error('生成失败')
  } finally {
    regenerating.value = false
  }
}

// 编辑报告
const handleEdit = () => {
  uni.navigateTo({
    url: `/pages/create-examination-report/create-examination-report?mode=edit&id=${reportId.value}`
  })
}

// 上传治疗后照片
const handleUploadAfterPhotos = () => {
  uni.navigateTo({
    url: `/pages/upload-after-photos/upload-after-photos?id=${reportId.value}`
  })
}

// 返回
const handleBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
@import '@/styles/theme.scss';
@import '@/styles/variables.scss';

.page-container {
  min-height: 100vh;
  background: $bg-page;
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
  height: calc(100vh - #{$navbar-height});
  padding: $page-padding;
}

// 状态卡片
.status-card {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $gap-sm;
  padding: $gap-md;
  border-radius: $card-radius;
  margin-bottom: $card-margin;
  
  &.completed {
    background: linear-gradient(135deg, rgba(0, 169, 157, 0.1) 0%, rgba(0, 169, 157, 0.05) 100%);
  }
  
  &.draft {
    background: linear-gradient(135deg, rgba(250, 173, 20, 0.1) 0%, rgba(250, 173, 20, 0.05) 100%);
  }
}

.status-text {
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

// 信息卡片
.info-card {
  background: $bg-primary;
  border-radius: $card-radius;
  padding: $card-padding;
  margin-bottom: $card-margin;
  box-shadow: $shadow-sm;
}

.card-header {
  display: flex;
  align-items: center;
  gap: $gap-sm;
  margin-bottom: $gap-md;
  padding-bottom: $gap-md;
  border-bottom: 1rpx solid $border-light;
}

.card-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

// 评分显示
.rating-display {
  display: flex;
  gap: $gap-md;
}

.rating-item {
  flex: 1;
  padding: $gap-md;
  background: $bg-secondary;
  border-radius: $radius-sm;
  text-align: center;
  font-size: $font-size-sm;
  color: $text-secondary;
}

.rating-item.active {
  color: $text-white;
  font-weight: $font-weight-bold;
}

// 牙齿统计
.teeth-stats {
  display: flex;
  justify-content: space-between;
  margin-bottom: $gap-md;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: $font-size-xxl;
  font-weight: $font-weight-bold;
  color: $color-accent;
  display: block;
}

.stat-label {
  font-size: $font-size-xs;
  color: $text-tertiary;
}

.check-cycle {
  display: flex;
  align-items: center;
  gap: $gap-sm;
  padding: $gap-md;
  background: $bg-secondary;
  border-radius: $radius-md;
}

.cycle-label {
  font-size: $font-size-sm;
  color: $text-secondary;
}

:deep(.cycle-tag) {
  border-radius: $radius-sm !important;
}

// 建议内容
.advice-content {
  padding: $gap-md;
  background: $bg-secondary;
  border-radius: $radius-md;
  line-height: $line-height-loose;
  font-size: $font-size-md;
  color: $text-primary;
}

// 报告长图
.report-long-image {
  position: relative;
  border-radius: $radius-md;
  overflow: hidden;
  background: $bg-secondary;
}

.long-image-preview {
  width: 100%;
  max-height: 600rpx;
}

.view-hint {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: $gap-md;
  background: linear-gradient(transparent, rgba(0,0,0,0.6));
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $gap-xs;
  color: $text-white;
  font-size: $font-size-sm;
}

// 上传入口
.upload-entry {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $gap-xl;
  border: 2rpx dashed $border-medium;
  border-radius: $radius-md;
  background: $bg-secondary;
  gap: $gap-sm;
}

.upload-text {
  font-size: $font-size-md;
  color: $text-primary;
}

.upload-hint {
  font-size: $font-size-xs;
  color: $text-tertiary;
}

// 操作按钮
.action-buttons {
  display: flex;
  gap: $gap-md;
  margin-top: $gap-md;
  padding-bottom: $gap-xl;
}

:deep(.action-btn) {
  flex: 1;
  height: 88rpx;
  border-radius: $radius-sm !important;
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
}

:deep(.regenerate-btn) {
  background: linear-gradient(135deg, $color-accent 0%, #00C9B8 100%) !important;
  border: none !important;
}

// 加载状态
.loading-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60vh;
  gap: $gap-md;
}

.loading-text {
  font-size: $font-size-sm;
  color: $text-tertiary;
}
</style>
