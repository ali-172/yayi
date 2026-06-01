<template>
  <view class="teeth-marker">
    <!-- 标题 -->
    <view class="marker-header">
      <text class="header-title">牙齿标记</text>
      <text class="header-subtitle">点击牙齿进行标记，白色为正常，蓝色为缺失，红色为异常</text>
    </view>

    <!-- 图例 -->
    <view class="legend">
      <view class="legend-item">
        <view class="legend-color normal"></view>
        <text class="legend-text">正常</text>
      </view>
      <view class="legend-item">
        <view class="legend-color missing"></view>
        <text class="legend-text">缺失</text>
      </view>
      <view class="legend-item">
        <view class="legend-color abnormal"></view>
        <text class="legend-text">异常</text>
      </view>
    </view>

    <!-- 牙齿图 -->
    <view class="teeth-container">
      <!-- 上牙行 -->
      <view class="teeth-row upper">
        <text class="side-label left">左</text>
        <view class="teeth-group">
          <!-- 上左 18-11 -->
          <view 
            v-for="num in upperLeft" 
            :key="'upper-left-' + num"
            class="tooth upper"
            :class="getToothClass(num)"
            @click="handleToothClick(num)"
          >
            <text class="tooth-number">{{ num }}</text>
          </view>
          <!-- 上右 21-28 -->
          <view 
            v-for="num in upperRight" 
            :key="'upper-right-' + num"
            class="tooth upper"
            :class="getToothClass(num)"
            @click="handleToothClick(num)"
          >
            <text class="tooth-number">{{ num }}</text>
          </view>
        </view>
        <text class="side-label right">右</text>
      </view>

      <!-- 分隔线 -->
      <view class="teeth-divider"></view>

      <!-- 下牙行 -->
      <view class="teeth-row lower">
        <text class="side-label left">左</text>
        <view class="teeth-group">
          <!-- 下左 48-41 -->
          <view 
            v-for="num in lowerLeft" 
            :key="'lower-left-' + num"
            class="tooth lower"
            :class="getToothClass(num)"
            @click="handleToothClick(num)"
          >
            <text class="tooth-number">{{ num }}</text>
          </view>
          <!-- 下右 31-38 -->
          <view 
            v-for="num in lowerRight" 
            :key="'lower-right-' + num"
            class="tooth lower"
            :class="getToothClass(num)"
            @click="handleToothClick(num)"
          >
            <text class="tooth-number">{{ num }}</text>
          </view>
        </view>
        <text class="side-label right">右</text>
      </view>

      <!-- 牙齿编号说明 -->
      <view class="teeth-numbers-row">
        <view class="number-group">
          <text v-for="num in upperLeft" :key="'num-ul-' + num" class="number-item">{{ num }}</text>
          <text v-for="num in upperRight" :key="'num-ur-' + num" class="number-item">{{ num }}</text>
        </view>
      </view>
      <view class="teeth-numbers-row">
        <view class="number-group">
          <text v-for="num in lowerLeft" :key="'num-ll-' + num" class="number-item">{{ num }}</text>
          <text v-for="num in lowerRight" :key="'num-lr-' + num" class="number-item">{{ num }}</text>
        </view>
      </view>
    </view>

    <!-- 状态选择弹窗 -->
    <view v-if="showStatusPicker" class="status-picker-mask" @click="closeStatusPicker">
      <view class="status-picker" @click.stop>
        <view class="picker-header">
          <text class="picker-title">选择牙齿 {{ selectedTooth }} 的状态</text>
          <view class="picker-close" @click="closeStatusPicker">×</view>
        </view>
        <view class="picker-options">
          <view 
            class="picker-option normal" 
            :class="{ active: currentStatus === 'normal' }"
            @click="setStatus('normal')"
          >
            <view class="option-indicator"></view>
            <text class="option-text">正常（白色）</text>
          </view>
          <view 
            class="picker-option missing"
            :class="{ active: currentStatus === 'missing' }"
            @click="setStatus('missing')"
          >
            <view class="option-indicator"></view>
            <text class="option-text">缺失（蓝色）</text>
          </view>
          <view 
            class="picker-option abnormal"
            :class="{ active: currentStatus === 'abnormal' }"
            @click="setStatus('abnormal')"
          >
            <view class="option-indicator"></view>
            <text class="option-text">异常（红色）</text>
          </view>
        </view>

        <!-- 异常原因选择 -->
        <view v-if="currentStatus === 'abnormal'" class="reason-picker">
          <text class="reason-title">请选择异常原因：</text>
          <view class="reason-options">
            <view 
              v-for="reason in abnormalReasons" 
              :key="reason"
              class="reason-option"
              :class="{ active: currentReason === reason }"
              @click="setReason(reason)"
            >
              <text>{{ reason }}</text>
            </view>
          </view>
          
          <!-- 异常图片上传 -->
          <view v-if="currentReason" class="reason-image-upload">
            <text class="reason-title">上传异常图片（可选）：</text>
            <view class="image-upload-area" @click="handleUploadReasonImage">
              <image 
                v-if="currentReasonImage" 
                :src="getFullImageUrl(currentReasonImage)" 
                class="uploaded-image"
                mode="aspectFill"
              />
              <view v-else class="upload-placeholder">
                <text class="upload-icon">+</text>
                <text class="upload-text">点击上传</text>
              </view>
              <view v-if="currentReasonImage" class="image-delete" @click.stop="handleDeleteReasonImage">×</view>
            </view>
          </view>
        </view>

        <view class="picker-actions">
          <button class="btn-cancel" @click="closeStatusPicker">取消</button>
          <button class="btn-confirm" @click="confirmStatus">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { getTeethAbnormalReasons } from '@/api/teethAbnormalReason'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:modelValue'])

