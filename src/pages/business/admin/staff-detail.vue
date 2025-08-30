<template>
  <view class="staff-detail-container">
    <!-- 员工基本信息 -->
    <view class="staff-header">
      <image class="staff-avatar" :src="staff.avatar || '/static/avatar.png'" mode="aspectFill"></image>
      <view class="staff-basic-info">
        <view class="staff-name-row">
          <text class="staff-name">{{ staff.name }}</text>
          <view class="staff-status" :class="{'active': staff.status === 'active'}">{{ staff.status === 'active' ? '在职' : '离职' }}</view>
        </view>
        <text class="staff-role">{{ staff.role }}</text>
        <text class="staff-id">员工ID: {{ staff.id }}</text>
      </view>
    </view>
    
    <!-- 员工联系信息 -->
    <view class="info-section">
      <view class="section-title">联系信息</view>
      
      <view class="info-item">
        <text class="info-label">手机号码</text>
        <view class="info-value-action">
          <text class="info-value">{{ staff.phone }}</text>
          <text class="action-text" @click="callPhone">拨打</text>
        </view>
      </view>
      
      <view class="info-item" v-if="staff.email">
        <text class="info-label">电子邮箱</text>
        <text class="info-value">{{ staff.email }}</text>
      </view>
      
      <view class="info-item" v-if="staff.address">
        <text class="info-label">联系地址</text>
        <text class="info-value">{{ staff.address }}</text>
      </view>
    </view>
    
    <!-- 员工工作信息 -->
    <view class="info-section">
      <view class="section-title">工作信息</view>
      
      <view class="info-item">
        <text class="info-label">入职日期</text>
        <text class="info-value">{{ staff.joinDate }}</text>
      </view>
      
      <view class="info-item" v-if="staff.leaveDate">
        <text class="info-label">离职日期</text>
        <text class="info-value">{{ staff.leaveDate }}</text>
      </view>
      
      <view class="info-item">
        <text class="info-label">所属门店</text>
        <text class="info-value">{{ staff.storeName }}</text>
      </view>
    </view>
    
    <!-- 业绩统计 -->
    <view class="info-section">
      <view class="section-title">业绩统计</view>
      
      <view class="performance-grid">
        <view class="performance-item">
          <text class="performance-value">{{ staff.todayAmount }}元</text>
          <text class="performance-label">今日收款</text>
        </view>
        
        <view class="performance-item">
          <text class="performance-value">{{ staff.todayOrders }}笔</text>
          <text class="performance-label">今日订单</text>
        </view>
        
        <view class="performance-item">
          <text class="performance-value">{{ staff.monthAmount }}元</text>
          <text class="performance-label">本月收款</text>
        </view>
        
        <view class="performance-item">
          <text class="performance-value">{{ staff.monthOrders }}笔</text>
          <text class="performance-label">本月订单</text>
        </view>
      </view>
    </view>
    
    <!-- 操作按钮 -->
    <view class="action-section">
      <button class="action-btn edit" @click="editStaff">编辑信息</button>
      
      <button 
        class="action-btn status" 
        :class="{'deactivate': staff.status === 'active', 'activate': staff.status !== 'active'}"
        @click="toggleStatus"
      >
        {{ staff.status === 'active' ? '设为离职' : '设为在职' }}
      </button>
      
      <button class="action-btn reset" @click="resetPassword">重置密码</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import type { UserInfo } from '@/utils/user';
import { UserRole, getUserInfo, isLoggedIn } from '@/utils/user';

// 获取路由参数
const staffId = ref('');

// 用户信息
const userInfo = ref<UserInfo>(getUserInfo());

// 员工信息
const staff = reactive({
  id: '',
  name: '',
  phone: '',
  email: '',
  address: '',
  role: '',
  status: '',
  avatar: '',
  joinDate: '',
  leaveDate: '',
  storeName: '',
  todayAmount: 0,
  todayOrders: 0,
  monthAmount: 0,
  monthOrders: 0
});

