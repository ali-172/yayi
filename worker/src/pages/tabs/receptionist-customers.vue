<template>
  <view class="page-container">
    <wd-toast />
    
    <!-- 顶部导航 -->
    <wd-navbar 
      title="客户列表" 
      fixed 
      placeholder
      safe-area-inset-top
      custom-style="background: #0078D4;"
      :custom-class="'navbar-custom'"
    >
      <template #left>
        <view class="navbar-store">
          <wd-icon name="location" color="#fff" size="32rpx" />
          <text class="store-name">{{ storeName }}</text>
        </view>
      </template>
      <template #right>
        <view class="navbar-action" @click="handleRefresh">
          <wd-icon name="refresh" color="#fff" size="40rpx" />
        </view>
      </template>
    </wd-navbar>
    
    <!-- 搜索区域 -->
    <view class="search-section">
      <wd-search 
        v-model="searchKeyword"
        placeholder="搜索姓名/电话/档案号"
        hide-cancel
        @change="handleSearchInput"
        @clear="handleClearSearch"
      />
    </view>
    
    <!-- 内容区域 -->
    <view class="page-content">
      <!-- 加载状态 -->
      <view v-if="loading && page === 1" class="loading-wrapper">
        <wd-loading size="60rpx" color="#0078D4" />
        <text class="loading-text">加载中...</text>
      </view>
      
      <!-- 客户列表 -->
      <scroll-view 
        v-else-if="customerList.length > 0"
        class="customer-scroll"
        scroll-y
        :refresher-enabled="true"
        :refresher-triggered="refreshing"
        @refresherrefresh="handlePullRefresh"
        @scrolltolower="handleLoadMore"
      >
        <view class="customer-list">
          <view 
            v-for="customer in customerList" 
            :key="customer.id"
            class="customer-card"
            @click="handleCustomerClick(customer)"
          >
            <view class="card-header">
              <view class="customer-avatar">
                <image 
                  v-if="customer.customer_avatar" 
                  class="avatar-image" 
                  :src="getImageUrl(customer.customer_avatar)"
                  mode="aspectFill"
                />
                <text v-else class="avatar-text">{{ customer.customer_name?.charAt(0) || '?' }}</text>
              </view>
              <view class="customer-info">
                <view class="customer-name-row">
                  <text class="customer-name">{{ customer.customer_name }}</text>
                  <view class="customer-tags">
                    <wd-tag 
                      :type="customer.gender === '男' ? 'primary' : 'danger'" 
                      size="small"
                      custom-class="gender-tag"
                    >
                      {{ customer.gender }}
                    </wd-tag>
                    <wd-tag type="info" size="small" custom-class="age-tag">
                      {{ customer.age }}岁
                    </wd-tag>
                  </view>
                </view>
                <text class="customer-phone">{{ customer.customer_phone }}</text>
              </view>
            </view>
            
            <view class="card-body">
              <wd-cell-group border>
                <wd-cell 
                  title="档案编号" 
                  :value="customer.profile_number"
                  icon="list"
                />
                <wd-cell 
                  title="来源渠道" 
                  :value="customer.source_channel"
                  icon="link"
                />
                <wd-cell 
                  title="登记日期" 
                  :value="formatDate(customer.registration_date)"
                  icon="calendar"
                />
              </wd-cell-group>
            </view>
            
            <view class="card-footer">
              <wd-button 
                type="primary" 
                size="small" 
                plain
                custom-class="action-btn"
                @click.stop="handleCustomerClick(customer)"
              >
                查看详情
              </wd-button>
            </view>
          </view>
        </view>
        
        <!-- 加载更多提示 -->
        <view class="load-more">
          <text v-if="loadingMore" class="load-more-text">加载中...</text>
          <text v-else-if="hasMore" class="load-more-text">上拉加载更多</text>
          <text v-else class="load-more-text">没有更多了</text>
        </view>
      </scroll-view>
      
      <!-- 空状态 -->
      <view v-else class="empty-wrapper">
        <wd-status-tip 
          image="content" 
          tip="暂无客户"
        >
          <template #tip>
            <text class="empty-tip">{{ searchKeyword ? '未找到匹配的客户' : '当前门店还没有建档客户' }}</text>
          </template>
        </wd-status-tip>
      </view>
    </view>
    
    <!-- 客户详情弹窗 -->
    <wd-popup 
      v-model="detailModalVisible" 
      position="center"
      :close-on-click-modal="false"
      custom-style="width: 95%; max-width: 700rpx; max-height: 90vh; border-radius: 16rpx;"
    >
      <view class="modal-content detail-modal">
        <view class="modal-header">
          <text class="modal-title">{{ isEditing ? '编辑客户档案' : '客户详情' }}</text>
          <wd-icon name="close" size="40rpx" color="#8F959E" @click="closeDetailModal" />
        </view>
        
        <scroll-view class="modal-body detail-body" scroll-y>
          <template v-if="!isEditing">
            <!-- 查看模式 -->
            <view class="profile-view">
              <view class="profile-avatar-section">
                <view class="profile-avatar">
                  <image 
                    v-if="selectedCustomer?.customer_avatar" 
                    class="avatar-image-large" 
                    :src="getImageUrl(selectedCustomer.customer_avatar)"
                    mode="aspectFill"
                  />
                  <text v-else class="avatar-text-large">{{ selectedCustomer?.customer_name?.charAt(0) || '?' }}</text>
                </view>
              </view>
              
              <wd-cell-group border>
                <wd-cell title="档案编号" :value="selectedCustomer?.profile_number" />
                <wd-cell title="客户姓名" :value="selectedCustomer?.customer_name" />
                <wd-cell title="手机号" :value="selectedCustomer?.customer_phone" />
                <wd-cell title="性别" :value="selectedCustomer?.gender" />
                <wd-cell title="年龄" :value="selectedCustomer?.age + ' 岁'" />
                <wd-cell title="出生日期" :value="selectedCustomer?.birth_date" />
                <wd-cell title="来源渠道" :value="selectedCustomer?.source_channel" />
                <wd-cell v-if="selectedCustomer?.email" title="电子邮箱" :value="selectedCustomer?.email" />
                <wd-cell v-if="selectedCustomer?.home_address" title="家庭住址" :value="selectedCustomer?.home_address" />
                <wd-cell v-if="selectedCustomer?.medical_history" title="就诊情况" :value="selectedCustomer?.medical_history" />
                <wd-cell title="登记日期" :value="formatDateTime(selectedCustomer?.registration_date)" />
              </wd-cell-group>
            </view>
          </template>
          
          <template v-else>
            <!-- 编辑模式 -->
            <CustomerProfileForm 
              ref="editFormRef"
              :initial-data="selectedCustomer"
              :phone-disabled="false"
            />
          </template>
        </scroll-view>
        
        <view class="modal-footer">
          <template v-if="!isEditing">
            <wd-button plain custom-class="modal-btn" @click="closeDetailModal">关闭</wd-button>
            <wd-button type="primary" custom-class="modal-btn" @click="startEditing">编辑</wd-button>
          </template>
          <template v-else>
            <wd-button plain custom-class="modal-btn" @click="cancelEditing">取消</wd-button>
            <wd-button 
              type="primary" 
              custom-class="modal-btn"
              :loading="saving"
              @click="handleSaveProfile"
            >
              保存
            </wd-button>
          </template>
        </view>
      </view>
    </wd-popup>
    
    <!-- 底部导航栏 -->
    <CustomTabBar :active="2" />
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getCustomerList, getCustomerDetail, updateCustomerProfile } from '@/api/customerProfile'
import { getImageUrl } from '@/utils/request'
import CustomTabBar from '@/components/CustomTabBar/index.vue'
import CustomerProfileForm from '@/components/CustomerProfileForm/index.vue'
import { useToast } from 'wot-design-uni'

