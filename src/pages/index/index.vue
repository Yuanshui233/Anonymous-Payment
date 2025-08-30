<template>
  <view class="index-container">
    <!-- 未登录状态 -->
    <view class="not-login" v-if="!isLogin">
      <image class="logo" src="/static/logo.png" mode="aspectFit"></image>
      <text class="welcome">欢迎使用支付小程序</text>
      <button class="login-btn" @click="toLogin">立即登录</button>
    </view>
    
    <!-- 已登录状态 - 根据角色显示不同内容 -->
    <block v-else>
      <!-- 已登录状态内容 -->
      <!-- C端用户界面 -->
      <view class="c-user" v-if="userInfo.role === 'C'">
        <view class="balance-card">
          <text class="label">我的余额</text>
          <text class="amount">¥1,234.56</text>
          <view class="action-btns">
            <button class="action-btn" @click="navigateTo('/pages/payment/pay')">付款</button>
            <button class="action-btn" @click="navigateTo('/pages/payment/scan')">扫一扫</button>
            <button class="action-btn" @click="navigateTo('/pages/payment/recharge')">充值</button>
          </view>
        </view>
        
        <view class="quick-actions">
          <view class="action-item" @click="navigateTo('/pages/payment/code')">
            <view class="action-icon payment-code"></view>
            <text>付款码</text>
          </view>
          <view class="action-item" @click="navigateTo('/pages/mine/bill')">
            <view class="action-icon bill"></view>
            <text>账单</text>
          </view>
          <view class="action-item" @click="navigateTo('/pages/mine/coupon')">
            <view class="action-icon coupon"></view>
            <text>卡券</text>
          </view>
          <view class="action-item" @click="navigateTo('/pages/mine/enterprise')">
            <view class="action-icon enterprise"></view>
            <text>企业入驻</text>
          </view>
        </view>
        
        <view class="recent-transactions">
          <view class="section-header">
            <text class="section-title">近期交易</text>
            <text class="more" @click="navigateTo('/pages/mine/bill')">查看更多</text>
          </view>
          
          <view class="transaction-list">
            <view class="transaction-item" v-for="(item, index) in recentTransactions" :key="index">
              <view class="transaction-info">
                <text class="transaction-name">{{ item.name }}</text>
                <text class="transaction-time">{{ item.time }}</text>
              </view>
              <text class="transaction-amount" :class="{income: item.type === 'income'}">{{ item.amount }}</text>
            </view>
          </view>
        </view>
      </view>
      
      <!-- B端-收银员界面 -->
      <view class="b-cashier" v-if="userInfo.role === 'B-Cashier'">
        <view class="welcome-card">
          <text class="welcome-text">欢迎，收银员</text>
          <text class="date">{{ currentDate }}</text>
          <button class="clock-btn" @click="clockIn">打卡</button>
        </view>
        
        <view class="quick-actions">
          <view class="action-item" @click="navigateTo('/pages/cashier/collect')">
            <view class="action-icon collect"></view>
            <text>收款码</text>
          </view>
          <view class="action-item" @click="navigateTo('/pages/mine/income')">
            <view class="action-icon income"></view>
            <text>我的收益</text>
          </view>
          <view class="action-item" @click="navigateTo('/pages/mine/bill')">
            <view class="action-icon bill"></view>
            <text>我的账单</text>
          </view>
          <view class="action-item" @click="navigateTo('/pages/mine/withdraw')">
            <view class="action-icon withdraw"></view>
            <text>余额提现</text>
          </view>
        </view>
        
        <view class="today-summary">
          <view class="section-header">
            <text class="section-title">今日收款</text>
          </view>
          
          <view class="summary-data">
            <view class="data-item">
              <text class="data-value">32</text>
              <text class="data-label">笔数</text>
            </view>
            <view class="data-item">
              <text class="data-value">¥3,280.00</text>
              <text class="data-label">金额</text>
            </view>
          </view>
        </view>
      </view>
      
      <!-- B端-管理员界面 -->
      <view class="b-admin" v-if="userInfo.role === 'B-Admin'">
        <view class="data-overview">
          <view class="data-card">
            <text class="data-title">今日营业额</text>
            <text class="data-value">¥8,920.00</text>
            <text class="data-change increase">+12.5%</text>
          </view>
          <view class="data-card">
            <text class="data-title">今日订单数</text>
            <text class="data-value">86</text>
            <text class="data-change increase">+8.2%</text>
          </view>
        </view>
        
        <view class="quick-actions">
          <view class="action-item" @click="navigateTo('/pages/admin/staff')">
            <view class="action-icon staff"></view>
            <text>员工管理</text>
          </view>
          <view class="action-item" @click="navigateTo('/pages/admin/performance')">
            <view class="action-icon performance"></view>
            <text>销售业绩</text>
          </view>
          <view class="action-item" @click="navigateTo('/pages/admin/order')">
            <view class="action-icon order"></view>
            <text>订单详情</text>
          </view>
          <view class="action-item" @click="navigateTo('/pages/admin/enterprise')">
            <view class="action-icon enterprise"></view>
            <text>企业入驻</text>
          </view>
        </view>
        
        <view class="staff-performance">
          <view class="section-header">
            <text class="section-title">员工业绩排行</text>
            <text class="more" @click="navigateTo('/pages/admin/performance')">查看更多</text>
          </view>
          
          <view class="staff-list">
            <view class="staff-item" v-for="(item, index) in staffPerformance" :key="index">
              <view class="rank">{{ index + 1 }}</view>
              <view class="staff-info">
                <text class="staff-name">{{ item.name }}</text>
                <text class="staff-position">{{ item.position }}</text>
              </view>
              <text class="staff-amount">¥{{ item.amount }}</text>
            </view>
          </view>
        </view>
      </view>
    </block>
    
    <!-- 平台端界面 -->
    <view class="platform" v-if="userInfo.role === 'Platform'">
      <!-- 问候语和时间 -->
        <view class="greeting-section">
          <view class="greeting-text">
            <text class="greeting">{{ greeting }}</text>
            <text class="user-name">{{ userInfo.name || userInfo.phone }}</text>
          </view>
          <text class="current-time">管理员账号</text>
        </view>
        
        <!-- 平台交易额图表 -->
        <view class="chart-section">
          <view class="section-header">
            <text class="section-title">平台交易额</text>
          </view>
          <view class="time-filter">
            <text 
              class="filter-item" 
              :class="{ active: currentTimeFilter === 'day' }" 
              @click="changeTimeFilter('day')"
            >本天</text>
            <text 
              class="filter-item" 
              :class="{ active: currentTimeFilter === 'week' }" 
              @click="changeTimeFilter('week')"
            >本周</text>
            <text 
              class="filter-item" 
              :class="{ active: currentTimeFilter === 'month' }" 
              @click="changeTimeFilter('month')"
            >本月</text>
          </view>
          
          <!-- 简易图表实现 -->
          <view class="chart-container">
            <view class="chart-y-axis">
              <text v-for="(value, index) in yAxisValues" :key="index" class="y-axis-label">{{ value }}</text>
            </view>
            <view class="chart-content">
              <view class="chart-line">
                <view 
                  v-for="(point, index) in chartData" 
                  :key="index" 
                  class="chart-point"
                  :style="{ left: `${index * (100 / (chartData.length - 1))}%`, bottom: `${point.value}%` }"
                ></view>
                <view 
                  v-for="(point, index) in chartData.slice(0, chartData.length - 1)" 
                  :key="index"
                  class="chart-line-segment"
                  :style="{
                    left: `${index * (100 / (chartData.length - 1))}%`,
                    width: `${100 / (chartData.length - 1)}%`,
                    bottom: `${point.value}%`,
                    transform: `rotate(${Math.atan((chartData[index + 1].value - point.value) / (100 / (chartData.length - 1)))}rad)`,
                    transformOrigin: 'left bottom'
                  }"
                ></view>
              </view>
              <view class="chart-x-axis">
                <text v-for="(point, index) in chartData" :key="index" class="x-axis-label">{{ point.label }}</text>
              </view>
            </view>
          </view>
        </view>
        
        <!-- 今日交易 -->
        <view class="today-transactions">
          <view class="section-header">
            <text class="section-title">今日交易</text>
            <text class="more" @click="navigateTo('/pages/platform/transaction-list')">更多</text>
          </view>
          
          <view class="transaction-list">
            <view class="transaction-item" v-for="(item, index) in todayTransactions" :key="index" @click="viewMerchantIncome(item)">
              <view class="merchant-info">
                <text class="merchant-name">{{ item.name }}</text>
                <text class="merchant-time">{{ item.time }}</text>
              </view>
              <text class="transaction-amount">¥ {{ item.amount }}</text>
            </view>
          </view>
        </view>
        
        <!-- 待审核 -->
        <view class="pending-audits">
          <view class="section-header">
            <text class="section-title">待审核</text>
            <text class="more" @click="navigateTo('/pages/message/message')">更多</text>
          </view>
          
          <view class="audit-list">
            <view class="audit-item" v-for="(item, index) in pendingAudits" :key="index">
              <view class="audit-info">
                <text class="audit-name">{{ item.name }}</text>
                <text class="audit-time">{{ item.time }}</text>
              </view>
              <text class="audit-status" :class="{'status-approved': item.status === '已审核', 'status-rejected': item.status === '已拒绝'}">{{ item.status }}</text>
            </view>
          </view>
        </view>
      </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { UserRole, getUserInfo, isLoggedIn } from '@/utils/user';
