<template>
  <view class="page-container">
    <wd-toast />
    <wd-message-box />
    
    <!-- 顶部导航 -->
    <wd-navbar 
      :title="isEditMode ? '编辑检查报告' : '新建检查报告'" 
      fixed 
      placeholder
      safe-area-inset-top
      left-arrow
      custom-style="background: #0078D4;"
      :custom-class="'navbar-custom'"
      @click-left="handleBack"
    />

    <!-- 步骤指示器 -->
    <view class="steps-section">
      <wd-steps :active="currentStep" align-center>
        <wd-step v-for="(step, index) in steps" :key="index" :title="step.title" />
      </wd-steps>
    </view>

    <!-- 步骤内容 -->
    <scroll-view class="step-content" scroll-y>
      <!-- 步骤1：上传治疗前照片 -->
      <view v-if="currentStep === 0" class="step-panel">
        <view class="panel-header">
          <text class="panel-title">上传治疗前照片</text>
          <text class="panel-desc">请按顺序上传5张照片（必填）</text>
        </view>
        
        <view class="photo-grid">
          <view 
            v-for="(type, index) in photoTypes" 
            :key="'before-' + index"
            class="photo-item"
            @click="handleUploadPhoto('before', index)"
          >
            <image 
              v-if="beforePhotos[index]" 
              :src="getFullUrl(beforePhotos[index])" 
              class="photo-image"
              mode="aspectFill"
            />
            <view v-else class="photo-placeholder">
              <wd-icon name="add" size="48rpx" color="#C9CDD4" />
              <text class="placeholder-text">{{ type }}</text>
            </view>
            <view v-if="beforePhotos[index]" class="photo-delete" @click.stop="handleDeletePhoto('before', index)">
              <wd-icon name="close" size="24rpx" color="#fff" />
            </view>
          </view>
        </view>
      </view>

      <!-- 步骤2：上传治疗后照片 -->
      <view v-if="currentStep === 1" class="step-panel">
        <view class="panel-header">
          <text class="panel-title">上传治疗后照片</text>
          <text class="panel-desc">可以跳过此步骤，后续可以补充上传</text>
        </view>
        
        <view class="photo-grid">
          <view 
            v-for="(type, index) in photoTypes" 
            :key="'after-' + index"
            class="photo-item"
            @click="handleUploadPhoto('after', index)"
          >
            <image 
              v-if="afterPhotos[index]" 
              :src="getFullUrl(afterPhotos[index])" 
              class="photo-image"
              mode="aspectFill"
            />
            <view v-else class="photo-placeholder">
              <wd-icon name="add" size="48rpx" color="#C9CDD4" />
              <text class="placeholder-text">{{ type }}</text>
            </view>
            <view v-if="afterPhotos[index]" class="photo-delete" @click.stop="handleDeletePhoto('after', index)">
              <wd-icon name="close" size="24rpx" color="#fff" />
            </view>
          </view>
        </view>
      </view>

      <!-- 步骤3：牙齿标记 -->
      <view v-if="currentStep === 2" class="step-panel teeth-panel">
        <TeethMarker v-model="teethMarks" />
      </view>

      <!-- 步骤4：参数录入 -->
      <view v-if="currentStep === 3" class="step-panel">
        <view class="panel-header">
          <text class="panel-title">检查参数录入</text>
        </view>

        <!-- 评分 -->
        <view class="form-item">
          <text class="form-label">评分等级 <text class="required">*</text></text>
          <view class="rating-options">
            <view 
              v-for="option in ratingOptions" 
              :key="option.value"
              class="rating-option"
              :class="{ active: formData.rating === option.value }"
              :style="{ backgroundColor: formData.rating === option.value ? option.color : '' }"
              @click="formData.rating = option.value"
            >
              <text>{{ option.label }}</text>
            </view>
          </view>
        </view>

        <!-- 主诉（服务项目选择） -->
        <view class="form-item">
          <text class="form-label">主诉（服务项目） <text class="required">*</text></text>
          <wd-picker 
            :columns="serviceColumns" 
            v-model="selectedServiceValue"
            label=""
            @confirm="handleServiceConfirm"
          >
            <template #default="{ value }">
              <view class="picker-trigger">
                <text :class="{ placeholder: !formData.chief_complaint }">
                  {{ formData.chief_complaint || '请选择服务项目' }}
                </text>
                <wd-icon name="arrow-right" size="32rpx" color="#C9CDD4" />
              </view>
            </template>
          </wd-picker>
          <wd-input 
            v-model="formData.chief_complaint" 
            placeholder="或手动输入主诉内容"
            custom-class="form-input-margin"
          />
        </view>

        <!-- 检查周期 -->
        <view class="form-item">
          <text class="form-label">检查周期 <text class="required">*</text></text>
          <wd-input 
            v-model="formData.check_cycle" 
            placeholder="如：3个月、半年、1年"
          />
        </view>

        <!-- 医师建议 -->
        <view class="form-item">
          <text class="form-label">医师建议</text>
          <wd-textarea 
            v-model="formData.doctor_advice" 
            placeholder="请输入医师建议..."
            :maxlength="500"
            show-word-limit
          />
        </view>
      </view>
    </scroll-view>

    <!-- 底部按钮 -->
    <view class="bottom-actions">
      <wd-button 
        v-if="currentStep > 0" 
        plain
        custom-class="action-btn"
        @click="handlePrevStep"
      >
        上一步
      </wd-button>
      <wd-button 
        v-if="currentStep < steps.length - 1" 
        type="primary"
        custom-class="action-btn"
        @click="handleNextStep"
      >
        {{ currentStep === 1 ? '下一步（可跳过）' : '下一步' }}
      </wd-button>
      <wd-button 
        v-if="currentStep === steps.length - 1" 
        type="primary"
        custom-class="action-btn submit-btn"
        :loading="submitting"
        :disabled="submitting"
        @click="handleSubmit"
      >
        {{ isEditMode ? '更新并生成报告' : '生成报告' }}
      </wd-button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { getCustomerByPhone } from '@/api/customerProfile'
