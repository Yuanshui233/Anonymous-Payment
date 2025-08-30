<template>
  <view class="staff-container">
    <!-- 员工统计 -->
    <view class="statistics-section">
      <view class="stat-item">
        <text class="stat-value">{{ statistics.totalStaff }}</text>
        <text class="stat-label">员工总数</text>
      </view>
      <view class="stat-item">
        <text class="stat-value">{{ statistics.activeStaff }}</text>
        <text class="stat-label">在职员工</text>
      </view>
      <view class="stat-item">
        <text class="stat-value">{{ statistics.newStaff }}</text>
        <text class="stat-label">本月新增</text>
      </view>
    </view>
    
    <!-- 搜索栏 -->
    <view class="search-section">
      <view class="search-box">
        <text class="search-icon">🔍</text>
        <input 
          class="search-input" 
          type="text" 
          v-model="searchKeyword" 
          placeholder="搜索员工姓名或手机号" 
          confirm-type="search"
          @confirm="searchStaff"
        />
        <text class="clear-icon" v-if="searchKeyword" @click="clearSearch">×</text>
      </view>
    </view>
    
    <!-- 员工列表 -->
    <view class="staff-list" v-if="staffList.length > 0">
      <view 
        class="staff-item" 
        v-for="(staff, index) in staffList" 
        :key="index"
        @click="viewStaffDetail(staff.id)"
      >
        <view class="staff-avatar">
          <image class="avatar" :src="staff.avatar || '/static/avatar.png'" mode="aspectFill"></image>
          <view class="staff-status" :class="{'active': staff.status === 'active'}"></view>
        </view>
        
        <view class="staff-info">
          <view class="staff-name-row">
            <text class="staff-name">{{ staff.name }}</text>
            <text class="staff-role">{{ staff.role }}</text>
          </view>
          <text class="staff-phone">{{ staff.phone }}</text>
          <view class="staff-stats">
            <text class="staff-stat">今日收款: {{ staff.todayAmount }}元</text>
            <text class="staff-stat">本月订单: {{ staff.monthOrders }}笔</text>
          </view>
        </view>
        
        <text class="arrow">></text>
      </view>
    </view>
    
    <!-- 空状态 -->
    <view class="empty-staff" v-else>
      <image class="empty-icon" src="/static/empty.png" mode="aspectFit"></image>
      <text class="empty-text">{{ searchKeyword ? '未找到相关员工' : '暂无员工数据' }}</text>
    </view>
    
    <!-- 添加员工按钮 -->
    <view class="add-staff-btn" @click="addStaff">
      <text class="add-icon">+</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { UserRole, type UserInfo, getUserInfo, isLoggedIn } from '@/utils/user';

// 用户信息
const userInfo = ref<UserInfo>(getUserInfo());

// 搜索关键词
const searchKeyword = ref('');

// 员工统计
const statistics = reactive({
  totalStaff: 0,
  activeStaff: 0,
  newStaff: 0
});

// 员工列表
const allStaffList = ref<any[]>([]);
const staffList = computed(() => {
  if (!searchKeyword.value) return allStaffList.value;
  
  return allStaffList.value.filter(staff => {
    return staff.name.includes(searchKeyword.value) || 
           staff.phone.includes(searchKeyword.value);
  });
});