import type { UserInfo } from '@/utils/user';
import { onShow } from '@dcloudio/uni-app'

// 登录状态
const isLogin = ref(false);

// 用户信息
const userInfo = ref<UserInfo>({
  phone: '',
  role: UserRole.C // 默认为C端用户
});

// 当前日期
const currentDate = computed(() => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
});

// 问候语
const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 6) return '凌晨好！';
  if (hour < 9) return '早上好！';
  if (hour < 12) return '上午好！';
  if (hour < 14) return '中午好！';
  if (hour < 18) return '下午好！';
  if (hour < 22) return '晚上好！';
  return '夜深了！';
});

// C端用户 - 近期交易数据
const recentTransactions = reactive([
  { name: '好吃早餐店', time: '今天 08:15', amount: '-¥15.00', type: 'expense' },
  { name: '余额充值', time: '昨天 16:30', amount: '+¥100.00', type: 'income' },
  { name: '便利超市', time: '昨天 12:45', amount: '-¥36.50', type: 'expense' },
  { name: '咖啡店', time: '06-01 10:20', amount: '-¥22.00', type: 'expense' }
]);

// B端管理员 - 员工业绩数据
const staffPerformance = reactive([
  { name: '张三', position: '收银员', amount: '1,280.00' },
  { name: '李四', position: '收银员', amount: '1,120.00' },
  { name: '王五', position: '收银员', amount: '980.00' },
  { name: '赵六', position: '收银员', amount: '860.00' }
]);