// 牙齿编号
const upperLeft = [18, 17, 16, 15, 14, 13, 12, 11]
const upperRight = [21, 22, 23, 24, 25, 26, 27, 28]
const lowerLeft = [48, 47, 46, 45, 44, 43, 42, 41]
const lowerRight = [31, 32, 33, 34, 35, 36, 37, 38]

// 异常原因选项（从API获取）
const abnormalReasons = ref(['智齿', '缺损', '义齿'])

// 加载异常原因配置
const loadAbnormalReasons = async () => {
  try {
    const res = await getTeethAbnormalReasons()
    if (res.success && res.data && res.data.length > 0) {
      abnormalReasons.value = res.data.map(item => item.name)
    }
  } catch (err) {
    console.log('获取异常原因配置失败，使用默认值:', err)
  }
}

onMounted(() => {
  loadAbnormalReasons()
})

// 牙齿标记数据
const teethMarks = ref({ ...props.modelValue })

// 状态选择器
const showStatusPicker = ref(false)
const selectedTooth = ref(null)
const currentStatus = ref('normal')
const currentReason = ref('')
const currentReasonImage = ref('')

// 监听外部值变化
watch(() => props.modelValue, (newVal) => {
  teethMarks.value = { ...newVal }
}, { deep: true })

// 获取完整图片URL
const getFullImageUrl = (path) => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }
  return 'https://6sr8wc135175.vicp.fun' + (path.startsWith('/') ? path : '/' + path)
}

// 获取牙齿样式类
const getToothClass = (num) => {
  const mark = teethMarks.value[num]
  if (!mark) return 'normal'
  return mark.status || 'normal'
}

// 点击牙齿
const handleToothClick = (num) => {
  selectedTooth.value = num
  const mark = teethMarks.value[num] || { status: 'normal', reason: '', image: '' }
  currentStatus.value = mark.status || 'normal'
  currentReason.value = mark.reason || ''
  currentReasonImage.value = mark.image || ''
  showStatusPicker.value = true
}

// 关闭选择器
const closeStatusPicker = () => {
  showStatusPicker.value = false
  selectedTooth.value = null
  currentReasonImage.value = ''
}

// 设置状态
const setStatus = (status) => {
  currentStatus.value = status
  if (status !== 'abnormal') {
    currentReason.value = ''
    currentReasonImage.value = ''
  }
}

// 设置异常原因
const setReason = (reason) => {
  currentReason.value = reason
  // 切换原因时清空图片
  currentReasonImage.value = ''
}

// 上传异常原因图片
const handleUploadReasonImage = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const tempPath = res.tempFilePaths[0]
      
      uni.showLoading({ title: '上传中...' })
      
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

        currentReasonImage.value = uploadRes
        uni.hideLoading()
        uni.showToast({ title: '上传成功', icon: 'success' })
      } catch (err) {
        uni.hideLoading()
        console.error('上传失败:', err)
        uni.showToast({ title: '上传失败', icon: 'none' })
      }
    }
  })
}

// 删除异常原因图片
const handleDeleteReasonImage = () => {
  currentReasonImage.value = ''
}

// 确认状态
const confirmStatus = () => {
  if (currentStatus.value === 'abnormal' && !currentReason.value) {
    uni.showToast({
      title: '请选择异常原因',
      icon: 'none'
    })
    return
  }

  const newMarks = { ...teethMarks.value }
  
  if (currentStatus.value === 'normal') {
    // 正常状态可以删除标记
    delete newMarks[selectedTooth.value]
  } else {
    newMarks[selectedTooth.value] = {
      status: currentStatus.value,
      reason: currentReason.value,
      image: currentReasonImage.value || ''
    }
  }

  teethMarks.value = newMarks
  emit('update:modelValue', newMarks)
  closeStatusPicker()
}
</script>

<style scoped>
.teeth-marker {
  padding: 20rpx;
  background: #fff;
  border-radius: 16rpx;
}

.marker-header {
  margin-bottom: 20rpx;
}

.header-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 8rpx;
}

.header-subtitle {
  font-size: 24rpx;
  color: #999;
}

