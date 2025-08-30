<template>
  <view class="enterprise-entry">
    <view class="header">
      <view class="title">企业入驻管理</view>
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
      <!-- 企业列表 -->
      <view v-if="filteredEnterprises.length > 0" class="enterprise-list">
        <view 
          v-for="(item, index) in filteredEnterprises" 
          :key="index"
          class="enterprise-item"
          @click="viewEnterpriseDetail(item.id)"
        >
          <view class="enterprise-info">
            <view class="enterprise-name">{{ item.name }}</view>
            <view class="enterprise-type">{{ item.type }}</view>
            <view class="enterprise-contact">联系人: {{ item.contactPerson }} {{ item.contactPhone }}</view>
          </view>
          <view :class="['enterprise-status', 'status-' + item.status]">
            {{ getStatusText(item.status) }}
          </view>
          <view class="enterprise-time">申请时间: {{ item.applyTime }}</view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view v-else class="empty-state">
        <image src="/static/empty.png" mode="aspectFit" class="empty-image"></image>
        <view class="empty-text">暂无{{ getStatusText(currentStatus) }}企业</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app'
import { UserRole, isLoggedIn, getUserInfo } from '@/utils/user';

// 企业状态过滤器
const statusFilters = [
  { label: '全部', value: 'all' },
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '已拒绝', value: 'rejected' }
];

const currentStatus = ref('all');

// 企业列表数据
const enterprises = ref([
  {
    id: 1,
    name: '深圳市科技有限公司',
    type: '科技/互联网',
    contactPerson: '张总',
    contactPhone: '13800138000',
    status: 'pending',
    applyTime: '2023-06-01 10:30'
  },
  {
    id: 2,
    name: '广州餐饮管理有限公司',
    type: '餐饮/服务',
    contactPerson: '李总',
    contactPhone: '13900139000',
    status: 'approved',
    applyTime: '2023-05-28 14:20'
  },
  {
    id: 3,
    name: '北京教育科技有限公司',
    type: '教育/培训',
    contactPerson: '王总',
    contactPhone: '13700137000',
    status: 'rejected',
    applyTime: '2023-05-25 09:15'
  },
  {
    id: 4,
    name: '上海医疗器械有限公司',
    type: '医疗/健康',
    contactPerson: '刘总',
    contactPhone: '13600136000',
    status: 'pending',
    applyTime: '2023-06-02 16:40'
  }
]);

// 根据状态过滤企业列表
const filteredEnterprises = computed(() => {
  if (currentStatus.value === 'all') {
    return enterprises.value;
  } else {
    return enterprises.value.filter(item => item.status === currentStatus.value);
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

// 查看企业详情
const viewEnterpriseDetail = (id: number) => {
  uni.navigateTo({
    url: `/pages/platform/enterprise-detail?id=${id}`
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
.enterprise-entry {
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

.enterprise-list {
  margin-top: 20rpx;
}

.enterprise-item {
  background-color: #fff;
  border-radius: 10rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.enterprise-name {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.enterprise-type {
  display: inline-block;
  font-size: 24rpx;
  color: #666;
  background-color: #f5f5f5;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  margin-bottom: 10rpx;
}

.enterprise-contact {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.enterprise-status {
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

.enterprise-time {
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
</style>