// 平台端 - 时间过滤器
const timeFilters = reactive([
  { label: '本天', value: 'day' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' }
]);
const currentTimeFilter = ref('day');

// 图表数据
const chartDataMap = reactive({
  day: [
    { label: '9:00', value: 20 },
    { label: '10:00', value: 35 },
    { label: '11:00', value: 45 },
    { label: '12:00', value: 40 },
    { label: '13:00', value: 50 },
    { label: '14:00', value: 60 },
    { label: '15:00', value: 75 }
  ],
  week: [
    { label: '周一', value: 30 },
    { label: '周二', value: 40 },
    { label: '周三', value: 35 },
    { label: '周四', value: 50 },
    { label: '周五', value: 65 },
    { label: '周六', value: 75 },
    { label: '周日', value: 60 }
  ],
  month: [
    { label: '1日', value: 20 },
    { label: '5日', value: 35 },
    { label: '10日', value: 45 },
    { label: '15日', value: 55 },
    { label: '20日', value: 65 },
    { label: '25日', value: 70 },
    { label: '30日', value: 80 }
  ]
});

const chartData = computed(() => {
  const filter = currentTimeFilter.value as keyof typeof chartDataMap;
  return chartDataMap[filter];
});
const yAxisValues = ['0', '5000', '10000', '15000', '20000'];

// 平台端 - 今日交易数据
const todayTransactions = reactive([
  { name: '沃尔玛超市1号店', time: '10:25:23', amount: '2150.00' },
  { name: '沃尔玛超市2号店', time: '11:30:45', amount: '2150.00' },
  { name: '沃尔玛超市3号店', time: '12:15:30', amount: '2150.00' },
  { name: '沃尔玛超市4号店', time: '13:45:12', amount: '2150.00' },
  { name: '沃尔玛超市5号店', time: '14:20:05', amount: '2150.00' }
]);

// 平台端 - 待审核数据
const pendingAudits = reactive([
  { name: '沃尔玛超市', time: '2023-10-03 10:32:23', status: '待审核' },
  { name: '沃尔玛超市', time: '2023-10-03 10:32:23', status: '待审核' },
  { name: '沃尔玛超市', time: '2023-10-03 10:32:23', status: '待审核' },
  { name: '沃尔玛超市', time: '2023-10-03 10:32:23', status: '已审核' },
  { name: '沃尔玛超市', time: '2023-10-03 10:32:23', status: '已拒绝' }
]);

// 页面显示时获取用户信息
onShow(() => {
  isLogin.value = isLoggedIn();
  if (isLogin.value) {
    userInfo.value = getUserInfo();
  }
});

// 根据角色判断是否显示特定内容
const showForRole = (roles: UserRole[]): boolean => {
  return roles.includes(userInfo.value.role as UserRole);
};

// 跳转到登录页
const toLogin = () => {
  uni.navigateTo({
    url: '/pages/login/login'
  });
};

// 页面跳转
const navigateTo = (url: string) => {
  if (!isLogin.value) {
    uni.navigateTo({ url: '/pages/login/login' });
    return;
  }
  
  // 显示加载提示
  uni.showLoading({
    title: '加载中...'
  });
  
  // 设置超时处理
  setTimeout(() => {
    uni.hideLoading();
  }, 2000);
  
  // 检查是否为tabBar页面
  const tabBarPages = [
    '/pages/index/index',
    '/pages/message/message',
    '/pages/mine/mine'
  ];
  
  if (tabBarPages.includes(url)) {
    // 使用switchTab导航到tabBar页面
    uni.switchTab({ 
      url,
      success: () => {
        uni.hideLoading();
      },
      fail: (err) => {
        console.error('导航失败:', err);
        uni.hideLoading();
        uni.showToast({
          title: '页面切换失败',
          icon: 'none'
        });
      }
    });
  } else {
    // 使用navigateTo导航到非tabBar页面
    uni.navigateTo({ 
      url,
      success: () => {
        uni.hideLoading();
      },
      fail: (err) => {
        console.error('导航失败:', err);
        uni.hideLoading();
        uni.showToast({
          title: '页面加载失败',
          icon: 'none'
        });
      }
    });
  }
};

// 打卡
const clockIn = () => {
  uni.showToast({
    title: '打卡成功',
    icon: 'success'
  });
};

// 切换时间过滤器
const changeTimeFilter = (filter: string) => {
  currentTimeFilter.value = filter;
};

// 查看商家收益
const viewMerchantIncome = (merchant: any) => {
  // 显示加载提示
  uni.showLoading({
    title: '加载中...'
  });
  
  // 设置超时处理
  const timeout = setTimeout(() => {
    uni.hideLoading();
    uni.showToast({
      title: '页面加载超时',
      icon: 'none'
    });
  }, 5000);
  
  uni.navigateTo({
    url: `/pages/platform/merchant-detail?name=${encodeURIComponent(merchant.name)}`,
    success: () => {
      // 导航成功，清除超时计时器
      clearTimeout(timeout);
      uni.hideLoading();
    },
    fail: (err) => {
      // 导航失败，清除超时计时器
      clearTimeout(timeout);
      console.error('导航到商家详情页失败:', err);
      uni.hideLoading();
      uni.showToast({
        title: '无法打开商家详情',
        icon: 'none'
      });
    }
  });
};

// 生命周期钩子
onMounted(() => {
  // 初始化操作
  console.log('页面已挂载');
});
</script>

<style>
.index-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 30rpx;
}

