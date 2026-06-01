<template>
  <view class="page-container">
    <wd-toast />
    
    <!-- 顶部导航 -->
    <wd-navbar 
      title="新建病例" 
      fixed 
      placeholder
      safe-area-inset-top
      left-arrow
      custom-style="background: #0078D4;"
      :custom-class="'navbar-custom'"
      @click-left="handleBack"
    />
    
    <!-- 表单 -->
    <scroll-view class="form-container" scroll-y>
      <!-- 患者信息 -->
      <view class="form-section">
        <view class="section-header">
          <wd-icon name="user" size="36rpx" color="#0078D4" />
          <text class="section-title">患者信息</text>
        </view>
        
        <wd-cell-group border>
          <wd-cell title="患者姓名" :value="formData.customer_name" />
          <wd-cell title="患者性别" is-link @click="showGenderPicker = true">
            <template #value>
              <text :class="{ placeholder: !formData.customer_gender }">
                {{ formData.customer_gender || '请选择' }}
              </text>
            </template>
          </wd-cell>
          <wd-cell title="患者年龄">
            <template #value>
              <wd-input 
                v-model="formData.customer_age" 
                type="number" 
                placeholder="请输入"
                no-border
                custom-style="text-align: right;"
              />
            </template>
          </wd-cell>
          <wd-cell title="医师名字" :value="formData.doctor_name" />
          <wd-cell title="就诊日期" :value="formData.visit_date" />
        </wd-cell-group>
      </view>
      
      <!-- 病例信息 -->
      <view class="form-section">
        <view class="section-header">
          <wd-icon name="list" size="36rpx" color="#0078D4" />
          <text class="section-title">病例信息</text>
        </view>
        
        <view class="form-item">
          <text class="form-label">主诉</text>
          <wd-textarea 
            v-model="formData.chief_complaint" 
            placeholder="请输入主诉"
            :maxlength="500"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">现病史</text>
          <wd-textarea 
            v-model="formData.present_illness" 
            placeholder="请输入现病史"
            :maxlength="1000"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">检查内容</text>
          <wd-textarea 
            v-model="formData.examination" 
            placeholder="请输入检查内容"
            :maxlength="1000"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">辅助检查</text>
          <wd-textarea 
            v-model="formData.auxiliary_examination" 
            placeholder="请输入辅助检查"
            :maxlength="500"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">诊断</text>
          <wd-textarea 
            v-model="formData.diagnosis" 
            placeholder="请输入诊断"
            :maxlength="500"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">治疗方案</text>
          <wd-textarea 
            v-model="formData.treatment_plan" 
            placeholder="请输入治疗方案"
            :maxlength="1000"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">治疗</text>
          <wd-textarea 
            v-model="formData.treatment" 
            placeholder="请输入治疗内容"
            :maxlength="1000"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">医嘱</text>
          <wd-textarea 
            v-model="formData.medical_advice" 
            placeholder="请输入医嘱"
            :maxlength="500"
          />
        </view>
      </view>
      
      <!-- 提交按钮 -->
      <view class="submit-section">
        <wd-button 
          type="primary" 
          block 
          custom-class="submit-btn"
          :loading="submitting"
          :disabled="submitting"
          @click="handleSubmit"
        >
          提交
        </wd-button>
      </view>
    </scroll-view>
    
    <!-- 性别选择器 -->
    <wd-picker 
      v-model="showGenderPicker"
      :columns="genderColumns"
      @confirm="handleGenderConfirm"
    />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { createMedicalRecord, generateMedicalRecordPdf } from '@/api/medicalRecord'
import { getCustomerByPhone } from '@/api/customerProfile'
import { useToast } from 'wot-design-uni'

const userStore = useUserStore()
const toast = useToast()

// 表单数据
const formData = ref({
  customer_name: '',
  customer_phone: '',
  customer_gender: '',
  customer_age: '',
  doctor_id: null,
  doctor_name: '',
  visit_date: '',
  chief_complaint: '',
  present_illness: '',
  examination: '',
  auxiliary_examination: '',
  diagnosis: '',
  treatment_plan: '',
  treatment: '',
  medical_advice: ''
})