import { createExaminationReport, generateExaminationReport, getExaminationReportDetail, updateExaminationReport } from '@/api/examinationReport'
import { getImageUrl } from '@/utils/request'
import { fetchDentalAdvice, calculateTeethStats } from '@/utils/cozeApi'
import TeethMarker from '@/components/TeethMarker.vue'
import { useToast, useMessage } from 'wot-design-uni'

const userStore = useUserStore()
const toast = useToast()
const messageBox = useMessage()

// 编辑模式相关
const isEditMode = ref(false)
const editReportId = ref(null)

// 步骤配置
const steps = [
  { title: '治疗前照片' },
  { title: '治疗后照片' },
  { title: '牙齿标记' },
  { title: '参数录入' }
]

const currentStep = ref(0)

// 照片类型
const photoTypes = ['正向位', '上牙列', '下牙列', '补牙像', '龋齿像']

// 照片数据
const beforePhotos = ref(['', '', '', '', ''])
const afterPhotos = ref(['', '', '', '', ''])

// 牙齿标记数据
const teethMarks = ref({})

// 评分选项
const ratingOptions = [
  { value: '注意', label: '注意', color: '#FF6B6B' },
  { value: '及格', label: '及格', color: '#FFD93D' },
  { value: '良好', label: '良好', color: '#6BCB77' },
  { value: '健康', label: '健康', color: '#4D96FF' }
]

// 服务项目列表
const services = ref([])
const serviceColumns = computed(() => [services.value.map(s => s.name)])
const selectedServiceValue = ref([])

// 表单数据
const formData = ref({
  rating: '',
  check_cycle: '',
  chief_complaint: '',
  doctor_advice: ''
})