/* 图例 */
.legend {
  display: flex;
  justify-content: center;
  gap: 40rpx;
  margin-bottom: 30rpx;
  padding: 16rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.legend-color {
  width: 28rpx;
  height: 28rpx;
  border-radius: 4rpx;
  border: 2rpx solid #00A99D;
}

.legend-color.normal {
  background: #fff;
}

.legend-color.missing {
  background: #3498db;
  border-color: #3498db;
}

.legend-color.abnormal {
  background: #e74c3c;
  border-color: #e74c3c;
}

.legend-text {
  font-size: 24rpx;
  color: #666;
}

/* 牙齿容器 */
.teeth-container {
  padding: 20rpx;
  background: #f9f9f9;
  border-radius: 12rpx;
}

.teeth-row {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 10rpx 0;
}

.side-label {
  font-size: 24rpx;
  color: #333;
  width: 40rpx;
  text-align: center;
}

.teeth-group {
  display: flex;
  gap: 4rpx;
}

.tooth {
  width: 36rpx;
  height: 50rpx;
  background: #fff;
  border: 2rpx solid #00A99D;
  border-radius: 4rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.tooth.upper {
  border-radius: 4rpx 4rpx 8rpx 8rpx;
}

.tooth.lower {
  border-radius: 8rpx 8rpx 4rpx 4rpx;
}

.tooth.normal {
  background: #fff;
}

.tooth.missing {
  background: #3498db;
  border-color: #3498db;
}

.tooth.missing .tooth-number {
  color: #fff;
}

.tooth.abnormal {
  background: #e74c3c;
  border-color: #e74c3c;
}

.tooth.abnormal .tooth-number {
  color: #fff;
}

.tooth-number {
  font-size: 16rpx;
  color: #666;
}

.teeth-divider {
  height: 2rpx;
  background: #ddd;
  margin: 15rpx 40rpx;
}

.teeth-numbers-row {
  display: flex;
  justify-content: center;
  margin-top: 10rpx;
}

.number-group {
  display: flex;
  gap: 4rpx;
  margin-left: 40rpx;
  margin-right: 40rpx;
}

.number-item {
  width: 36rpx;
  text-align: center;
  font-size: 18rpx;
  color: #999;
}

/* 状态选择弹窗 */
.status-picker-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.status-picker {
  width: 600rpx;
  background: #fff;
  border-radius: 20rpx;
  overflow: hidden;
}

.picker-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.picker-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.picker-close {
  font-size: 48rpx;
  color: #999;
  line-height: 1;
}

.picker-options {
  padding: 20rpx 30rpx;
}

.picker-option {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 24rpx 20rpx;
  border-radius: 12rpx;
  margin-bottom: 16rpx;
  background: #f5f5f5;
  border: 3rpx solid transparent;
  transition: all 0.2s;
  position: relative;
}

.picker-option.active {
  background: #e8f5f3;
  border-color: #00A99D;
}

.picker-option.active::after {
  content: '✓';
  position: absolute;
  right: 24rpx;
  font-size: 36rpx;
  color: #00A99D;
  font-weight: bold;
}

.picker-option.normal .option-indicator {
  background: #fff;
  border: 2rpx solid #00A99D;
}

.picker-option.missing .option-indicator {
  background: #3498db;
  border: 2rpx solid #3498db;
}

.picker-option.abnormal .option-indicator {
  background: #e74c3c;
  border: 2rpx solid #e74c3c;
}

.option-indicator {
  width: 32rpx;
  height: 32rpx;
  border-radius: 6rpx;
}

.option-text {
  font-size: 28rpx;
  color: #333;
}

/* 异常原因选择 */
.reason-picker {
  padding: 0 30rpx 20rpx;
}

.reason-title {
  font-size: 26rpx;
  color: #666;
  display: block;
  margin-bottom: 16rpx;
}

.reason-options {
  display: flex;
  gap: 20rpx;
}

.reason-option {
  flex: 1;
  padding: 20rpx;
  text-align: center;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 26rpx;
  color: #333;
  border: 2rpx solid transparent;
  transition: all 0.2s;
}

.reason-option.active {
  background: #fff5f5;
  border-color: #e74c3c;
  color: #e74c3c;
}

/* 异常图片上传 */
.reason-image-upload {
  margin-top: 20rpx;
}

.image-upload-area {
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  overflow: hidden;
  position: relative;
  background: #f5f5f5;
  margin-top: 16rpx;
}

.uploaded-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 2rpx dashed #ccc;
  border-radius: 12rpx;
}

.upload-icon {
  font-size: 48rpx;
  color: #ccc;
  margin-bottom: 8rpx;
}

.upload-text {
  font-size: 22rpx;
  color: #999;
}

.image-delete {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 36rpx;
  height: 36rpx;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
}

/* 按钮 */
.picker-actions {
  display: flex;
  gap: 20rpx;
  padding: 20rpx 30rpx 30rpx;
}

.btn-cancel,
.btn-confirm {
  flex: 1;
  height: 80rpx;
  border-radius: 12rpx;
  font-size: 28rpx;
  border: none;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-confirm {
  background: linear-gradient(135deg, #00A99D 0%, #00C9B8 100%);
  color: #fff;
}
</style>