/* 未登录状态 */
.not-login {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
}

.logo {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 40rpx;
}

.welcome {
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 60rpx;
}

.login-btn {
  width: 300rpx;
  height: 80rpx;
  line-height: 80rpx;
  background-color: #3cc51f;
  color: #ffffff;
  border-radius: 40rpx;
  font-size: 30rpx;
}

/* 通用样式 */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
}

.more {
  font-size: 26rpx;
  color: #666;
}

.quick-actions {
  display: flex;
  justify-content: space-between;
  padding: 20rpx 30rpx;
  background-color: #ffffff;
  border-radius: 12rpx;
  margin: 20rpx;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 25%;
}

.action-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  background-color: #f0f0f0;
  margin-bottom: 10rpx;
}

.action-item text {
  font-size: 24rpx;
  color: #333;
}

/* C端用户样式 */
.balance-card {
  background-color: #3cc51f;
  border-radius: 12rpx;
  padding: 30rpx;
  margin: 20rpx;
  color: #ffffff;
}

.label {
  font-size: 28rpx;
  margin-bottom: 10rpx;
}

.amount {
  font-size: 60rpx;
  font-weight: bold;
  margin-bottom: 30rpx;
  display: block;
}

.action-btns {
  display: flex;
  justify-content: space-between;
}