// 性别选择器
const showGenderPicker = ref(false)
const genderColumns = [['男', '女', '其他']]

// 提交状态
const submitting = ref(false)

// 格式化日期
const formatDate = (date) => {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 页面加载
onLoad((options) => {
  if (options.customer_name) {
    formData.value.customer_name = decodeURIComponent(options.customer_name)
  }
  if (options.customer_phone) {
    formData.value.customer_phone = decodeURIComponent(options.customer_phone)
  }
  
  initForm()
})

// 初始化表单
const initForm = async () => {
  if (!userStore.doctorInfo) {
    await userStore.fetchDoctorInfo()
  }
  
  formData.value.doctor_id = userStore.doctorId
  formData.value.doctor_name = userStore.doctorName
  formData.value.visit_date = formatDate(new Date())
  
  if (formData.value.customer_phone) {
    try {
      const res = await getCustomerByPhone(formData.value.customer_phone)
      if (res.success && res.data) {
        const profile = res.data
        if (profile.gender) {
          formData.value.customer_gender = profile.gender
        }
        if (profile.age) {
          formData.value.customer_age = String(profile.age)
        }
      }
    } catch (err) {
      console.log('获取客户档案失败，将使用手动填写:', err)
    }
  }
}

// 性别选择确认
const handleGenderConfirm = ({ value }) => {
  if (value && value[0]) {
    formData.value.customer_gender = value[0]
  }
}

// 返回
const handleBack = () => {
  uni.navigateBack()
}

// 提交
const handleSubmit = async () => {
  if (!formData.value.customer_name) {
    toast.warning('请输入患者姓名')
    return
  }
  
  if (!formData.value.customer_phone) {
    toast.warning('请输入患者电话')
    return
  }
  
  if (!formData.value.customer_gender) {
    toast.warning('请选择患者性别')
    return
  }
  
  if (!formData.value.customer_age) {
    toast.warning('请输入患者年龄')
    return
  }
  
  if (!formData.value.doctor_id || !formData.value.doctor_name) {
    toast.warning('医师信息不完整')
    return
  }
  
  try {
    submitting.value = true
    toast.loading('提交中...')
    
    const res = await createMedicalRecord(formData.value)
    
    if (res.success) {
      toast.loading('生成PDF中...')
      
      try {
        const pdfRes = await generateMedicalRecordPdf(res.data.id)
        
        toast.close()
        
        if (pdfRes.success) {
          toast.success('创建成功')
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        } else {
          toast.info('病例已创建，但PDF生成失败')
          setTimeout(() => {
            uni.navigateBack()
          }, 2000)
        }
      } catch (err) {
        toast.close()
        console.error('生成PDF失败:', err)
        toast.info('病例已创建，但PDF生成失败')
        setTimeout(() => {
          uni.navigateBack()
        }, 2000)
      }
    } else {
      toast.close()
      toast.error(res.message || '创建失败')
    }
  } catch (err) {
    toast.close()
    console.error('创建病例失败:', err)
    toast.error('创建失败')
  } finally {
    submitting.value = false
  }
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

.form-container {
  height: calc(100vh - #{$navbar-height});
  padding: $page-padding;
}

.form-section {
  background: $bg-primary;
  border-radius: $card-radius;
  padding: $card-padding;
  margin-bottom: $card-margin;
  box-shadow: $shadow-sm;
}

.section-header {
  display: flex;
  align-items: center;
  gap: $gap-sm;
  margin-bottom: $gap-md;
  padding-bottom: $gap-md;
  border-bottom: 1rpx solid $border-light;
}

.section-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.placeholder {
  color: $text-disabled;
}

.form-item {
  margin-bottom: $gap-lg;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  display: block;
  font-size: $font-size-md;
  color: $text-secondary;
  margin-bottom: $gap-sm;
}

.submit-section {
  padding: $gap-lg 0;
  padding-bottom: calc(#{$gap-lg} + #{$safe-area-bottom});
}

:deep(.submit-btn) {
  height: 88rpx;
  border-radius: $radius-sm !important;
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
}
</style>
