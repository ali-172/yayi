<template>
  <view class="page-container">
    <wd-toast />
    <wd-message-box />
    
    <!-- 顶部导航 -->
    <wd-navbar 
      title="客户详情" 
      fixed 
      placeholder
      safe-area-inset-top
      left-arrow
      custom-style="background: #0078D4;"
      :custom-class="'navbar-custom'"
      @click-left="handleBack"
    />
    
    <!-- 客户信息卡片 -->
    <view class="customer-section">
      <view class="customer-card">
        <view class="customer-avatar">
          <image 
            v-if="customerAvatar" 
            :src="customerAvatar" 
            class="avatar-image"
            mode="aspectFill"
          />
          <text v-else class="avatar-text">{{ customerInfo.customer_name?.charAt(0) || '客' }}</text>
        </view>
        <view class="customer-info">
          <text class="customer-name">{{ customerInfo.customer_name }}</text>
          <text class="customer-phone">{{ customerInfo.customer_phone }}</text>
        </view>
      </view>
    </view>
    
    <!-- 操作按钮区 -->
    <view class="action-section">
      <wd-button 
        type="primary" 
        block 
        custom-class="action-btn"
        @click="handleCreateRecord"
      >
        <wd-icon name="edit" size="32rpx" />
        <text class="btn-text">新建病例</text>
      </wd-button>
      <wd-button 
        block 
        custom-class="action-btn exam-btn"
        @click="handleCreateExamReport"
      >
        <wd-icon name="add" size="32rpx" />
        <text class="btn-text">新建检查报告</text>
      </wd-button>
    </view>
    
    <!-- 历史病例列表 -->
    <view class="records-section">
      <view class="section-header">
        <wd-icon name="list" size="36rpx" color="#0078D4" />
        <text class="section-title">历史病例</text>
      </view>
      
      <view v-if="loading" class="loading-wrapper">
        <wd-loading size="48rpx" color="#0078D4" />
        <text class="loading-text">加载中...</text>
      </view>
      
      <view v-else-if="records.length > 0" class="records-list">
        <view 
          v-for="record in records" 
          :key="record.id" 
          class="record-card"
          @click="handleViewRecord(record)"
        >
          <view class="record-header">
            <text class="record-date">{{ formatDate(record.visit_date) }}</text>
            <text class="record-doctor">{{ record.doctor_name }}</text>
          </view>
          <view class="record-body">
            <text class="record-diagnosis" v-if="record.diagnosis">
              诊断：{{ record.diagnosis }}
            </text>
            <text class="record-treatment" v-if="record.treatment_plan">
              方案：{{ record.treatment_plan }}
            </text>
          </view>
          <view class="record-footer">
            <wd-tag v-if="record.pdf_path" type="success" size="small" custom-class="status-tag">
              已生成PDF
            </wd-tag>
            <wd-tag v-else type="info" size="small" custom-class="status-tag">
              未生成PDF
            </wd-tag>
          </view>
        </view>
      </view>
      
      <view v-else class="empty-wrapper">
        <wd-status-tip image="content" tip="暂无病例记录" />
      </view>
    </view>

    <!-- 检查报告列表 -->
    <view class="records-section">
      <view class="section-header">
        <wd-icon name="check" size="36rpx" color="#00A99D" />
        <text class="section-title">检查报告</text>
      </view>
      
      <view v-if="examLoading" class="loading-wrapper">
        <wd-loading size="48rpx" color="#00A99D" />
        <text class="loading-text">加载中...</text>
      </view>
      
      <view v-else-if="examReports.length > 0" class="records-list">
        <view 
          v-for="report in examReports" 
          :key="report.id" 
          class="record-card exam-card"
          @click="handleViewExamReport(report)"
        >
          <view class="record-header">
            <text class="record-date">{{ formatDate(report.examination_date) }}</text>
            <wd-tag 
              :type="getRatingType(report.rating)" 
              size="small"
              custom-class="rating-tag"
            >
              {{ report.rating }}
            </wd-tag>
          </view>
          <view class="record-body">
            <text class="record-diagnosis" v-if="report.chief_complaint">
              主诉：{{ report.chief_complaint }}
            </text>
            <text class="record-treatment" v-if="report.doctor_advice">
              建议：{{ truncateText(report.doctor_advice, 30) }}
            </text>
          </view>
          <view class="record-footer">
            <wd-tag v-if="report.status === 'completed'" type="success" size="small" custom-class="status-tag">
              已生成报告
            </wd-tag>
            <wd-tag v-else type="warning" size="small" custom-class="status-tag">
              报告生成中
            </wd-tag>
          </view>
        </view>
      </view>
      
      <view v-else class="empty-wrapper">
        <wd-status-tip image="content" tip="暂无检查报告" />
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { getMedicalRecordList } from '@/api/medicalRecord'
import { getExaminationReportList } from '@/api/examinationReport'
import { getImageUrl } from '@/utils/request'
import { useToast, useMessage } from 'wot-design-uni'

