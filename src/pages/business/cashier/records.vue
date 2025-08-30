<template>
  <view class="records-container">
    <!-- 筛选区域 -->
    <view class="filter-section">
      <view class="date-filter">
        <picker mode="date" :value="startDate" @change="onStartDateChange">
          <view class="picker-item">
            <text>{{ startDate || '开始日期' }}</text>
          </view>
        </picker>
        <text class="date-separator">至</text>
        <picker mode="date" :value="endDate" @change="onEndDateChange">
          <view class="picker-item">
            <text>{{ endDate || '结束日期' }}</text>
          </view>
        </picker>
      </view>
      
      <view class="status-filter">
        <view 
          v-for="(item, index) in statusOptions" 
          :key="index"
          class="status-item" 
          :class="{active: selectedStatus === item.value}"
          @click="selectStatus(item.value)"
        >
          <text>{{ item.label }}</text>
        </view>
      </view>
    </view>
    
    <!-- 统计信息 -->
    <view class="statistics-section">
      <view class="stat-item">
        <text class="stat-label">总收款笔数</text>
        <text class="stat-value">{{ statistics.totalCount }}</text>
      </view>
      <view class="stat-item">
        <text class="stat-label">总收款金额</text>
        <text class="stat-value">¥{{ statistics.totalAmount.toFixed(2) }}</text>
      </view>
    </view>
    
    <!-- 收款记录列表 -->
    <view class="records-list" v-if="records.length > 0">
      <view 
        class="record-item" 
        v-for="(record, index) in records" 
        :key="index"
        @click="viewRecordDetail(record.id)"
      >
        <view class="record-header">
          <text class="record-id">订单号: {{ record.id }}</text>
          <text class="record-status" :class="record.status">{{ getStatusText(record.status) }}</text>
        </view>
        
        <view class="record-body">
          <view class="record-info">
            <text class="record-date">{{ record.date }}</text>
            <text class="record-time">{{ record.time }}</text>
          </view>
          <text class="record-amount">¥{{ record.amount.toFixed(2) }}</text>
        </view>
        
        <view class="record-footer">
          <text class="payment-method">{{ record.paymentMethod }}</text>
        </view>
      </view>
    </view>
    
    <!-- 空状态 -->
    <view class="empty-records" v-else>
      <image class="empty-icon" src="/static/empty.png" mode="aspectFit"></image>
      <text class="empty-text">暂无收款记录</text>
    </view>
    
    <!-- 加载更多 -->
    <view class="load-more" v-if="records.length > 0 && hasMore">
      <text @click="loadMore">加载更多</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import type { UserInfo } from '@/utils/user';
import { UserRole, getUserInfo, isLoggedIn } from '@/utils/user';

// 用户信息
const userInfo = ref<UserInfo>(getUserInfo());

// 日期筛选
const startDate = ref('');
const endDate = ref('');

// 状态筛选
const selectedStatus = ref('all');
const statusOptions = [
  { label: '全部', value: 'all' },
  { label: '支付成功', value: 'success' },
  { label: '待支付', value: 'pending' },
  { label: '支付失败', value: 'failed' }
];

// 统计信息
const statistics = reactive({
  totalCount: 0,
  totalAmount: 0
});

// 收款记录
const records = ref<any[]>([]);
const hasMore = ref(true);
const currentPage = ref(1);
const pageSize = 10;

// 页面加载时检查登录状态和角色
onMounted(() => {
  checkLoginAndRole();
  // 初始化日期为当前月份的第一天到今天
  initDateRange();
  // 获取收款记录
  getRecords();
});

// 检查登录状态和角色权限
const checkLoginAndRole = () => {
  if (!isLoggedIn()) {
    uni.showToast({
      title: '请先登录',
      icon: 'none'
    });
    uni.navigateTo({ url: '/pages/login/login' });
    return;
  }
  
  // 检查是否为B端收银员角色
  if (userInfo.value.role !== UserRole['BCashier']) {
    uni.showToast({
      title: '无权限访问此页面',
      icon: 'none'
    });
    uni.switchTab({ url: '/pages/index/index' });
  }
};

// 初始化日期范围
const initDateRange = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  
  // 当月第一天
  const firstDay = new Date(year, month, 1);
  startDate.value = formatDate(firstDay);
  
  // 今天
  endDate.value = formatDate(now);
};