const userStore = useUserStore()
const toast = useToast()

// 门店信息
const storeName = computed(() => userStore.storeName || '门店')
const storeId = computed(() => userStore.userInfo?.store_id)

// 列表数据
const customerList = ref([])
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const loadingMore = ref(false)
const refreshing = ref(false)

// 搜索关键词
const searchKeyword = ref('')
let searchTimer = null

// 详情弹窗
const detailModalVisible = ref(false)
const selectedCustomer = ref(null)
const isEditing = ref(false)
const editFormRef = ref(null)
const saving = ref(false)

// 是否还有更多数据
const hasMore = computed(() => {
  return customerList.value.length < total.value
})

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// 格式化日期时间
const formatDateTime = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 加载客户列表
const loadCustomerList = async (isLoadMore = false) => {
  if (!storeId.value) {
    toast.warning('未获取到门店信息')
    return
  }
  
  try {
    if (isLoadMore) {
      loadingMore.value = true
    } else {
      loading.value = true
    }
    
    const res = await getCustomerList({
      page: page.value,
      pageSize: pageSize.value,
      search: searchKeyword.value,
      storeId: storeId.value
    })
    
    if (res.success && res.data) {
      const newList = res.data.list || []
      
      if (isLoadMore) {
        customerList.value = [...customerList.value, ...newList]
      } else {
        customerList.value = newList
      }
      
      total.value = res.data.total || 0
    } else {
      toast.error(res.message || '加载失败')
    }
  } catch (err) {
    console.error('加载客户列表失败:', err)
    toast.error(err?.message || '加载失败')
  } finally {
    loading.value = false
    loadingMore.value = false
    refreshing.value = false
  }
}

