<template>
  <view class="profile-form">
    <!-- 客户头像 -->
    <view class="form-item">
      <view class="form-label">客户头像</view>
      <view class="avatar-upload" @click="handleChooseAvatar">
        <image v-if="formData.customer_avatar" class="avatar-image" :src="getImageUrl(formData.customer_avatar)" mode="aspectFill" />
        <view v-else class="avatar-placeholder">
          <text class="avatar-icon">📷</text>
          <text class="avatar-text">点击上传</text>
        </view>
      </view>
    </view>

    <!-- 客户手机号 -->
    <view class="form-item">
      <view class="form-label required">客户手机号</view>
      <input 
        class="form-input" 
        type="number" 
        v-model="formData.customer_phone" 
        placeholder="请输入客户手机号"
        maxlength="11"
        :disabled="phoneDisabled"
      />
    </view>

    <!-- 客户名字 -->
    <view class="form-item">
      <view class="form-label required">客户名字</view>
      <input 
        class="form-input" 
        type="text" 
        v-model="formData.customer_name" 
        placeholder="请输入客户名字"
        maxlength="50"
      />
    </view>

    <!-- 出生日期 -->
    <view class="form-item">
      <view class="form-label required">出生日期</view>
      <picker mode="date" :value="formData.birth_date" :end="today" @change="handleBirthDateChange">
        <view class="form-picker">
          <text :class="{ placeholder: !formData.birth_date }">
            {{ formData.birth_date || '请选择出生日期' }}
          </text>
          <text class="picker-arrow">▼</text>
        </view>
      </picker>
    </view>

    <!-- 年龄（自动计算） -->
    <view class="form-item">
      <view class="form-label">年龄</view>
      <view class="form-input disabled">
        {{ age !== null ? `${age} 岁` : '根据出生日期自动计算' }}
      </view>
    </view>

    <!-- 性别 -->
    <view class="form-item">
      <view class="form-label required">性别</view>
      <view class="gender-options">
        <view 
          v-for="item in genderOptions" 
          :key="item.value"
          class="gender-option"
          :class="{ active: formData.gender === item.value }"
          @click="formData.gender = item.value"
        >
          {{ item.label }}
        </view>
      </view>
    </view>

    <!-- 来源渠道 -->
    <view class="form-item">
      <view class="form-label required">来源渠道</view>
      <picker :value="sourceChannelIndex" :range="sourceChannelOptions" @change="handleSourceChannelChange">
        <view class="form-picker">
          <text :class="{ placeholder: !formData.source_channel }">
            {{ formData.source_channel || '请选择来源渠道' }}
          </text>
          <text class="picker-arrow">▼</text>
        </view>
      </picker>
    </view>

    <!-- 电子邮箱 -->
    <view class="form-item">
      <view class="form-label">电子邮箱</view>
      <input 
        class="form-input" 
        type="text" 
        v-model="formData.email" 
        placeholder="请输入电子邮箱（选填）"
        maxlength="100"
      />
    </view>

    <!-- 家庭住址 -->
    <view class="form-item">
      <view class="form-label">家庭住址</view>
      <input 
        class="form-input" 
        type="text" 
        v-model="formData.home_address" 
        placeholder="请输入家庭住址（选填）"
        maxlength="500"
      />
    </view>

    <!-- 就诊情况 -->
    <view class="form-item">
      <view class="form-label">就诊情况</view>
      <textarea 
        class="form-textarea" 
        v-model="formData.medical_history" 
        placeholder="请输入就诊情况（选填）"
        maxlength="1000"
      />
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { getImageUrl } from '@/utils/request'

const props = defineProps({
  // 初始数据（编辑模式）
  initialData: {
    type: Object,
    default: null
  },
  // 手机号是否禁用（扫码核销时手机号从预约信息获取）
  phoneDisabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:formData', 'validate'])

// 表单数据
const formData = ref({
  customer_avatar: '',
  customer_phone: '',
  customer_name: '',
  birth_date: '',
  gender: '',
  email: '',
  home_address: '',
  source_channel: '',
  medical_history: ''
})

// 今天的日期（用于限制出生日期选择）
const today = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

// 年龄（根据出生日期自动计算）
const age = computed(() => {
  if (!formData.value.birth_date) return null
  const birth = new Date(formData.value.birth_date)
  const now = new Date()
  let calculatedAge = now.getFullYear() - birth.getFullYear()
  const monthDiff = now.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    calculatedAge--
  }
  return calculatedAge
})

// 性别选项
const genderOptions = [
  { label: '男', value: '男' },
  { label: '女', value: '女' },
  { label: '其他', value: '其他' }
]

// 来源渠道选项
const sourceChannelOptions = ['会员推荐', '直接到店', '商家推荐', '朋友介绍', '直系亲属', '优抚人员']
const sourceChannelIndex = computed(() => {
  const idx = sourceChannelOptions.indexOf(formData.value.source_channel)
  return idx >= 0 ? idx : -1
})

// 初始化表单数据
watch(() => props.initialData, (newVal) => {
  if (newVal) {
    formData.value = { ...formData.value, ...newVal }
  }
}, { immediate: true })

// 监听表单数据变化，向父组件同步
watch(formData, (newVal) => {
  emit('update:formData', newVal)
}, { deep: true, immediate: true })

// 选择头像
const handleChooseAvatar = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const tempFilePath = res.tempFilePaths[0]
      uploadImage(tempFilePath)
    }
  })
}

