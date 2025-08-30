<template>
  <view class="record-detail-container">
    <!-- 状态展示 -->
    <view class="status-section" :class="record.status">
      <view class="status-icon">
        <text class="iconfont" :class="getStatusIcon(record.status)"></text>
      </view>
      <text class="status-text">{{ getStatusText(record.status) }}</text>
      <text class="status-desc">{{ getStatusDescription(record.status) }}</text>
    </view>
    
    <!-- 金额信息 -->
    <view class="amount-section">
      <text class="amount-label">收款金额</text>
      <text class="amount-value">¥{{ record.amount.toFixed(2) }}</text>
    </view>
    
    <!-- 订单信息 -->
    <view class="info-section">
      <view class="section-title">订单信息</view>
      
      <view class="info-item">
        <text class="info-label">订单编号</text>
        <text class="info-value">{{ record.id }}</text>
      </view>
      
      <view class="info-item">
        <text class="info-label">创建时间</text>
        <text class="info-value">{{ record.date }} {{ record.time }}</text>
      </view>
      
      <view class="info-item">
        <text class="info-label">支付方式</text>
        <text class="info-value">{{ record.paymentMethod }}</text>
      </view>
      
      <view class="info-item" v-if="record.paymentTime">
        <text class="info-label">支付时间</text>
        <text class="info-value">{{ record.paymentTime }}</text>
      </view>
      
      <view class="info-item">
        <text class="info-label">收银员</text>
        <text class="info-value">{{ userInfo.phone }}</text>
      </view>
      
      <view class="info-item">
        <text class="info-label">商家名称</text>
        <text class="info-value">{{ merchantInfo.name }}</text>
      </view>
      
      <view class="info-item" v-if="record.remark">
        <text class="info-label">备注</text>
        <text class="info-value">{{ record.remark }}</text>
      </view>
    </view>
    
    <!-- 操作按钮 -->
    <view class="action-section">
      <block v-if="record.status === 'pending'">
        <button class="action-btn cancel" @click="cancelOrder">取消订单</button>
        <button class="action-btn refresh" @click="refreshStatus">刷新状态</button>
      </block>
      
      <block v-if="record.status === 'success'">
        <button class="action-btn refund" @click="refundOrder">申请退款</button>
        <button class="action-btn print" @click="printReceipt">打印小票</button>
      </block>
      
      <button class="action-btn share" @click="shareRecord">分享订单</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { UserRole, type UserInfo, getUserInfo, isLoggedIn } from '@/utils/user';

// 获取路由参数
const recordId = ref('');

// 用户信息
const userInfo = ref<UserInfo>(getUserInfo());

// 商家信息
const merchantInfo = ref({
  name: '示例商家名称',
  id: 'M123456'
});

// 订单记录
const record = reactive({
  id: '',
  date: '',
  time: '',
  amount: 0,
  status: '',
  paymentMethod: '',
  paymentTime: '',
  remark: ''
});

// 页面加载时检查登录状态和角色
onMounted(() => {
  // 获取路由参数
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  // @ts-ignore
  const options = currentPage.$page?.options;
  if (options && options.id) {
    recordId.value = options.id;
  }
  
  checkLoginAndRole();
  // 获取订单详情
  getRecordDetail();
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

// 获取订单详情
const getRecordDetail = () => {
  uni.showLoading({ title: '加载中...' });
  
  // 实际项目中应从API获取订单详情
  // 这里使用模拟数据
  setTimeout(() => {
    // 模拟不同状态的订单
    if (recordId.value === 'P001' || recordId.value === 'P002' || recordId.value === 'P004') {
      Object.assign(record, {
        id: recordId.value,
        date: '2023-06-15',
        time: '10:25',
        amount: 25.00,
        status: 'success',
        paymentMethod: '微信支付',
        paymentTime: '2023-06-15 10:26',
        remark: '顾客自助扫码支付'
      });
    } else if (recordId.value === 'P003') {
      Object.assign(record, {
        id: recordId.value,
        date: '2023-06-15',
        time: '14:15',
        amount: 199.00,
        status: 'pending',
        paymentMethod: '微信支付',
        paymentTime: '',
        remark: '等待顾客支付'
      });
    } else if (recordId.value === 'P005') {
      Object.assign(record, {
        id: recordId.value,
        date: '2023-06-14',
        time: '16:20',
        amount: 120.00,
        status: 'failed',
        paymentMethod: '微信支付',
        paymentTime: '',
        remark: '顾客取消支付'
      });
    } else {
      // 默认数据
      Object.assign(record, {
        id: recordId.value || '未知订单',
        date: '2023-06-15',
        time: '10:25',
        amount: 25.00,
        status: 'success',
        paymentMethod: '微信支付',
        paymentTime: '2023-06-15 10:26',
        remark: ''
      });
    }
    
    uni.hideLoading();
  }, 1000);
};

// 获取状态图标
const getStatusIcon = (status: string) => {
  const iconMap: Record<string, string> = {
    'success': 'icon-success',
    'pending': 'icon-pending',
    'failed': 'icon-failed'
  };
  return iconMap[status] || 'icon-default';
};

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'success': '支付成功',
    'pending': '等待支付',
    'failed': '支付失败'
  };
  return statusMap[status] || status;
};