// 刷新
const handleRefresh = () => {
  page.value = 1
  loadCustomerList()
}

// 下拉刷新
const handlePullRefresh = () => {
  refreshing.value = true
  page.value = 1
  loadCustomerList()
}

// 上拉加载更多
const handleLoadMore = () => {
  if (loadingMore.value || !hasMore.value) return
  page.value++
  loadCustomerList(true)
}

// 搜索输入处理（防抖）
const handleSearchInput = () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    page.value = 1
    loadCustomerList()
  }, 500)
}

// 清空搜索
const handleClearSearch = () => {
  searchKeyword.value = ''
  page.value = 1
  loadCustomerList()
}

// 点击客户卡片（查看详情）
const handleCustomerClick = async (customer) => {
  try {
    toast.loading('加载中...')
    const res = await getCustomerDetail(customer.id)
    toast.close()
    
    if (res.success && res.data) {
      selectedCustomer.value = res.data
      isEditing.value = false
      detailModalVisible.value = true
    } else {
      toast.error(res.message || '获取详情失败')
    }
  } catch (err) {
    toast.close()
    console.error('获取客户详情失败:', err)
    toast.error(err?.message || '获取详情失败')
  }
}

// 关闭详情弹窗
const closeDetailModal = () => {
  detailModalVisible.value = false
  selectedCustomer.value = null
  isEditing.value = false
}

// 开始编辑
const startEditing = () => {
  isEditing.value = true
}

// 取消编辑
const cancelEditing = () => {
  isEditing.value = false
}

// 保存档案
const handleSaveProfile = async () => {
  if (!editFormRef.value || !selectedCustomer.value) return
  
  const errors = editFormRef.value.validate()
  if (errors.length > 0) {
    toast.warning(errors[0])
    return
  }
  
  try {
    saving.value = true
    toast.loading('保存中...')
    
    const formData = editFormRef.value.getFormData()
    
    const res = await updateCustomerProfile(selectedCustomer.value.id, {
      customer_avatar: formData.customer_avatar || '',
      customer_phone: formData.customer_phone,
      customer_name: formData.customer_name,
      birth_date: formData.birth_date,
      gender: formData.gender,
      email: formData.email || '',
      home_address: formData.home_address || '',
      source_channel: formData.source_channel,
      medical_history: formData.medical_history || ''
    })
    
    toast.close()
    
    if (res.success) {
      toast.success('保存成功')
      closeDetailModal()
      loadCustomerList()
    } else {
      toast.error(res.message || '保存失败')
    }
  } catch (err) {
    toast.close()
    console.error('保存失败:', err)
    toast.error(err?.message || '保存失败')
  } finally {
    saving.value = false
  }
}