const toast = useToast()
const messageBox = useMessage()

// 客户信息
const customerInfo = ref({
  customer_name: '',
  customer_phone: '',
  customer_avatar: ''
})

// 病例列表
const records = ref([])
const loading = ref(false)

// 检查报告列表
const examReports = ref([])
const examLoading = ref(false)

// 客户头像
const customerAvatar = computed(() => {
  if (customerInfo.value.customer_avatar) {
    return getImageUrl(customerInfo.value.customer_avatar)
  }
  return ''
})

// 页面加载
onLoad((options) => {
  if (options.customer_name) {
    customerInfo.value.customer_name = decodeURIComponent(options.customer_name)
  }
  if (options.customer_phone) {
    customerInfo.value.customer_phone = decodeURIComponent(options.customer_phone)
  }
  if (options.customer_avatar) {
    customerInfo.value.customer_avatar = decodeURIComponent(options.customer_avatar)
  }
  
  loadRecords()
  loadExamReports()
})

// 页面显示时刷新数据
onShow(() => {
  if (customerInfo.value.customer_phone) {
    loadRecords()
    loadExamReports()
  }
})

// 加载病例列表
const loadRecords = async () => {
  try {
    loading.value = true
    const res = await getMedicalRecordList({
      customer_phone: customerInfo.value.customer_phone,
      page: 1,
      pageSize: 100
    })
    
    if (res.success && res.data) {
      records.value = res.data.list || []
    }
  } catch (err) {
    console.error('加载病例列表失败:', err)
    toast.error('加载失败')
  } finally {
    loading.value = false
  }
}

