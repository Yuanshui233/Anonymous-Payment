<template>
  <view class="mine-container">
    <!-- 用户信息区域 -->
    <view class="user-info">
      <image class="avatar" src="/static/avatar.png" mode="aspectFill"></image>
      <view class="info">
        <text class="nickname">{{ userInfo.phone || '未登录' }}</text>
        <text class="role">{{ roleText }}</text>
      </view>
    </view>
    
    <!-- 身份切换区域 -->
    <view class="role-switch" v-if="isLogin">
      <text class="section-title">身份切换</text>
      <view class="role-list">
        <view 
          v-for="(role, index) in roles" 
          :key="index" 
          class="role-item" 
          :class="{active: userInfo.role === role.value}"
          @click="switchRole(role.value)"
        >
          <text>{{ role.label }}</text>
        </view>
      </view>
    </view>
    
    <!-- 功能列表 -->
    <view class="function-list">
      <!-- C端功能 -->
      <block v-if="userInfo.role === 'C'">
        <text class="section-title">我的功能</text>
        <view class="function-item" @click="navigateTo('/pages/customer/payment')">
          <text class="function-name">去支付</text>
          <text class="arrow">></text>
        </view>
        <view class="function-item" @click="navigateTo('/pages/customer/bill')">
          <text class="function-name">我的账单</text>
          <text class="arrow">></text>
        </view>
        <view class="function-item" @click="navigateTo('/pages/mine/recharge')">
          <text class="function-name">充值记录</text>
          <text class="arrow">></text>
        </view>
        <view class="function-item" @click="navigateTo('/pages/mine/coupon')">
          <text class="function-name">卡券中心</text>
          <text class="arrow">></text>
        </view>
      </block>
      
      <!-- B端-收银员功能 -->
      <block v-if="userInfo.role === 'B-Cashier'">
        <text class="section-title">我的功能</text>
        <view class="function-item" @click="navigateTo('/pages/business/cashier/collect')">
          <text class="function-name">收款</text>
          <text class="arrow">></text>
        </view>
        <view class="function-item" @click="navigateTo('/pages/business/cashier/records')">
          <text class="function-name">收款记录</text>
          <text class="arrow">></text>
        </view>
        <view class="function-item" @click="navigateTo('/pages/mine/income')">
          <text class="function-name">我的收益</text>
          <text class="arrow">></text>
        </view>
        <view class="function-item" @click="navigateTo('/pages/mine/withdraw')">
          <text class="function-name">余额提现</text>
          <text class="arrow">></text>
        </view>
      </block>
      
      <!-- B端-管理员功能 -->
      <block v-if="userInfo.role === 'B-Admin'">
        <text class="section-title">我的功能</text>
        <view class="function-item" @click="navigateTo('/pages/business/admin/staff')">
          <text class="function-name">员工管理</text>
          <text class="arrow">></text>
        </view>
        <view class="function-item" @click="navigateTo('/pages/mine/performance')">
          <text class="function-name">销售业绩</text>
          <text class="arrow">></text>
        </view>
        <view class="function-item" @click="navigateTo('/pages/mine/order')">
          <text class="function-name">订单详情</text>
          <text class="arrow">></text>
        </view>
        <view class="function-item" @click="navigateTo('/pages/mine/wallet')">
          <text class="function-name">我的钱包</text>
          <text class="arrow">></text>
        </view>
        <view class="function-item" @click="navigateTo('/pages/mine/enterprise')">
          <text class="function-name">企业入驻</text>
          <text class="arrow">></text>
        </view>
      </block>
      
      <!-- 平台端功能 -->
      <block v-if="userInfo.role === 'Platform'">
        <!-- 功能图标导航 -->
        <view class="platform-icons">
          <view class="platform-icon-item" @click="navigateTo('/pages/mine/withdraw')">
            <view class="icon-wrapper blue">
              <image src="/static/icons/withdraw.png" mode="aspectFit" class="icon-image"></image>
            </view>
            <text class="icon-text">提现管理</text>
          </view>
          <view class="platform-icon-item" @click="navigateTo('/pages/platform/merchant-expansion')">
            <view class="icon-wrapper green">
              <image src="/static/icons/merchant.png" mode="aspectFit" class="icon-image"></image>
            </view>
            <text class="icon-text">商家管理</text>
          </view>
          <view class="platform-icon-item" @click="navigateTo('/pages/platform/enterprise-entry')">
            <view class="icon-wrapper orange">
              <image src="/static/icons/audit.png" mode="aspectFit" class="icon-image"></image>
            </view>
            <text class="icon-text">入驻审核</text>
          </view>
        </view>
        
        <!-- 设置列表 -->
        <view class="settings-list">
          <view class="setting-item" @click="navigateTo('/pages/mine/role-switch')">
            <view class="setting-left">
              <image src="/static/icons/role.png" mode="aspectFit" class="setting-icon"></image>
              <text class="setting-name">角色切换</text>
            </view>
            <text class="arrow">></text>
          </view>
          <view class="setting-item" @click="navigateTo('/pages/mine/profile')">
            <view class="setting-left">
              <image src="/static/icons/profile.png" mode="aspectFit" class="setting-icon"></image>
              <text class="setting-name">个人信息</text>
            </view>
            <text class="arrow">></text>
          </view>
          <view class="setting-item" @click="navigateTo('/pages/mine/security')">
            <view class="setting-left">
              <image src="/static/icons/security.png" mode="aspectFit" class="setting-icon"></image>
              <text class="setting-name">账户安全</text>
            </view>
            <text class="arrow">></text>
          </view>
          <view class="setting-item" @click="navigateTo('/pages/mine/settings')">
            <view class="setting-left">
              <image src="/static/icons/settings.png" mode="aspectFit" class="setting-icon"></image>
              <text class="setting-name">基本设置</text>
            </view>
            <text class="arrow">></text>
          </view>
          <view class="setting-item" @click="navigateTo('/pages/mine/about')">
            <view class="setting-left">
              <image src="/static/icons/about.png" mode="aspectFit" class="setting-icon"></image>
              <text class="setting-name">关于我们</text>
            </view>
            <text class="arrow">></text>
          </view>
        </view>
      </block>
    </view>
    
    <!-- 退出登录 -->
    <button class="logout-btn" v-if="isLogin" @click="logout">退出登录</button>
    <button class="login-btn" v-else @click="toLogin">去登录</button>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app'