// 页面加载时检查登录状态和角色
onMounted(() => {
  checkLoginAndRole();
  // 获取员工列表和统计数据
  getStaffList();
  getStatistics();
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
  
  // 检查是否为B端管理员角色
  if (userInfo.value.role !== UserRole['BAdmin']) {
    uni.showToast({
      title: '无权限访问此页面',
      icon: 'none'
    });
    uni.switchTab({ url: '/pages/index/index' });
  }
};

// 获取员工列表
const getStaffList = () => {
  uni.showLoading({ title: '加载中...' });
  
  // 实际项目中应从API获取员工列表
  // 这里使用模拟数据
  setTimeout(() => {
    allStaffList.value = [
      {
        id: 'S001',
        name: '张三',
        phone: '13800138001',
        role: '收银员',
        status: 'active',
        avatar: '',
        todayAmount: 1250.50,
        monthOrders: 45
      },
      {
        id: 'S002',
        name: '李四',
        phone: '13800138002',
        role: '收银员',
        status: 'active',
        avatar: '',
        todayAmount: 980.00,
        monthOrders: 32
      },
      {
        id: 'S003',
        name: '王五',
        phone: '13800138003',
        role: '店长',
        status: 'active',
        avatar: '',
        todayAmount: 2100.50,
        monthOrders: 68
      },
      {
        id: 'S004',
        name: '赵六',
        phone: '13800138004',
        role: '收银员',
        status: 'inactive',
        avatar: '',
        todayAmount: 0,
        monthOrders: 12
      }
    ];
    
    uni.hideLoading();
  }, 1000);
};

// 获取统计数据
const getStatistics = () => {
  // 实际项目中应从API获取统计数据
  // 这里使用模拟数据
  setTimeout(() => {
    statistics.totalStaff = 4;
    statistics.activeStaff = 3;
    statistics.newStaff = 1;
  }, 1000);
};

// 搜索员工
const searchStaff = () => {
  // 搜索逻辑已通过计算属性实现
  uni.showToast({
    title: '搜索完成',
    icon: 'success'
  });
};

// 清除搜索
const clearSearch = () => {
  searchKeyword.value = '';
};

// 查看员工详情
const viewStaffDetail = (id: string) => {
  uni.navigateTo({
    url: `/pages/business/admin/staff-detail?id=${id}`
  });
};

// 添加员工
const addStaff = () => {
  uni.navigateTo({
    url: '/pages/business/admin/staff-add'
  });
};
</script>

<style>
.staff-container {
  padding: 30rpx;
  background-color: #f5f5f5;
  min-height: 100vh;
  position: relative;
}

/* 统计区域 */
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
  position: relative;
}

.stat-item:not(:last-child)::after {
  content: '';
  position: absolute;
  right: 0;
  top: 20%;
  height: 60%;
  width: 1px;
  background-color: #f0f0f0;
}

.stat-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 10rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
}

/* 搜索栏 */
.search-section {
  margin-bottom: 30rpx;
}

.search-box {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  border-radius: 40rpx;
  padding: 15rpx 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.search-icon {
  margin-right: 15rpx;
  color: #999;
}

.search-input {
  flex: 1;
  height: 60rpx;
  font-size: 28rpx;
}

.clear-icon {
  font-size: 40rpx;
  color: #999;
  padding: 0 10rpx;
}

/* 员工列表 */
.staff-list {
  margin-bottom: 120rpx; /* 为底部添加按钮留出空间 */
}

.staff-item {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.staff-avatar {
  position: relative;
  margin-right: 30rpx;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background-color: #f0f0f0;
}

.staff-status {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background-color: #999;
  border: 2px solid #fff;
}

.staff-status.active {
  background-color: #1aad19;
}

.staff-info {
  flex: 1;
}

.staff-name-row {
  display: flex;
  align-items: center;
  margin-bottom: 10rpx;
}

.staff-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-right: 15rpx;
}

.staff-role {
  font-size: 24rpx;
  color: #1aad19;
  background-color: #e8f5e9;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
}

.staff-phone {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.staff-stats {
  display: flex;
  font-size: 24rpx;
  color: #999;
}

.staff-stat {
  margin-right: 20rpx;
}

.arrow {
  font-size: 36rpx;
  color: #ccc;
}

/* 空状态 */
.empty-staff {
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

/* 添加员工按钮 */
.add-staff-btn {
  position: fixed;
  right: 40rpx;
  bottom: 40rpx;
  width: 100rpx;
  height: 100rpx;
  background-color: #1aad19;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 20rpx rgba(26, 173, 25, 0.3);
  z-index: 100;
}

.add-icon {
  font-size: 60rpx;
  color: #fff;
  line-height: 1;
}
</style>