// 格式化日期
const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 获取收款记录
const getRecords = () => {
  uni.showLoading({ title: '加载中...' });
  
  // 实际项目中应从API获取收款记录
  // 这里使用模拟数据
  setTimeout(() => {
    const mockRecords = [
      { 
        id: 'P001', 
        date: '2023-06-15', 
        time: '10:25', 
        amount: 25.00, 
        status: 'success',
        paymentMethod: '微信支付'
      },
      { 
        id: 'P002', 
        date: '2023-06-15', 
        time: '11:40', 
        amount: 68.50, 
        status: 'success',
        paymentMethod: '支付宝'
      },
      { 
        id: 'P003', 
        date: '2023-06-15', 
        time: '14:15', 
        amount: 199.00, 
        status: 'pending',
        paymentMethod: '微信支付'
      },
      { 
        id: 'P004', 
        date: '2023-06-14', 
        time: '09:30', 
        amount: 45.50, 
        status: 'success',
        paymentMethod: '支付宝'
      },
      { 
        id: 'P005', 
        date: '2023-06-14', 
        time: '16:20', 
        amount: 120.00, 
        status: 'failed',
        paymentMethod: '微信支付'
      }
    ];
    
    // 根据筛选条件过滤记录
    const filteredRecords = mockRecords.filter(record => {
      // 日期筛选
      if (startDate.value && record.date < startDate.value) return false;
      if (endDate.value && record.date > endDate.value) return false;
      
      // 状态筛选
      if (selectedStatus.value !== 'all' && record.status !== selectedStatus.value) return false;
      
      return true;
    });
    
    records.value = filteredRecords;
    hasMore.value = false; // 模拟数据没有更多了
    
    // 计算统计信息
    calculateStatistics();
    
    uni.hideLoading();
  }, 1000);
};

// 计算统计信息
const calculateStatistics = () => {
  statistics.totalCount = records.value.length;
  statistics.totalAmount = records.value.reduce((sum, record) => {
    return record.status === 'success' ? sum + record.amount : sum;
  }, 0);
};

// 开始日期变化
const onStartDateChange = (e: any) => {
  startDate.value = e.detail.value;
  currentPage.value = 1;
  getRecords();
};

// 结束日期变化
const onEndDateChange = (e: any) => {
  endDate.value = e.detail.value;
  currentPage.value = 1;
  getRecords();
};

// 选择状态
const selectStatus = (status: string) => {
  selectedStatus.value = status;
  currentPage.value = 1;
  getRecords();
};

// 加载更多
const loadMore = () => {
  if (!hasMore.value) return;
  
  currentPage.value++;
  uni.showLoading({ title: '加载中...' });
  
  // 实际项目中应从API加载更多记录
  // 这里模拟没有更多数据
  setTimeout(() => {
    uni.hideLoading();
    hasMore.value = false;
    
    uni.showToast({
      title: '没有更多数据了',
      icon: 'none'
    });
  }, 1000);
};

// 查看收款记录详情
const viewRecordDetail = (id: string) => {
  uni.navigateTo({
    url: `/pages/business/cashier/record-detail?id=${id}`
  });
};

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'success': '支付成功',
    'pending': '待支付',
    'failed': '支付失败'
  };
  return statusMap[status] || status;
};
</script>

<style>
.records-container {
  padding: 30rpx;
  background-color: #f5f5f5;
  min-height: 100vh;
}

/* 筛选区域 */
.filter-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.date-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30rpx;
}

.picker-item {
  background-color: #f5f5f5;
  padding: 15rpx 30rpx;
  border-radius: 8rpx;
  width: 240rpx;
  text-align: center;
}

.date-separator {
  color: #999;
}

.status-filter {
  display: flex;
  justify-content: space-between;
}

.status-item {
  flex: 1;
  text-align: center;
  padding: 15rpx 0;
  font-size: 28rpx;
  color: #666;
  position: relative;
}

.status-item.active {
  color: #1aad19;
  font-weight: bold;
}

.status-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 4rpx;
  background-color: #1aad19;
  border-radius: 2rpx;
}

/* 统计信息 */
.statistics-section {
  display: flex;
  justify-content: space-between;
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-label {
  font-size: 26rpx;
  color: #999;
  margin-bottom: 10rpx;
  display: block;
}

.stat-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  display: block;
}

/* 收款记录列表 */
.records-list {
  margin-bottom: 30rpx;
}

.record-item {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.record-id {
  font-size: 26rpx;
  color: #666;
}

.record-status {
  font-size: 24rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
}

.record-status.success {
  background-color: #e8f5e9;
  color: #1aad19;
}

.record-status.pending {
  background-color: #fff8e1;
  color: #ffa000;
}

.record-status.failed {
  background-color: #ffebee;
  color: #f44336;
}

.record-body {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.record-info {
  display: flex;
  flex-direction: column;
}

.record-date {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 10rpx;
}

.record-time {
  font-size: 24rpx;
  color: #999;
}

.record-amount {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.record-footer {
  border-top: 1px solid #f0f0f0;
  padding-top: 20rpx;
}

.payment-method {
  font-size: 24rpx;
  color: #999;
}

/* 空状态 */
.empty-records {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;
  background-color: #ffffff;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.empty-icon {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

/* 加载更多 */
.load-more {
  text-align: center;
  padding: 30rpx 0;
  color: #1aad19;
  font-size: 28rpx;
}
</style>