// 客户信息
const customerInfo = ref({
  customer_name: '',
  customer_phone: '',
  customer_gender: '',
  customer_age: ''
})

// 提交状态
const submitting = ref(false)

// 获取完整图片URL
const getFullUrl = (path) => {
  return getImageUrl(path)
}

// 页面加载
onLoad(async (options) => {
  if (options.mode === 'edit' && options.id) {
    isEditMode.value = true
    editReportId.value = options.id
    await loadReportData(options.id)
  } else {
    if (options.customer_name) {
      customerInfo.value.customer_name = decodeURIComponent(options.customer_name)
    }
    if (options.customer_phone) {
      customerInfo.value.customer_phone = decodeURIComponent(options.customer_phone)
    }
  }

  await initData()
})

// 加载报告数据（编辑模式）
const loadReportData = async (reportId) => {
  try {
    toast.loading('加载中...')
    const res = await getExaminationReportDetail(reportId)
    
    if (res.success && res.data) {
      const report = res.data
      
      customerInfo.value.customer_name = report.customer_name || ''
      customerInfo.value.customer_phone = report.customer_phone || ''
      customerInfo.value.customer_gender = report.customer_gender || ''
      customerInfo.value.customer_age = report.customer_age || ''
      
      if (report.before_photos && Array.isArray(report.before_photos)) {
        report.before_photos.forEach((photo, index) => {
          if (index < 5) {
            beforePhotos.value[index] = photo.url || photo
          }
        })
      }
      
      if (report.after_photos && Array.isArray(report.after_photos)) {
        report.after_photos.forEach((photo, index) => {
          if (index < 5) {
            afterPhotos.value[index] = photo.url || photo
          }
        })
      }
      
      if (report.teeth_marks) {
        teethMarks.value = report.teeth_marks
      }
      
      formData.value.rating = report.rating || ''
      formData.value.check_cycle = report.check_cycle || ''
      formData.value.chief_complaint = report.chief_complaint || ''
      formData.value.doctor_advice = report.doctor_advice || ''
      
      if (report.chief_complaint && services.value.length > 0) {
        const index = services.value.findIndex(s => s.name === report.chief_complaint)
        if (index >= 0) {
          selectedServiceValue.value = [report.chief_complaint]
        }
      }
    } else {
      toast.error(res.message || '加载报告失败')
    }
  } catch (err) {
    console.error('加载报告数据失败:', err)
    toast.error('加载报告失败')
  } finally {
    toast.close()
  }
}

// 初始化数据
const initData = async () => {
  if (!userStore.doctorInfo) {
    await userStore.fetchDoctorInfo()
  }

  if (customerInfo.value.customer_phone) {
    try {
      const res = await getCustomerByPhone(customerInfo.value.customer_phone)
      if (res.success && res.data) {
        customerInfo.value.customer_gender = res.data.gender || ''
        customerInfo.value.customer_age = res.data.age || ''
      }
    } catch (err) {
      console.log('获取客户档案失败:', err)
    }
  }

  if (userStore.doctorInfo && userStore.doctorInfo.services) {
    services.value = userStore.doctorInfo.services
  } else {
    try {
      const { getStoreServices } = await import('@/api/store')
      if (userStore.storeInfo?.id) {
        const res = await getStoreServices(userStore.storeInfo.id)
        if (res.success && res.data) {
          services.value = res.data
        }
      }
    } catch (err) {
      console.log('获取服务项目失败:', err)
    }
  }
}

// 服务项目选择确认
const handleServiceConfirm = ({ value }) => {
  if (value && value[0]) {
    formData.value.chief_complaint = value[0]
  }
}

// 上传照片
const handleUploadPhoto = (type, index) => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const tempPath = res.tempFilePaths[0]
      
      toast.loading('上传中...')
      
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

        if (type === 'before') {
          beforePhotos.value[index] = uploadRes
        } else {
          afterPhotos.value[index] = uploadRes
        }

        toast.close()
        toast.success('上传成功')
      } catch (err) {
        toast.close()
        console.error('上传失败:', err)
        toast.error('上传失败')
      }
    }
  })
}