.action-btn {
  width: 30%;
  height: 70rpx;
  line-height: 70rpx;
  background-color: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border-radius: 35rpx;
  font-size: 28rpx;
}

.recent-transactions {
  background-color: #ffffff;
  border-radius: 12rpx;
  margin: 20rpx;
  padding-bottom: 20rpx;
}

.transaction-list {
  padding: 0 30rpx;
}

.transaction-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1px solid #f5f5f5;
}

.transaction-item:last-child {
  border-bottom: none;
}

.transaction-info {
  flex: 1;
}

.transaction-name {
  font-size: 28rpx;
  margin-bottom: 6rpx;
  display: block;
}

.transaction-time {
  font-size: 24rpx;
  color: #999;
}

.transaction-amount {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.transaction-amount.income {
  color: #3cc51f;
}

/* B端-收银员样式 */
.welcome-card {
  background-color: #1890ff;
  border-radius: 12rpx;
  padding: 30rpx;
  margin: 20rpx;
  color: #ffffff;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-text {
  font-size: 36rpx;
  font-weight: bold;
}

.date {
  font-size: 28rpx;
}

.clock-btn {
  width: 160rpx;
  height: 70rpx;
  line-height: 70rpx;
  background-color: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border-radius: 35rpx;
  font-size: 28rpx;
}

.today-summary {
  background-color: #ffffff;
  border-radius: 12rpx;
  margin: 20rpx;
  padding-bottom: 20rpx;
}

.summary-data {
  display: flex;
  padding: 0 30rpx;
}

.data-item {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
}

.data-value {
  font-size: 40rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
  display: block;
}

.data-label {
  font-size: 26rpx;
  color: #666;
}

/* B端-管理员样式 */
.data-overview {
  display: flex;
  justify-content: space-between;
  padding: 20rpx;
}

.data-card {
  width: 48%;
  background-color: #ffffff;
  border-radius: 12rpx;
  padding: 20rpx;
  text-align: center;
}

.data-title {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 10rpx;
  display: block;
}

.data-value {
  font-size: 40rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
  display: block;
}

.data-change {
  font-size: 24rpx;
  color: #666;
}

.data-change.increase {
  color: #52c41a;
}

.data-change.decrease {
  color: #ff4d4f;
}

.staff-performance {
  background-color: #ffffff;
  border-radius: 12rpx;
  margin: 20rpx;
  padding-bottom: 20rpx;
}

.staff-list {
  padding: 0 30rpx;
}

.staff-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1px solid #f5f5f5;
}