// 加载检查报告列表
const loadExamReports = async () => {
  try {
    examLoading.value = true
    const res = await getExaminationReportList({
      customer_phone: customerInfo.value.customer_phone,
      page: 1,
      pageSize: 100
    })
    
    if (res.success && res.data) {
      examReports.value = res.data.list || []
    }
  } catch (err) {
    console.error('加载检查报告列表失败:', err)
  } finally {
    examLoading.value = false
  }
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 返回
const handleBack = () => {
  uni.navigateBack()
}

// 新建病例
const handleCreateRecord = () => {
  uni.navigateTo({
    url: `/pages/create-medical-record/create-medical-record?customer_name=${encodeURIComponent(customerInfo.value.customer_name)}&customer_phone=${encodeURIComponent(customerInfo.value.customer_phone)}&customer_avatar=${encodeURIComponent(customerInfo.value.customer_avatar || '')}`
  })
}

// 新建检查报告
const handleCreateExamReport = () => {
  uni.navigateTo({
    url: `/pages/create-examination-report/create-examination-report?customer_name=${encodeURIComponent(customerInfo.value.customer_name)}&customer_phone=${encodeURIComponent(customerInfo.value.customer_phone)}`
  })
}

// 查看检查报告
const handleViewExamReport = (report) => {
  uni.navigateTo({
    url: `/pages/examination-report-detail/examination-report-detail?id=${report.id}`
  })
}

// 获取评分类型
const getRatingType = (rating) => {
  const typeMap = {
    '注意': 'danger',
    '及格': 'warning',
    '良好': 'success',
    '健康': 'primary'
  }
  return typeMap[rating] || 'info'
}

// 截断文本
const truncateText = (text, maxLength) => {
  if (!text) return ''
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
}

// 查看病例
const handleViewRecord = (record) => {
  if (record.pdf_path) {
    const pdfUrl = getImageUrl(record.pdf_path)
    console.log('准备打开PDF:', pdfUrl)

    // #ifdef H5
    window.open(pdfUrl)
    // #endif

    // #ifndef H5
    uni.navigateTo({
      url: `/pages/pdf-viewer/pdf-viewer?pdfUrl=${encodeURIComponent(pdfUrl)}`,
      fail: (err) => {
        console.error('跳转PDF预览页面失败:', err)
        messageBox.confirm({
          title: '提示',
          msg: '无法在应用内预览，是否用浏览器打开？'
        }).then(() => {
          // #ifdef APP-PLUS
          plus.runtime.openURL(pdfUrl)
          // #endif
        }).catch(() => {})
      }
    })
    // #endif
  } else {
    messageBox.confirm({
      title: '提示',
      msg: '该病例尚未生成PDF，是否现在生成？'
    }).then(() => {
      generatePdf(record.id)
    }).catch(() => {})
  }
}

// 生成PDF
const generatePdf = async (recordId) => {
  try {
    toast.loading('生成中...')
    
    const { generateMedicalRecordPdf } = await import('@/api/medicalRecord')
    const res = await generateMedicalRecordPdf(recordId)
    
    toast.close()
    
    if (res.success) {
      toast.success('生成成功')
      loadRecords()
    } else {
      toast.error(res.message || '生成失败')
    }
  } catch (err) {
    toast.close()
    console.error('生成PDF失败:', err)
    toast.error('生成失败')
  }
}
</script>

<style lang="scss" scoped>
@import '@/styles/theme.scss';
@import '@/styles/variables.scss';

.page-container {
  min-height: 100vh;
  background: $bg-page;
  padding-bottom: $gap-xl;
}

:deep(.navbar-custom) {
  .wd-navbar__title {
    color: #fff !important;
  }
}

// 客户信息卡片
.customer-section {
  padding: $page-padding;
}

.customer-card {
  background: $bg-primary;
  border-radius: $card-radius;
  padding: $card-padding;
  display: flex;
  align-items: center;
  box-shadow: $shadow-md;
}

.customer-avatar {
  width: $avatar-lg;
  height: $avatar-lg;
  background: linear-gradient(135deg, $color-primary 0%, $color-accent 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: $gap-lg;
  overflow: hidden;
}

.avatar-image {
  width: $avatar-lg;
  height: $avatar-lg;
  border-radius: 50%;
}

.avatar-text {
  font-size: $font-size-title;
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
  font-size: $font-size-xl;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.customer-phone {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

// 操作按钮区
.action-section {
  padding: 0 $page-padding $page-padding;
  display: flex;
  flex-direction: column;
  gap: $gap-md;
}

:deep(.action-btn) {
  height: 88rpx;
  border-radius: $radius-sm !important;
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $gap-sm;
}

:deep(.exam-btn) {
  background: linear-gradient(135deg, $color-accent 0%, #00C9B8 100%) !important;
  border: none !important;
  color: $text-white !important;
}

.btn-text {
  margin-left: $gap-xs;
}

// 记录列表区域
.records-section {
  padding: 0 $page-padding $page-padding;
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

.loading-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $gap-xl;
  gap: $gap-md;
}

.loading-text {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: $gap-md;
}

.record-card {
  background: $bg-primary;
  border-radius: $card-radius;
  padding: $card-padding;
  box-shadow: $shadow-sm;
}

.exam-card {
  border-left: 6rpx solid $color-accent;
}

.record-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $gap-md;
  padding-bottom: $gap-md;
  border-bottom: 1rpx solid $border-light;
}

.record-date {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.record-doctor {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

.record-body {
  display: flex;
  flex-direction: column;
  gap: $gap-sm;
  margin-bottom: $gap-md;
}

.record-diagnosis,
.record-treatment {
  font-size: $font-size-md;
  color: $text-secondary;
  line-height: $line-height-normal;
}

.record-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

:deep(.status-tag),
:deep(.rating-tag) {
  border-radius: $radius-sm !important;
}

.empty-wrapper {
  padding: $gap-xl;
}
</style>