// 删除照片
const handleDeletePhoto = (type, index) => {
  if (type === 'before') {
    beforePhotos.value[index] = ''
  } else {
    afterPhotos.value[index] = ''
  }
}

// 上一步
const handlePrevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

// 下一步
const handleNextStep = async () => {
  if (currentStep.value === 0) {
    const hasAllBeforePhotos = beforePhotos.value.every(p => p)
    if (!hasAllBeforePhotos) {
      toast.warning('请上传全部5张治疗前照片')
      return
    }
  }
  
  if (currentStep.value === 2) {
    await fetchRatingAndAdvice()
  }
  
  if (currentStep.value < steps.length - 1) {
    currentStep.value++
  }
}

// 获取评分和医师建议
const fetchRatingAndAdvice = async () => {
  try {
    toast.loading('正在生成评分和建议...')

    const stats = calculateTeethStats(teethMarks.value)
    const gender = customerInfo.value.customer_gender || '未知'
    const age = parseInt(customerInfo.value.customer_age) || 0

    const result = await fetchDentalAdvice({
      gender,
      age,
      existingTeeth: stats.existingTeeth,
      wisdomTeeth: stats.wisdomTeeth,
      damagedTeeth: stats.damagedTeeth,
      dentures: stats.dentures
    })

    if (result.rating) {
      const ratingMap = {
        '注意': '注意',
        '及格': '及格',
        '良好': '良好',
        '健康': '健康'
      }
      for (const [key, value] of Object.entries(ratingMap)) {
        if (result.rating.includes(key)) {
          formData.value.rating = value
          break
        }
      }
    }

    if (result.advice) {
      formData.value.doctor_advice = result.advice
    }

    toast.close()
  } catch (err) {
    console.error('获取评分和建议失败:', err)
    toast.close()
    toast.warning('自动生成失败，请手动填写')
  }
}