.staff-item:last-child {
  border-bottom: none;
}

.rank {
  width: 40rpx;
  height: 40rpx;
  border-radius: 20rpx;
  background-color: #f0f0f0;
  text-align: center;
  line-height: 40rpx;
  font-size: 24rpx;
  margin-right: 20rpx;
}

.staff-info {
  flex: 1;
}

.staff-name {
  font-size: 28rpx;
  margin-bottom: 6rpx;
  display: block;
}

.staff-position {
  font-size: 24rpx;
  color: #999;
}

.staff-amount {
  font-size: 30rpx;
  font-weight: bold;
}

/* 平台端样式 */
.platform {
  padding-bottom: 30rpx;
}

/* 问候语和时间 */
.greeting-section {
  background-color: #ffffff;
  padding: 30rpx;
  border-radius: 12rpx;
  margin: 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.greeting-text {
  display: flex;
  flex-direction: column;
}

.greeting {
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.user-name {
  font-size: 28rpx;
  color: #666;
}

.current-time {
  font-size: 24rpx;
  color: #999;
}

/* 图表部分 */
.chart-section {
  background-color: #ffffff;
  border-radius: 12rpx;
  margin: 20rpx;
  padding: 20rpx;
}

.time-filter {
  display: flex;
  margin-top: 10rpx;
}

.filter-item {
  padding: 6rpx 20rpx;
  font-size: 24rpx;
  color: #666;
  border-radius: 30rpx;
  margin-right: 10rpx;
}

.filter-item.active {
  background-color: #007aff;
  color: #ffffff;
}

.chart-container {
  display: flex;
  height: 300rpx;
  margin-top: 30rpx;
  position: relative;
}

.chart-y-axis {
  width: 80rpx;
  height: 100%;
  display: flex;
  flex-direction: column-reverse;
  justify-content: space-between;
}

.y-axis-label {
  font-size: 20rpx;
  color: #999;
  height: 20rpx;
  line-height: 20rpx;
}

.chart-content {
  flex: 1;
  position: relative;
  border-bottom: 1px solid #eee;
  border-left: 1px solid #eee;
  height: 280rpx;
}

.chart-line {
  position: absolute;
  width: 100%;
  height: 100%;
}

.chart-point {
  position: absolute;
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background-color: #007aff;
  transform: translate(-50%, 50%);
}

.chart-line-segment {
  position: absolute;
  height: 2rpx;
  background-color: #007aff;
}

.chart-x-axis {
  position: absolute;
  bottom: -30rpx;
  left: 0;
  width: 100%;
  display: flex;
  justify-content: space-between;
}

.x-axis-label {
  font-size: 20rpx;
  color: #999;
  text-align: center;
  width: 14.28%;
}

/* 今日交易 */
.today-transactions {
  background-color: #ffffff;
  border-radius: 12rpx;
  margin: 20rpx;
  padding-bottom: 20rpx;
}

.transaction-list {
  padding: 0 30rpx;
}

.transaction-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1px solid #f5f5f5;
}

.transaction-item:last-child {
  border-bottom: none;
}

.merchant-info {
  flex: 1;
}

.merchant-name {
  font-size: 28rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
  display: block;
}

.merchant-time {
  font-size: 24rpx;
  color: #999;
}

.transaction-amount {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

/* 待审核 */
.pending-audits {
  background-color: #ffffff;
  border-radius: 12rpx;
  margin: 20rpx;
  padding-bottom: 20rpx;
}

.audit-list {
  padding: 0 30rpx;
}

.audit-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1px solid #f5f5f5;
}

.audit-item:last-child {
  border-bottom: none;
}

.audit-info {
  flex: 1;
}

.audit-name {
  font-size: 28rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
  display: block;
}

.audit-time {
  font-size: 24rpx;
  color: #999;
}

.audit-status {
  font-size: 24rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
  background-color: #fff8e1;
  color: #ffa000;
}

.audit-status.status-approved {
  background-color: #e8f5e9;
  color: #4caf50;
}

.audit-status.status-rejected {
  background-color: #ffebee;
  color: #f44336;
}
</style>