// 页面加载时检查登录状态和角色
onMounted(() => {
  // 获取路由参数
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  // @ts-ignore
  const options = currentPage.$page?.options;
  if (options && options.id) {
    staffId.value = options.id;
  }
  
  checkLoginAndRole();
  // 获取员工详情
  getStaffDetail();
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

// 获取员工详情
const getStaffDetail = () => {
  uni.showLoading({ title: '加载中...' });
  
  // 实际项目中应从API获取员工详情
  // 这里使用模拟数据
  setTimeout(() => {
    // 根据员工ID返回不同数据
    if (staffId.value === 'S001') {
      Object.assign(staff, {
        id: 'S001',
        name: '张三',
        phone: '13800138001',
        email: 'zhangsan@example.com',
        address: '北京市朝阳区XX街道XX号',
        role: '收银员',
        status: 'active',
        avatar: '',
        joinDate: '2023-01-15',
        leaveDate: '',
        storeName: '总店',
        todayAmount: 1250.50,
        todayOrders: 15,
        monthAmount: 28500.00,
        monthOrders: 45
      });
    } else if (staffId.value === 'S002') {
      Object.assign(staff, {
        id: 'S002',
        name: '李四',
        phone: '13800138002',
        email: 'lisi@example.com',
        address: '北京市海淀区XX街道XX号',
        role: '收银员',
        status: 'active',
        avatar: '',
        joinDate: '2023-02-20',
        leaveDate: '',
        storeName: '分店一',
        todayAmount: 980.00,
        todayOrders: 10,
        monthAmount: 22300.00,
        monthOrders: 32
      });
    } else if (staffId.value === 'S003') {
      Object.assign(staff, {
        id: 'S003',
        name: '王五',
        phone: '13800138003',
        email: 'wangwu@example.com',
        address: '北京市西城区XX街道XX号',
        role: '店长',
        status: 'active',
        avatar: '',
        joinDate: '2022-10-01',
        leaveDate: '',
        storeName: '总店',
        todayAmount: 2100.50,
        todayOrders: 25,
        monthAmount: 45800.00,
        monthOrders: 68
      });
    } else if (staffId.value === 'S004') {
      Object.assign(staff, {
        id: 'S004',
        name: '赵六',
        phone: '13800138004',
        email: 'zhaoliu@example.com',
        address: '北京市东城区XX街道XX号',
        role: '收银员',
        status: 'inactive',
        avatar: '',
        joinDate: '2023-03-10',
        leaveDate: '2023-05-20',
        storeName: '分店二',
        todayAmount: 0,
        todayOrders: 0,
        monthAmount: 8500.00,
        monthOrders: 12
      });
    } else {
      // 默认数据
      Object.assign(staff, {
        id: staffId.value || '未知员工',
        name: '未知员工',
        phone: '未知',
        email: '',
        address: '',
        role: '未知',
        status: 'inactive',
        avatar: '',
        joinDate: '未知',
        leaveDate: '',
        storeName: '未知',
        todayAmount: 0,
        todayOrders: 0,
        monthAmount: 0,
        monthOrders: 0
      });
    }
    
    uni.hideLoading();
  }, 1000);
};

// 拨打电话
const callPhone = () => {
  if (!staff.phone) return;
  
  uni.makePhoneCall({
    phoneNumber: staff.phone,
    fail: () => {
      uni.showToast({
        title: '拨打电话失败',
        icon: 'none'
      });
    }
  });
};

// 编辑员工信息
const editStaff = () => {
  uni.navigateTo({
    url: `/pages/business/admin/staff-edit?id=${staffId.value}`
  });
};

// 切换员工状态
const toggleStatus = () => {
  const newStatus = staff.status === 'active' ? 'inactive' : 'active';
  const actionText = staff.status === 'active' ? '离职' : '在职';
  
  uni.showModal({
    title: '确认操作',
    content: `确定要将该员工设为${actionText}状态吗？`,
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '处理中...' });
        
        // 实际项目中应调用API更新员工状态
        setTimeout(() => {
          staff.status = newStatus;
          if (newStatus === 'inactive') {
            staff.leaveDate = new Date().toISOString().split('T')[0];
          } else {
            staff.leaveDate = '';
          }
          
          uni.hideLoading();
          uni.showToast({
            title: `已将员工设为${actionText}`,
            icon: 'success'
          });
        }, 1000);
      }
    }
  });
};

// 重置密码
const resetPassword = () => {
  uni.showModal({
    title: '确认重置',
    content: '确定要重置该员工的登录密码吗？',
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '处理中...' });
        
        // 实际项目中应调用API重置密码
        setTimeout(() => {
          uni.hideLoading();
          uni.showToast({
            title: '密码已重置',
            icon: 'success'
          });
        }, 1000);
      }
    }
  });
};
</script>

<style>
.staff-detail-container {
  padding: 30rpx;
  background-color: #f5f5f5;
  min-height: 100vh;
}

/* 员工基本信息 */
.staff-header {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 40rpx 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.staff-avatar {
  width: 150rpx;
  height: 150rpx;
  border-radius: 50%;
  background-color: #f0f0f0;
  margin-right: 30rpx;
}

.staff-basic-info {
  flex: 1;
}

.staff-name-row {
  display: flex;
  align-items: center;
  margin-bottom: 15rpx;
}

.staff-name {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-right: 20rpx;
}

.staff-status {
  font-size: 24rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
  background-color: #ffebee;
  color: #f44336;
}

.staff-status.active {
  background-color: #e8f5e9;
  color: #1aad19;
}

.staff-role {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 10rpx;
  display: block;
}

.staff-id {
  font-size: 24rpx;
  color: #999;
  display: block;
}

/* 信息区块 */
.info-section {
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
  padding-bottom: 20rpx;
  border-bottom: 1px solid #f0f0f0;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 20rpx 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 28rpx;
  color: #999;
}

.info-value {
  font-size: 28rpx;
  color: #333;
  max-width: 60%;
  text-align: right;
  word-break: break-all;
}

.info-value-action {
  display: flex;
  align-items: center;
}

.action-text {
  font-size: 26rpx;
  color: #1aad19;
  margin-left: 20rpx;
  padding: 4rpx 12rpx;
  background-color: #e8f5e9;
  border-radius: 20rpx;
}

/* 业绩统计 */
.performance-grid {
  display: flex;
  flex-wrap: wrap;
  margin-top: 20rpx;
}

.performance-item {
  width: 50%;
  text-align: center;
  margin-bottom: 30rpx;
}

.performance-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 10rpx;
}

.performance-label {
  font-size: 24rpx;
  color: #999;
}

/* 操作按钮 */
.action-section {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.action-btn {
  height: 90rpx;
  line-height: 90rpx;
  border-radius: 45rpx;
  font-size: 32rpx;
  text-align: center;
}

.edit {
  background-color: #e3f2fd;
  color: #2196f3;
}

.status.deactivate {
  background-color: #ffebee;
  color: #f44336;
}

.status.activate {
  background-color: #e8f5e9;
  color: #1aad19;
}

.reset {
  background-color: #f5f5f5;
  color: #666;
}
</style>