// 提交
const handleSubmit = async () => {
  if (!formData.value.rating) {
    toast.warning('请选择评分等级')
    return
  }

  if (!formData.value.chief_complaint || !formData.value.chief_complaint.trim()) {
    toast.warning('请填写主诉')
    return
  }

  if (!formData.value.check_cycle || !formData.value.check_cycle.trim()) {
    toast.warning('请填写检查周期')
    return
  }

  if (!customerInfo.value.customer_gender) {
    customerInfo.value.customer_gender = '其他'
  }

  if (!customerInfo.value.customer_age) {
    customerInfo.value.customer_age = 0
  }

  try {
    submitting.value = true
    toast.loading(isEditMode.value ? '更新报告中...' : '创建报告中...')

    const submitData = {
      customer_name: customerInfo.value.customer_name,
      customer_phone: customerInfo.value.customer_phone,
      customer_gender: customerInfo.value.customer_gender || '其他',
      customer_age: parseInt(customerInfo.value.customer_age) || 0,
      doctor_id: userStore.doctorId,
      doctor_name: userStore.doctorName,
      store_id: userStore.storeInfo?.id || null,
      store_name: userStore.storeInfo?.name || '口腔门诊部',
      examination_date: new Date().toISOString().split('T')[0],
      before_photos: beforePhotos.value.map((url, index) => ({
        type: photoTypes[index],
        url
      })),
      after_photos: afterPhotos.value.filter(url => url).map((url, index) => ({
        type: photoTypes[afterPhotos.value.findIndex(p => p === url)],
        url
      })),
      teeth_marks: teethMarks.value,
      rating: formData.value.rating,
      check_cycle: formData.value.check_cycle,
      chief_complaint: formData.value.chief_complaint,
      doctor_advice: formData.value.doctor_advice || ''
    }

    let reportId

    if (isEditMode.value) {
      const updateRes = await updateExaminationReport(editReportId.value, submitData)
      if (!updateRes.success) {
        throw new Error(updateRes.message || '更新报告失败')
      }
      reportId = editReportId.value
    } else {
      const createRes = await createExaminationReport(submitData)
      if (!createRes.success) {
        throw new Error(createRes.message || '创建报告失败')
      }
      reportId = createRes.data.id
    }

    toast.loading('生成报告中...')
    
    const generateRes = await generateExaminationReport(reportId)
    
    toast.close()

    if (generateRes.success) {
      toast.success('报告生成成功')
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      toast.info(isEditMode.value ? '报告已更新，图片生成中...' : '报告已创建，图片生成中...')
      setTimeout(() => {
        uni.navigateBack()
      }, 2000)
    }
  } catch (err) {
    toast.close()
    console.error('提交失败:', err)
    toast.error(err.message || '提交失败')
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
@import '@/styles/theme.scss';
@import '@/styles/variables.scss';

.page-container {
  min-height: 100vh;
  background: $bg-page;
  display: flex;
  flex-direction: column;
}

:deep(.navbar-custom) {
  .wd-navbar__title {
    color: #fff !important;
  }
}

// 步骤指示器
.steps-section {
  background: $bg-primary;
  padding: $gap-md $page-padding;
  border-bottom: 1rpx solid $border-light;
}

// 步骤内容
.step-content {
  flex: 1;
  padding: $page-padding;
}

.step-panel {
  background: $bg-primary;
  border-radius: $card-radius;
  padding: $card-padding;
  box-shadow: $shadow-sm;
}

.teeth-panel {
  padding: $gap-md;
}

.panel-header {
  margin-bottom: $gap-lg;
}

.panel-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-primary;
  display: block;
  margin-bottom: $gap-xs;
}

.panel-desc {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

// 照片网格
.photo-grid {
  display: flex;
  flex-wrap: wrap;
  gap: $gap-md;
}

.photo-item {
  width: calc(33.33% - 16rpx);
  aspect-ratio: 1;
  border-radius: $radius-md;
  overflow: hidden;
  position: relative;
  background: $bg-secondary;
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
  border: 2rpx dashed $border-medium;
  border-radius: $radius-md;
  gap: $gap-xs;
}

.placeholder-text {
  font-size: $font-size-xs;
  color: $text-tertiary;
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

// 表单
.form-item {
  margin-bottom: $gap-lg;
}

.form-label {
  font-size: $font-size-md;
  color: $text-primary;
  display: block;
  margin-bottom: $gap-sm;
}

.required {
  color: $color-error;
}

.picker-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $gap-md;
  background: $bg-secondary;
  border-radius: $radius-md;
  font-size: $font-size-md;
  color: $text-primary;
  
  .placeholder {
    color: $text-disabled;
  }
}

:deep(.form-input-margin) {
  margin-top: $gap-sm;
}

// 评分选项
.rating-options {
  display: flex;
  gap: $gap-md;
}

.rating-option {
  flex: 1;
  height: 80rpx;
  background: $bg-secondary;
  border-radius: $radius-sm;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: $font-size-sm;
  color: $text-secondary;
  border: 2rpx solid transparent;
  transition: all 0.2s;
}

.rating-option.active {
  color: $text-white;
  font-weight: $font-weight-bold;
  border-color: transparent;
}

// 底部按钮
.bottom-actions {
  display: flex;
  gap: $gap-md;
  padding: $gap-md $page-padding;
  padding-bottom: calc(#{$gap-md} + #{$safe-area-bottom});
  background: $bg-primary;
  border-top: 1rpx solid $border-light;
}

:deep(.action-btn) {
  flex: 1;
  height: 88rpx;
  border-radius: $radius-sm !important;
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
}

:deep(.submit-btn) {
  background: linear-gradient(135deg, $color-primary 0%, $color-accent 100%) !important;
}
</style>
