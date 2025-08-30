<template>
  <view class="merchant-expansion">
    <view class="header">
      <view class="title">商家拓展</view>
      <view class="filter">
        <view 
          v-for="(item, index) in statusFilters" 
          :key="index"
          :class="['filter-item', currentStatus === item.value ? 'active' : '']"
          @click="changeStatus(item.value)"
        >
          {{ item.label }}
        </view>
      </view>
    </view>
    
    <view class="content">
      <!-- 商家列表 -->
      <view v-if="filteredMerchants.length > 0" class="merchant-list">
        <view 
          v-for="(item, index) in filteredMerchants" 
          :key="index"
          class="merchant-item"
          @click="viewMerchantDetail(item.id)"
        >
          <view class="merchant-info">
            <view class="merchant-name">{{ item.name }}</view>
            <view class="merchant-address">{{ item.address }}</view>
            <view class="merchant-contact">联系人: {{ item.contactPerson }} {{ item.contactPhone }}</view>
          </view>
          <view :class="['merchant-status', 'status-' + item.status]">
            {{ getStatusText(item.status) }}
          </view>
          <view class="merchant-time">申请时间: {{ item.applyTime }}</view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view v-else class="empty-state">
        <image src="/static/empty.png" mode="aspectFit" class="empty-image"></image>
        <view class="empty-text">暂无{{ getStatusText(currentStatus) }}商家</view>
      </view>
    </view>
    
    <!-- 添加新商家按钮 -->
    <view class="add-merchant" @click="addNewMerchant">
      <text class="add-icon">+</text>
      <text>新增商家</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app'
import { UserRole, isLoggedIn, getUserInfo } from '@/utils/user';

// 商家状态过滤器
const statusFilters = [
  { label: '全部', value: 'all' },
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '已拒绝', value: 'rejected' }
];

const currentStatus = ref('all');

// 商家列表数据
const merchants = ref([
  {
    id: 1,
    name: '星巴克咖啡（科技园店）',
    address: '深圳市南山区科技园南区8栋101',
    contactPerson: '张经理',
    contactPhone: '13800138000',
    status: 'pending',
    applyTime: '2023-06-01 10:30'
  },
  {
    id: 2,
    name: '麦当劳（世界之窗店）',
    address: '深圳市南山区世界之窗商业街A1-01',
    contactPerson: '李经理',
    contactPhone: '13900139000',
    status: 'approved',
    applyTime: '2023-05-28 14:20'
  },
  {
    id: 3,
    name: '优衣库（海岸城店）',
    address: '深圳市南山区海岸城购物中心2楼2A-12',
    contactPerson: '王经理',
    contactPhone: '13700137000',
    status: 'rejected',
    applyTime: '2023-05-25 09:15'
  },
  {
    id: 4,
    name: '喜茶（万象天地店）',
    address: '深圳市南山区万象天地购物中心L1-18',
    contactPerson: '刘经理',
    contactPhone: '13600136000',
    status: 'pending',
    applyTime: '2023-06-02 16:40'
  }
]);

// 根据状态过滤商家列表
const filteredMerchants = computed(() => {
  if (currentStatus.value === 'all') {
    return merchants.value;
  } else {
    return merchants.value.filter(item => item.status === currentStatus.value);
  }
});

// 切换状态过滤器
const changeStatus = (status: string) => {
  currentStatus.value = status;
};

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'all': '全部',
    'pending': '待审核',
    'approved': '已通过',
    'rejected': '已拒绝'
  };
  return statusMap[status] || status;
};

// 查看商家详情
const viewMerchantDetail = (id: number) => {
  uni.navigateTo({
    url: `/pages/platform/merchant-detail?id=${id}`
  });
};

// 添加新商家
const addNewMerchant = () => {
  uni.navigateTo({
    url: '/pages/platform/merchant-add'
  });
};

// 页面加载时检查用户角色
onShow(() => {
  if (!isLoggedIn()) {
    uni.showToast({
      title: '请先登录',
      icon: 'none'
    });
    uni.navigateTo({
      url: '/pages/login/login'
    });
    return;
  }
  
  const userInfo = getUserInfo();
  if (userInfo.role !== UserRole.Platform) {
    uni.showToast({
      title: '无权访问该页面',
      icon: 'none'
    });
    uni.switchTab({
      url: '/pages/index/index'
    });
  }
});
</script>

<style>
.merchant-expansion {
  padding: 20rpx;
}

.header {
  margin-bottom: 20rpx;
}

.title {
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
}

.filter {
  display: flex;
  background-color: #f5f5f5;
  border-radius: 10rpx;
  overflow: hidden;
}

.filter-item {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  font-size: 28rpx;
  color: #666;
}

.filter-item.active {
  background-color: #007aff;
  color: #fff;
}

.merchant-list {
  margin-top: 20rpx;
}

.merchant-item {
  background-color: #fff;
  border-radius: 10rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.merchant-name {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.merchant-address, .merchant-contact {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.merchant-status {
  display: inline-block;
  padding: 6rpx 16rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
  margin: 10rpx 0;
}

.status-pending {
  background-color: #ffecb3;
  color: #ff9800;
}

.status-approved {
  background-color: #e8f5e9;
  color: #4caf50;
}

.status-rejected {
  background-color: #ffebee;
  color: #f44336;
}

.merchant-time {
  font-size: 24rpx;
  color: #999;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-image {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.add-merchant {
  position: fixed;
  right: 40rpx;
  bottom: 100rpx;
  background-color: #007aff;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20rpx 30rpx;
  border-radius: 40rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 122, 255, 0.3);
}

.add-icon {
  font-size: 40rpx;
  margin-right: 10rpx;
}
</style>