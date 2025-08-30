<template>
  <view class="container">
    <view class="filter-tabs">
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 'day' }" 
        @click="changeTab('day')"
      >日交易</view>
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 'month' }" 
        @click="changeTab('month')"
      >月交易</view>
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 'year' }" 
        @click="changeTab('year')"
      >年交易</view>
    </view>
    
    <view class="search-box">
      <input type="text" placeholder="搜索商家名称" v-model="searchKeyword" />
    </view>
    
    <view class="transaction-list">
      <view 
        class="transaction-item" 
        v-for="(item, index) in filteredTransactions" 
        :key="index"
        @click="viewMerchantDetail(item)"
      >
        <view class="merchant-info">
          <view class="merchant-logo">
            <text class="logo-text">{{ item.name.substring(0, 1) }}</text>
          </view>
          <view class="merchant-detail">
            <text class="merchant-name">{{ item.name }}</text>
            <text class="merchant-time">{{ item.time }}</text>
          </view>
        </view>
        <view class="transaction-amount">
          <text class="amount">¥ {{ item.amount }}</text>
          <text class="iconfont icon-right">></text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

// 当前激活的标签页
const activeTab = ref('day');

// 搜索关键词
const searchKeyword = ref('');

// 交易数据
const transactions = ref([
  { name: '沃尔玛超市', time: '2023-05-20 10:30', amount: '2150.00' },
  { name: '星巴克咖啡', time: '2023-05-20 14:22', amount: '1850.00' },
  { name: '麦当劳餐厅', time: '2023-05-20 09:15', amount: '3250.00' },
  { name: '优衣库服饰', time: '2023-05-20 16:40', amount: '4120.00' },
  { name: '苹果专卖店', time: '2023-05-20 11:05', amount: '8750.00' },
  { name: '肯德基餐厅', time: '2023-05-20 12:30', amount: '1950.00' },
  { name: '耐克专卖店', time: '2023-05-20 15:45', amount: '3680.00' },
  { name: '华为手机店', time: '2023-05-20 17:20', amount: '5490.00' },
  { name: '无印良品', time: '2023-05-20 13:10', amount: '2340.00' },
  { name: '海底捞火锅', time: '2023-05-20 18:30', amount: '4280.00' }
]);

// 根据搜索关键词过滤交易数据
const filteredTransactions = computed(() => {
  if (!searchKeyword.value) return transactions.value;
  return transactions.value.filter(item => 
    item.name.toLowerCase().includes(searchKeyword.value.toLowerCase())
  );
});

// 切换标签页
const changeTab = (tab: string) => {
  activeTab.value = tab;
  // 这里可以根据不同的标签页加载不同的数据
};

// 查看商家详情
const viewMerchantDetail = (merchant: any) => {
  uni.navigateTo({
    url: `/pages/platform/merchant-detail?name=${merchant.name}`
  });
};
</script>

<style>
.container {
  padding: 20rpx;
}

.filter-tabs {
  display: flex;
  background-color: #ffffff;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  font-size: 28rpx;
  color: #666;
  position: relative;
}

.tab-item.active {
  color: #007aff;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 4rpx;
  background-color: #007aff;
}

.search-box {
  background-color: #f5f5f5;
  border-radius: 30rpx;
  padding: 15rpx 30rpx;
  margin-bottom: 20rpx;
}

.search-box input {
  width: 100%;
  font-size: 28rpx;
}

.transaction-list {
  background-color: #ffffff;
  border-radius: 12rpx;
  overflow: hidden;
}

.transaction-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1px solid #f5f5f5;
}

.transaction-item:last-child {
  border-bottom: none;
}

.merchant-info {
  display: flex;
  align-items: center;
}

.merchant-logo {
  width: 80rpx;
  height: 80rpx;
  background-color: #007aff;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 20rpx;
}

.logo-text {
  color: #ffffff;
  font-size: 32rpx;
  font-weight: bold;
}

.merchant-detail {
  display: flex;
  flex-direction: column;
}

.merchant-name {
  font-size: 28rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.merchant-time {
  font-size: 24rpx;
  color: #999;
}

.transaction-amount {
  display: flex;
  align-items: center;
}

.amount {
  font-size: 32rpx;
  font-weight: bold;
  margin-right: 10rpx;
}

.icon-right {
  font-size: 24rpx;
  color: #999;
}
</style>