// 获取状态描述
const getStatusDescription = (status: string) => {
  const descMap: Record<string, string> = {
    'success': '交易已完成，资金已入账',
    'pending': '等待顾客完成支付',
    'failed': '交易未完成，请重新发起'
  };
  return descMap[status] || '';
};

// 取消订单
const cancelOrder = () => {
  uni.showModal({
    title: '确认取消',
    content: '确定要取消此订单吗？',
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '处理中...' });
        
        // 实际项目中应调用API取消订单
        setTimeout(() => {
          uni.hideLoading();
          record.status = 'failed';
          record.remark = '收银员取消订单';
          
          uni.showToast({
            title: '订单已取消',
            icon: 'success'
          });
        }, 1000);
      }
    }
  });
};

// 刷新状态
const refreshStatus = () => {
  uni.showLoading({ title: '刷新中...' });
  
  // 实际项目中应调用API刷新订单状态
  setTimeout(() => {
    uni.hideLoading();
    
    // 模拟刷新后状态变化（随机）
    const random = Math.random();
    if (random > 0.7) {
      record.status = 'success';
      record.paymentTime = '2023-06-15 ' + new Date().toTimeString().slice(0, 5);
      record.remark = '顾客已完成支付';
      
      uni.showToast({
        title: '顾客已支付',
        icon: 'success'
      });
    } else {
      uni.showToast({
        title: '订单状态未变',
        icon: 'none'
      });
    }
  }, 1000);
};

// 申请退款
const refundOrder = () => {
  uni.showModal({
    title: '确认退款',
    content: '确定要为此订单申请退款吗？',
    success: (res) => {
      if (res.confirm) {
        uni.navigateTo({
          url: `/pages/business/cashier/refund?id=${recordId.value}&amount=${record.amount}`
        });
      }
    }
  });
};

// 打印小票
const printReceipt = () => {
  uni.showLoading({ title: '准备打印...' });
  
  // 实际项目中应调用打印API或设备
  setTimeout(() => {
    uni.hideLoading();
    uni.showToast({
      title: '打印指令已发送',
      icon: 'success'
    });
  }, 1000);
};

// 分享订单
const shareRecord = () => {
  uni.showActionSheet({
    itemList: ['微信好友', '微信朋友圈', '复制链接'],
    success: (res) => {
      uni.showToast({
        title: '分享功能开发中',
        icon: 'none'
      });
    }
  });
};
</script>

<style>
.record-detail-container {
  padding: 30rpx;
  background-color: #f5f5f5;
  min-height: 100vh;
}

/* 状态展示区域 */
.status-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 30rpx;
  border-radius: 16rpx;
  margin-bottom: 30rpx;
  color: #fff;
}

.status-section.success {
  background: linear-gradient(135deg, #34c759, #1aad19);
}

.status-section.pending {
  background: linear-gradient(135deg, #ffcc00, #ffa000);
}

.status-section.failed {
  background: linear-gradient(135deg, #ff6b6b, #f44336);
}

.status-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.status-text {
  font-size: 40rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.status-desc {
  font-size: 26rpx;
  opacity: 0.8;
}

/* 金额信息 */
.amount-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  text-align: center;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.amount-label {
  font-size: 28rpx;
  color: #999;
  margin-bottom: 10rpx;
  display: block;
}

.amount-value {
  font-size: 60rpx;
  font-weight: bold;
  color: #333;
}

/* 订单信息 */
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

.cancel {
  background-color: #f5f5f5;
  color: #666;
}

.refresh {
  background-color: #fff8e1;
  color: #ffa000;
}

.refund {
  background-color: #ffebee;
  color: #f44336;
}

.print {
  background-color: #e8f5e9;
  color: #1aad19;
}

.share {
  background-color: #e3f2fd;
  color: #2196f3;
}
</style>