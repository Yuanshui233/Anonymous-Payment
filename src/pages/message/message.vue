<template>
  <view class="message-container">
    <!-- 消息类型选项卡 -->
    <view class="tab-bar">
      <view 
        v-for="(tab, index) in tabs" 
        :key="index"
        class="tab-item"
        :class="{active: currentTab === index}"
        @click="switchTab(index)"
      >
        <text>{{ tab.name }}</text>
      </view>
    </view>
    
    <!-- 消息列表 -->
    <view class="message-list">
      <block v-if="messageList.length > 0">
        <view 
          v-for="(item, index) in messageList" 
          :key="index"
          class="message-item"
          @click="viewMessage(item)"
        >
          <view class="message-icon" :class="item.read ? '' : 'unread'">
            <text class="iconfont" :class="getIconClass(item.type)"></text>
          </view>
          <view class="message-content">
            <view class="message-header">
              <text class="message-title">{{ item.title }}</text>
              <text class="message-time">{{ item.time }}</text>
            </view>
            <text class="message-desc">{{ item.content }}</text>
          </view>
        </view>
      </block>
      
      <!-- 空状态 -->
      <view v-else class="empty-state">
        <image class="empty-icon" src="/static/empty.png" mode="aspectFit"></image>
        <text class="empty-text">暂无消息</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app'
import type { UserInfo } from '@/utils/user';
import { UserRole, getUserInfo, isLoggedIn } from '@/utils/user';

// 选项卡数据
const tabs = [
  { name: '全部' },
  { name: '互动' },
  { name: '收款' },
  { name: '系统' }
];

const currentTab = ref(0);

// 用户信息
const userInfo = ref<UserInfo>({
  role: UserRole.C, // 默认为C端用户
  phone: '' // 初始化必需的phone属性
});

// 消息数据
const allMessages = reactive([
  // C端消息示例
  {
    id: 1,
    type: 'system',
    title: '系统通知',
    content: '您的账户已成功注册，欢迎使用支付小程序！',
    time: '2023-06-01 10:30',
    read: true,
    forRole: UserRole.C
  },
  {
    id: 2,
    type: 'payment',
    title: '支付成功',
    content: '您已成功支付¥88.00给商家"好吃早餐店"',
    time: '2023-06-02 08:15',
    read: false,
    forRole: UserRole.C
  },
  // B端-收银员消息示例
  {
    id: 3,
    type: 'payment',
    title: '收款成功',
    content: '您已成功收款¥88.00',
    time: '2023-06-02 08:15',
    read: true,
    forRole: UserRole.BCashier
  },
  {
    id: 4,
    type: 'system',
    title: '打卡提醒',
    content: '请记得及时打卡签到',
    time: '2023-06-02 09:00',
    read: false,
    forRole: UserRole.BCashier
  },
  // B端-管理员消息示例
  {
    id: 5,
    type: 'interaction',
    title: '新员工申请',
    content: '张三申请加入您的团队，请及时处理',
    time: '2023-06-01 14:20',
    read: false,
    forRole: UserRole.BAdmin
  },
  {
    id: 6,
    type: 'system',
    title: '订单汇总',
    content: '您的店铺今日已完成交易32笔，总金额¥3,280.00',
    time: '2023-06-01 22:00',
    read: true,
    forRole: UserRole.BAdmin
  },
  // 平台端消息示例
  {
    id: 7,
    type: 'interaction',
    title: '商家入驻申请',
    content: '新商家"美味餐厅"申请入驻平台，请及时审核',
    time: '2023-06-01 16:45',
    read: false,
    forRole: UserRole.Platform
  },
  {
    id: 8,
    type: 'system',
    title: '工作任务',
    content: '本月拓展目标已完成80%，请继续加油！',
    time: '2023-06-01 09:30',
    read: true,
    forRole: UserRole.Platform
  }
]);

// 根据当前选项卡和用户角色过滤消息
const messageList = computed(() => {
  // 获取当前用户角色的消息
  const roleMessages = allMessages.filter(msg => msg.forRole === userInfo.value.role);
  
  // 根据选项卡过滤
  if (currentTab.value === 0) {
    return roleMessages;
  } else if (currentTab.value === 1) {
    return roleMessages.filter(msg => msg.type === 'interaction');
  } else if (currentTab.value === 2) {
    return roleMessages.filter(msg => msg.type === 'payment');
  } else {
    return roleMessages.filter(msg => msg.type === 'system');
  }
});

// 页面显示时获取用户信息
onShow(() => {
  if (isLoggedIn()) {
    userInfo.value = getUserInfo();
  }
});

// 切换选项卡
const switchTab = (index: number) => {
  currentTab.value = index;
};

// 查看消息详情
const viewMessage = (message: any) => {
  // 标记为已读
  const index = allMessages.findIndex(msg => msg.id === message.id);
  if (index !== -1) {
    allMessages[index].read = true;
  }
  
  // 跳转到消息详情页（实际项目中可能需要实现）
  uni.showToast({
    title: '查看消息：' + message.title,
    icon: 'none'
  });
};

// 获取图标类名
const getIconClass = (type: string) => {
  switch (type) {
    case 'interaction':
      return 'icon-interaction';
    case 'payment':
      return 'icon-payment';
    case 'system':
      return 'icon-system';
    default:
      return 'icon-system';
  }
};
</script>

<style>
.message-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.tab-bar {
  display: flex;
  background-color: #ffffff;
  padding: 0 30rpx;
  border-bottom: 1px solid #f0f0f0;
  position: sticky;
  top: 0;
  z-index: 10;
}

.tab-item {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  font-size: 28rpx;
  position: relative;
}

.tab-item.active {
  color: #3cc51f;
  font-weight: bold;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 4rpx;
  background-color: #3cc51f;
}

.message-list {
  padding: 20rpx;
}

.message-item {
  display: flex;
  padding: 30rpx;
  background-color: #ffffff;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
}

.message-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  background-color: #f0f0f0;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 20rpx;
  position: relative;
}

.message-icon.unread::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 16rpx;
  height: 16rpx;
  border-radius: 8rpx;
  background-color: #ff4d4f;
}

.iconfont {
  font-size: 40rpx;
  color: #999;
}

.icon-interaction {
  color: #1890ff;
}

.icon-payment {
  color: #52c41a;
}

.icon-system {
  color: #faad14;
}

.message-content {
  flex: 1;
}

.message-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10rpx;
}

.message-title {
  font-size: 30rpx;
  font-weight: bold;
}

.message-time {
  font-size: 24rpx;
  color: #999;
}

.message-desc {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;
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