import { 
  UserRole, 
  getUserInfo, 
  isLoggedIn, 
  updateUserRole, 
  logout as userLogout, 
  getRoleName, 
  getRoleList 
} from '@/utils/user';
import type { UserInfo } from '@/utils/user';

const isLogin = ref(false);
const userInfo = ref<UserInfo>({
  phone: '',
  role: UserRole.C
});

// 获取角色列表
const roles = getRoleList();

// 当前角色文本
const roleText = computed(() => {
  return getRoleName(userInfo.value.role);
});

// 页面显示时获取用户信息
onShow(() => {
  isLogin.value = isLoggedIn();
  if (isLogin.value) {
    userInfo.value = getUserInfo();
  }
});

// 切换角色
const switchRole = (role: UserRole) => {
  updateUserRole(role);
  userInfo.value.role = role;
  
  uni.showToast({
    title: '身份切换成功',
    icon: 'success'
  });
};

// 页面跳转
const navigateTo = (url: string) => {
  if (!isLogin.value) {
    uni.navigateTo({ url: '/pages/login/login' });
    return;
  }
  
  uni.navigateTo({ url });
};

// 退出登录
const logout = () => {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userLogout();
        
        isLogin.value = false;
        userInfo.value = { phone: '', role: UserRole.C };
        
        uni.showToast({
          title: '已退出登录',
          icon: 'success'
        });
      }
    }
  });
};

// 去登录
const toLogin = () => {
  uni.navigateTo({
    url: '/pages/login/login'
  });
};
</script>

<style>
.mine-container {
  padding: 30rpx;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.user-info {
  display: flex;
  align-items: center;
  padding: 30rpx;
  background-color: #ffffff;
  border-radius: 12rpx;
  margin-bottom: 30rpx;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  margin-right: 20rpx;
}

.info {
  flex: 1;
}

.nickname {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
  display: block;
}

.role {
  font-size: 26rpx;
  color: #666;
  background-color: #f0f0f0;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
}

.role-switch {
  background-color: #ffffff;
  border-radius: 12rpx;
  padding: 20rpx 30rpx;
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
  display: block;
}

.role-list {
  display: flex;
  flex-wrap: wrap;
}

.role-item {
  width: 48%;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  margin-bottom: 20rpx;
  font-size: 28rpx;
}

.role-item:nth-child(odd) {
  margin-right: 4%;
}

.role-item.active {
  background-color: #e6f7e1;
  color: #3cc51f;
  border: 1px solid #3cc51f;
}

.function-list {
  background-color: #ffffff;
  border-radius: 12rpx;
  padding: 20rpx 30rpx;
  margin-bottom: 30rpx;
}

.function-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100rpx;
  border-bottom: 1px solid #f5f5f5;
}

/* 平台端图标导航样式 */
.platform-icons {
  display: flex;
  justify-content: space-around;
  padding: 30rpx 0;
  background-color: #ffffff;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
}

.platform-icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 33.33%;
}

.icon-wrapper {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 10rpx;
}

.blue {
  background-color: #e6f7ff;
}

.green {
  background-color: #e6f7e1;
}

.orange {
  background-color: #fff7e6;
}

.icon-image {
  width: 60rpx;
  height: 60rpx;
}

.icon-text {
  font-size: 26rpx;
  color: #333;
}

/* 设置列表样式 */
.settings-list {
  background-color: #ffffff;
  border-radius: 12rpx;
  margin-top: 20rpx;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100rpx;
  padding: 0 20rpx;
  border-bottom: 1px solid #f5f5f5;
}

.setting-left {
  display: flex;
  align-items: center;
}

.setting-icon {
  width: 40rpx;
  height: 40rpx;
  margin-right: 20rpx;
}

.setting-name {
  font-size: 28rpx;
  color: #333;
}

.function-item:last-child {
  border-bottom: none;
}

.function-name {
  font-size: 28rpx;
}

.arrow {
  font-size: 28rpx;
  color: #999;
}

.logout-btn, .login-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  background-color: #ffffff;
  color: #ff4d4f;
  font-size: 30rpx;
  border-radius: 12rpx;
  margin-top: 30rpx;
}

.login-btn {
  color: #3cc51f;
}
</style>