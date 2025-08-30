<template>
  <view class="collect-container">
    <!-- 收款码展示区域 -->
    <view class="qrcode-section">
      <view class="qrcode-header">
        <text class="title">收款码</text>
        <text class="subtitle">顾客扫描下方二维码完成支付</text>
      </view>
      
      <view class="qrcode-wrapper">
        <image class="qrcode" src="/static/qrcode-placeholder.svg" mode="aspectFit"></image>
        <view class="merchant-info">
          <text class="merchant-name">{{ merchantInfo.name }}</text>
          <text class="cashier-name">收银员: {{ userInfo.phone }}</text>
        </view>
      </view>
      
      <view class="qrcode-actions">
        <button class="action-btn refresh" @click="refreshQRCode">刷新</button>
        <button class="action-btn save" @click="saveQRCode">保存图片</button>
      </view>
    </view>
    
    <!-- 收款金额输入 -->
    <view class="amount-section">
      <text class="section-title">指定收款金额</text>
      <view class="amount-input-wrapper">
        <text class="currency">¥</text>
        <input 
          class="amount-input" 
          type="digit" 
          v-model="amount" 
          placeholder="请输入收款金额" 
          @input="validateAmount"
        />
      </view>
      <button class="generate-btn" @click="generateQRCode" :disabled="!isValidAmount">生成收款码</button>
    </view>
    
    <!-- 收款记录 -->
    <view class="records-section">
      <view class="section-header">
        <text class="section-title">今日收款记录</text>
        <text class="view-all" @click="viewAllRecords">查看全部 ></text>
      </view>
      
      <view class="records-list" v-if="todayRecords.length > 0">
        <view 
          class="record-item" 
          v-for="(record, index) in todayRecords" 
          :key="index"
          @click="viewRecordDetail(record.id)"
        >
          <view class="record-info">
            <text class="record-time">{{ record.time }}</text>
            <text class="record-status" :class="record.status">{{ getStatusText(record.status) }}</text>
          </view>
          <text class="record-amount">¥{{ record.amount.toFixed(2) }}</text>
        </view>
      </view>
      
      <view class="empty-records" v-else>
        <image class="empty-icon" src="/static/empty.png" mode="aspectFit"></image>
        <text class="empty-text">暂无收款记录</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import type { UserInfo } from '@/utils/user';
import { UserRole, getUserInfo, isLoggedIn } from '@/utils/user';

// 用户信息
const userInfo = ref<UserInfo>(getUserInfo());

// 商家信息
const merchantInfo = ref({
  name: '示例商家名称',
  id: 'M123456'
});

// 收款金额
const amount = ref('');
const isValidAmount = computed(() => {
  const value = parseFloat(amount.value);
  return !isNaN(value) && value > 0 && value <= 50000;
});

// 今日收款记录
const todayRecords = ref([
  { id: 'P001', time: '10:25', amount: 25.00, status: 'success' },
  { id: 'P002', time: '11:40', amount: 68.50, status: 'success' },
  { id: 'P003', time: '14:15', amount: 199.00, status: 'pending' }
]);

// 页面加载时检查登录状态和角色
onMounted(() => {
  checkLoginAndRole();
  // 获取商家信息和今日收款记录
  getMerchantInfo();
  getTodayRecords();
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

// 获取商家信息
const getMerchantInfo = () => {
  // 实际项目中应从API获取商家信息
  // 这里使用模拟数据
  merchantInfo.value = {
    name: '示例商家名称',
    id: 'M123456'
  };
};

// 获取今日收款记录
const getTodayRecords = () => {
  // 实际项目中应从API获取收款记录
  // 这里使用模拟数据
  todayRecords.value = [
    { id: 'P001', time: '10:25', amount: 25.00, status: 'success' },
    { id: 'P002', time: '11:40', amount: 68.50, status: 'success' },
    { id: 'P003', time: '14:15', amount: 199.00, status: 'pending' }
  ];
};

// 验证金额
const validateAmount = () => {
  // 限制输入两位小数
  if (amount.value.includes('.')) {
    const parts = amount.value.split('.');
    if (parts[1].length > 2) {
      amount.value = parts[0] + '.' + parts[1].substring(0, 2);
    }
  }
};

// 生成收款码
const generateQRCode = () => {
  if (!isValidAmount.value) {
    uni.showToast({
      title: '请输入有效金额',
      icon: 'none'
    });
    return;
  }
  
  uni.showLoading({ title: '生成中...' });
  
  // 实际项目中应调用API生成收款码
  setTimeout(() => {
    uni.hideLoading();
    uni.showToast({
      title: '收款码已生成',
      icon: 'success'
    });
  }, 1000);
};

// 刷新收款码
const refreshQRCode = () => {
  uni.showLoading({ title: '刷新中...' });
  
  // 实际项目中应调用API刷新收款码
  setTimeout(() => {
    uni.hideLoading();
    uni.showToast({
      title: '收款码已刷新',
      icon: 'success'
    });
  }, 1000);
};

// 保存收款码图片
const saveQRCode = () => {
  uni.showLoading({ title: '保存中...' });
  
  // 实际项目中应调用API保存图片
  setTimeout(() => {
    uni.hideLoading();
    uni.showToast({
      title: '图片已保存到相册',
      icon: 'success'
    });
  }, 1000);
};

// 查看所有收款记录
const viewAllRecords = () => {
  uni.navigateTo({
    url: '/pages/business/cashier/records'
  });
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
.collect-container {
  padding: 30rpx;
  background-color: #f5f5f5;
  min-height: 100vh;
}

/* 收款码区域 */
.qrcode-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.qrcode-header {
  text-align: center;
  margin-bottom: 30rpx;
}

.qrcode-header .title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  display: block;
}

.qrcode-header .subtitle {
  font-size: 26rpx;
  color: #999;
  margin-top: 10rpx;
  display: block;
}

.qrcode-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 30rpx;
}

.qrcode {
  width: 400rpx;
  height: 400rpx;
  margin-bottom: 20rpx;
}

.merchant-info {
  text-align: center;
}

.merchant-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  display: block;
}

.cashier-name {
  font-size: 26rpx;
  color: #666;
  margin-top: 10rpx;
  display: block;
}

.qrcode-actions {
  display: flex;
  justify-content: space-around;
  margin-top: 30rpx;
}

.action-btn {
  width: 45%;
  height: 80rpx;
  line-height: 80rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
}

.refresh {
  background-color: #f0f0f0;
  color: #333;
}

.save {
  background-color: #1aad19;
  color: #fff;
}

/* 金额输入区域 */
.amount-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
  display: block;
}

.amount-input-wrapper {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 10rpx;
  margin-bottom: 30rpx;
}

.currency {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-right: 10rpx;
}

.amount-input {
  flex: 1;
  font-size: 40rpx;
  height: 80rpx;
}

.generate-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  background-color: #1aad19;
  color: #fff;
  border-radius: 45rpx;
  font-size: 32rpx;
}

.generate-btn[disabled] {
  background-color: #9ed49d;
  color: rgba(255, 255, 255, 0.8);
}

/* 收款记录区域 */
.records-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.view-all {
  font-size: 26rpx;
  color: #1aad19;
}

.records-list {
  margin-top: 20rpx;
}

.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1px solid #f0f0f0;
}

.record-info {
  display: flex;
  flex-direction: column;
}

.record-time {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 10rpx;
}

.record-status {
  font-size: 24rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
  display: inline-block;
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

.record-amount {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

/* 空状态 */
.empty-records {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx 0;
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
</style>