// 页面加载时
onMounted(() => {
  if (userStore.isReceptionist && !userStore.storeInfo) {
    userStore.fetchStoreInfo().then(() => {
      loadCustomerList()
    })
  } else {
    loadCustomerList()
  }
})
</script>

<style lang="scss" scoped>
@import '@/styles/theme.scss';
@import '@/styles/variables.scss';

.page-container {
  min-height: 100vh;
  background: $bg-page;
  padding-bottom: calc(#{$tabbar-height} + #{$safe-area-bottom});
  display: flex;
  flex-direction: column;
}

:deep(.navbar-custom) {
  .wd-navbar__title {
    color: #fff !important;
  }
}

.navbar-store {
  display: flex;
  align-items: center;
  gap: $gap-xs;
}

.store-name {
  font-size: $font-size-sm;
  color: #fff;
  max-width: 160rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.navbar-action {
  padding: $gap-sm;
}

// 搜索区域
.search-section {
  background: $bg-primary;
  padding: $gap-md $page-padding;
  border-bottom: 1rpx solid $border-light;
}

.page-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

// 加载状态
.loading-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx $page-padding;
  gap: $gap-md;
}

.loading-text {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

// 客户列表
.customer-scroll {
  flex: 1;
  height: 0;
}

.customer-list {
  padding: $page-padding;
  display: flex;
  flex-direction: column;
  gap: $card-margin;
}

.customer-card {
  background: $bg-primary;
  border-radius: $card-radius;
  overflow: hidden;
  box-shadow: $shadow-md;
}

.card-header {
  display: flex;
  align-items: center;
  padding: $card-padding;
  border-bottom: 1rpx solid $border-light;
}

.customer-avatar {
  width: $avatar-lg;
  height: $avatar-lg;
  background: linear-gradient(135deg, $color-primary 0%, $color-accent 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: $gap-md;
  flex-shrink: 0;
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
  min-width: 0;
}

.customer-name-row {
  display: flex;
  align-items: center;
  gap: $gap-sm;
  margin-bottom: $gap-xs;
}

.customer-name {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.customer-tags {
  display: flex;
  gap: $gap-xs;
}

:deep(.gender-tag),
:deep(.age-tag) {
  border-radius: $radius-sm !important;
}

.customer-phone {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

.card-body {
  :deep(.wd-cell-group) {
    margin: 0;
  }
  
  :deep(.wd-cell) {
    padding: $gap-md $card-padding;
  }
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  padding: $gap-md $card-padding;
  border-top: 1rpx solid $border-light;
}

:deep(.action-btn) {
  border-radius: $radius-sm !important;
}

.load-more {
  padding: $gap-lg;
  text-align: center;
}

.load-more-text {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

// 空状态
.empty-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $page-padding;
}

.empty-tip {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

// 弹窗样式
.modal-content {
  background: $bg-primary;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $gap-md $card-padding;
  border-bottom: 1rpx solid $border-light;
}

.modal-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.modal-body {
  padding: $gap-md 0;
}

.modal-footer {
  display: flex;
  gap: $gap-md;
  padding: $gap-md $card-padding;
  border-top: 1rpx solid $border-light;
}

:deep(.modal-btn) {
  flex: 1;
  border-radius: $radius-sm !important;
}

// 详情弹窗
.detail-modal {
  display: flex;
  flex-direction: column;
  max-height: 85vh;
}

.detail-body {
  flex: 1;
  overflow-y: auto;
}

// 查看模式
.profile-view {
  padding: 0 $gap-md;
}

.profile-avatar-section {
  display: flex;
  justify-content: center;
  padding: $gap-lg 0;
}

.profile-avatar {
  width: 160rpx;
  height: 160rpx;
  background: linear-gradient(135deg, $color-primary 0%, $color-accent 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.avatar-image-large {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
}

.avatar-text-large {
  font-size: 64rpx;
  font-weight: $font-weight-bold;
  color: $text-white;
}
</style>