// 上传图片
const uploadImage = (filePath) => {
  uni.showLoading({ title: '上传中...' })
  const token = uni.getStorageSync('worker_token')
  
  uni.uploadFile({
    url: 'https://6sr8wc135175.vicp.fun/api/upload',
    filePath: filePath,
    name: 'file',
    header: {
      'Authorization': token ? `Bearer ${token}` : ''
    },
    success: (res) => {
      uni.hideLoading()
      try {
        const data = JSON.parse(res.data)
        if (data.success && data.data?.url) {
          formData.value.customer_avatar = data.data.url
        } else {
          uni.showToast({ title: data.message || '上传失败', icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: '上传失败', icon: 'none' })
      }
    },
    fail: () => {
      uni.hideLoading()
      uni.showToast({ title: '上传失败', icon: 'none' })
    }
  })
}

// 出生日期变化
const handleBirthDateChange = (e) => {
  formData.value.birth_date = e.detail.value
}

// 来源渠道变化
const handleSourceChannelChange = (e) => {
  formData.value.source_channel = sourceChannelOptions[e.detail.value]
}

// 表单验证
const validate = () => {
  const errors = []
  
  if (!formData.value.customer_phone) {
    errors.push('请输入客户手机号')
  } else if (!/^1[3-9]\d{9}$/.test(formData.value.customer_phone)) {
    errors.push('请输入正确的手机号')
  }
  
  if (!formData.value.customer_name) {
    errors.push('请输入客户名字')
  }
  
  if (!formData.value.birth_date) {
    errors.push('请选择出生日期')
  }
  
  if (!formData.value.gender) {
    errors.push('请选择性别')
  }
  
  if (!formData.value.source_channel) {
    errors.push('请选择来源渠道')
  }
  
  return errors
}

// 获取表单数据
const getFormData = () => {
  return { ...formData.value }
}

// 设置手机号（外部调用）
const setPhone = (phone) => {
  formData.value.customer_phone = phone
}

// 暴露方法给父组件
defineExpose({
  validate,
  getFormData,
  setPhone
})
</script>

<style scoped>
.profile-form {
  padding: 20rpx;
}

.form-item {
  margin-bottom: 30rpx;
}

.form-label {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 16rpx;
  display: flex;
  align-items: center;
}

.form-label.required::before {
  content: '*';
  color: #ff4d4f;
  margin-right: 8rpx;
}

.form-input {
  width: 100%;
  height: 80rpx;
  padding: 0 24rpx;
  background: #f5f5f5;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #333;
  box-sizing: border-box;
}

.form-input.disabled {
  color: #999;
  display: flex;
  align-items: center;
}

.form-picker {
  width: 100%;
  height: 80rpx;
  padding: 0 24rpx;
  background: #f5f5f5;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #333;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.form-picker .placeholder {
  color: #999;
}

.picker-arrow {
  font-size: 20rpx;
  color: #999;
}

.form-textarea {
  width: 100%;
  min-height: 160rpx;
  padding: 20rpx 24rpx;
  background: #f5f5f5;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #333;
  box-sizing: border-box;
}

/* 头像上传 */
.avatar-upload {
  width: 160rpx;
  height: 160rpx;
  border-radius: 80rpx;
  overflow: hidden;
  background: #f5f5f5;
}

.avatar-image {
  width: 100%;
  height: 100%;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.avatar-icon {
  font-size: 48rpx;
  margin-bottom: 8rpx;
}

.avatar-text {
  font-size: 20rpx;
  color: #999;
}

/* 性别选项 */
.gender-options {
  display: flex;
  gap: 20rpx;
}

.gender-option {
  flex: 1;
  height: 80rpx;
  background: #f5f5f5;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  color: #666;
  transition: all 0.3s;
}

.gender-option.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  font-weight: bold;
}
</style>
