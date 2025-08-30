<template>
  <view class="bill-container">
    <!-- 顶部导航栏 -->
    <view class="nav-bar">
      <text class="nav-title">我的账单</text>
    </view>
    
    <!-- 账单统计 -->
    <view class="bill-summary">
      <view class="summary-item">
        <text class="summary-label">本月支出</text>
        <text class="summary-value">¥{{ monthlyExpense }}</text>
      </view>
      <view class="divider"></view>
      <view class="summary-item">
        <text class="summary-label">本月收入</text>
        <text class="summary-value income">¥{{ monthlyIncome }}</text>
      </view>
    </view>
    
    <!-- 筛选条件 -->
    <view class="filter-section">
      <view class="date-filter">
        <picker mode="date" fields="month" :value="currentDate" @change="dateChange">
          <view class="date-picker">
            <text>{{ formatDate(currentDate) }}</text>
            <text class="iconfont icon-down">▼</text>
          </view>
        </picker>
      </view>
      <view class="type-filter">
        <view 
          v-for="(type, index) in billTypes" 
          :key="index"
          class="type-item"
          :class="{ 'active': selectedType === type.value }"
          @click="selectType(type.value)"
        >
          {{ type.label }}
        </view>
      </view>
    </view>
    
    <!-- 账单列表 -->
    <scroll-view 
      class="bill-list" 
      scroll-y 
      @scrolltolower="loadMore"
      refresher-enabled
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
    >
      <block v-if="filteredBills.length > 0">
        <!-- 按日期分组显示 -->
        <block v-for="(group, date) in groupedBills" :key="date">
          <view class="date-header">
            <text class="date-text">{{ formatGroupDate(date) }}</text>
            <text class="date-amount" :class="{ 'income': getDayTotal(group) > 0 }">
              {{ getDayTotal(group) > 0 ? '+' : '' }}¥{{ Math.abs(getDayTotal(group)).toFixed(2) }}
            </text>
          </view>
          
          <view 
            class="bill-item"
            v-for="(bill, index) in group" 
            :key="index"
            @click="viewBillDetail(bill)"
          >
            <view class="bill-icon" :class="bill.type">
              <text class="iconfont" :class="'icon-' + bill.icon">{{ getIconText(bill.icon) }}</text>
            </view>
            <view class="bill-info">
              <text class="bill-title">{{ bill.title }}</text>
              <text class="bill-time">{{ formatTime(bill.time) }}</text>
            </view>
            <text class="bill-amount" :class="{ 'income': bill.amount > 0 }">
              {{ bill.amount > 0 ? '+' : '' }}¥{{ Math.abs(bill.amount).toFixed(2) }}
            </text>
          </view>
        </block>
        
        <!-- 加载更多 -->
        <view class="load-more" v-if="hasMore">
          <text>加载中...</text>
        </view>
        <view class="load-more" v-else>
          <text>没有更多数据了</text>
        </view>
      </block>
      
      <!-- 空状态 -->
      <view class="empty-state" v-if="filteredBills.length === 0">
        <image class="empty-image" src="/static/images/empty_bill.png" mode="aspectFit"></image>
        <text class="empty-text">暂无账单记录</text>
      </view>
    </scroll-view>
    
    <!-- 账单详情弹窗 -->
    <uni-popup ref="billDetailPopup" type="bottom">
      <view class="bill-detail-popup">
        <view class="popup-header">
          <text class="popup-title">账单详情</text>
          <text class="close-icon" @click="closeBillDetail">×</text>
        </view>
        
        <view class="detail-content" v-if="selectedBill">
          <view class="detail-amount" :class="{ 'income': selectedBill.amount > 0 }">
            {{ selectedBill.amount > 0 ? '+' : '' }}¥{{ Math.abs(selectedBill.amount).toFixed(2) }}
          </view>
          
          <view class="detail-item">
            <text class="detail-label">类型</text>
            <text class="detail-value">{{ selectedBill.title }}</text>
          </view>
          
          <view class="detail-item">
            <text class="detail-label">时间</text>
            <text class="detail-value">{{ formatFullDateTime(selectedBill.time) }}</text>
          </view>
          
          <view class="detail-item">
            <text class="detail-label">交易单号</text>
            <text class="detail-value">{{ selectedBill.orderNo }}</text>
          </view>
          
          <view class="detail-item">
            <text class="detail-label">支付方式</text>
            <text class="detail-value">{{ selectedBill.paymentMethod }}</text>
          </view>
          
          <view class="detail-item" v-if="selectedBill.remark">
            <text class="detail-label">备注</text>
            <text class="detail-value">{{ selectedBill.remark }}</text>
          </view>
          
          <view class="detail-actions">
            <button class="action-button" @click="downloadBill">下载账单</button>
            <button class="action-button" @click="reportIssue">问题反馈</button>
          </view>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
import { getUserInfo, isLoggedIn, UserRole } from '@/utils/user.ts';

export default {
  data() {
    return {
      currentDate: this.getCurrentYearMonth(),
      selectedType: 'all',
      billTypes: [
        { label: '全部', value: 'all' },
        { label: '支出', value: 'expense' },
        { label: '收入', value: 'income' }
      ],
      bills: [],
      monthlyExpense: '0.00',
      monthlyIncome: '0.00',
      page: 1,
      pageSize: 10,
      hasMore: true,
      isRefreshing: false,
      selectedBill: null
    };
  },
  computed: {
    filteredBills() {
      if (this.selectedType === 'all') {
        return this.bills;
      } else if (this.selectedType === 'expense') {
        return this.bills.filter(bill => bill.amount < 0);
      } else {
        return this.bills.filter(bill => bill.amount > 0);
      }
    },
    groupedBills() {
      const groups = {};
      this.filteredBills.forEach(bill => {
        const date = new Date(bill.time).toISOString().split('T')[0];
        if (!groups[date]) {
          groups[date] = [];
        }
        groups[date].push(bill);
      });
      return groups;
    }
  },
  onLoad() {
    // 检查用户是否登录
    if (!isLoggedIn()) {
      uni.showToast({
        title: '请先登录',
        icon: 'none'
      });
      setTimeout(() => {
        uni.redirectTo({
          url: '/pages/login/login'
        });
      }, 1500);
      return;
    }
    
    // 检查用户角色是否为C端用户
    const userInfo = getUserInfo();
    if (userInfo.role !== UserRole.CUSTOMER) {
      uni.showToast({
        title: '无权访问此页面',
        icon: 'none'
      });
      setTimeout(() => {
        uni.switchTab({
          url: '/pages/index/index'
        });
      }, 1500);
      return;
    }
    
    // 加载账单数据
    this.loadBillData();
  },
  methods: {
    getCurrentYearMonth() {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    },
    formatDate(dateStr) {
      const [year, month] = dateStr.split('-');
      return `${year}年${month}月`;
    },
    formatGroupDate(dateStr) {
      const date = new Date(dateStr);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (date.toDateString() === today.toDateString()) {
        return '今天';
      } else if (date.toDateString() === yesterday.toDateString()) {
        return '昨天';
      } else {
        return `${date.getMonth() + 1}月${date.getDate()}日`;
      }
    },
    formatTime(timestamp) {
      const date = new Date(timestamp);
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${hours}:${minutes}`;
    },
    formatFullDateTime(timestamp) {
      const date = new Date(timestamp);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    },
    dateChange(e) {
      this.currentDate = e.detail.value;
      this.page = 1;
      this.bills = [];
      this.hasMore = true;
      this.loadBillData();
    },
    selectType(type) {
      this.selectedType = type;
    },
    getDayTotal(bills) {
      return bills.reduce((sum, bill) => sum + bill.amount, 0);
    },
    getIconText(icon) {
      // 这里可以根据icon名称返回对应的图标文本或Unicode
      const iconMap = {
        'food': '🍔',
        'shopping': '🛒',
        'transport': '🚗',
        'entertainment': '🎬',
        'medical': '💊',
        'education': '📚',
        'salary': '💰',
        'transfer': '🔄',
        'refund': '↩️',
        'other': '📝'
      };
      return iconMap[icon] || '📝';
    },
    loadBillData() {
      uni.showLoading({
        title: '加载中...'
      });
      
      // 模拟网络请求获取账单数据
      setTimeout(() => {
        // 解析当前选择的年月
        const [year, month] = this.currentDate.split('-');
        
        // 生成模拟数据
        const newBills = this.generateMockBills(parseInt(year), parseInt(month), this.page, this.pageSize);
        
        if (this.page === 1) {
          this.bills = newBills;
          
          // 计算月度收支统计
          let expense = 0;
          let income = 0;
          
          this.bills.forEach(bill => {
            if (bill.amount < 0) {
              expense += Math.abs(bill.amount);
            } else {
              income += bill.amount;
            }
          });
          
          this.monthlyExpense = expense.toFixed(2);
          this.monthlyIncome = income.toFixed(2);
        } else {
          this.bills = [...this.bills, ...newBills];
        }
        
        // 判断是否还有更多数据
        this.hasMore = newBills.length === this.pageSize;
        
        uni.hideLoading();
        if (this.isRefreshing) {
          this.isRefreshing = false;
        }
      }, 1000);
    },
    generateMockBills(year, month, page, pageSize) {
      const bills = [];
      const daysInMonth = new Date(year, month, 0).getDate();
      const startIdx = (page - 1) * pageSize;
      
      // 如果已经超过了当月的天数，则返回空数组
      if (startIdx >= daysInMonth) {
        return [];
      }
      
      // 确定生成数据的天数范围
      const endDay = Math.min(startIdx + pageSize, daysInMonth);
      
      // 为每一天生成1-3条账单记录
      for (let day = startIdx + 1; day <= endDay; day++) {
        const recordCount = Math.floor(Math.random() * 3) + 1;
        
        for (let i = 0; i < recordCount; i++) {
          // 随机生成账单类型和金额
          const isExpense = Math.random() > 0.3; // 70%概率是支出
          const amount = isExpense ? 
            -(Math.random() * 200 + 10).toFixed(2) : 
            (Math.random() * 1000 + 100).toFixed(2);
          
          // 随机生成账单分类和图标
          let title, icon;
          if (isExpense) {
            const expenseTypes = [
              { title: '餐饮美食', icon: 'food' },
              { title: '购物消费', icon: 'shopping' },
              { title: '交通出行', icon: 'transport' },
              { title: '休闲娱乐', icon: 'entertainment' },
              { title: '医疗健康', icon: 'medical' },
              { title: '教育培训', icon: 'education' }
            ];
            const randomType = expenseTypes[Math.floor(Math.random() * expenseTypes.length)];
            title = randomType.title;
            icon = randomType.icon;
          } else {
            const incomeTypes = [
              { title: '工资收入', icon: 'salary' },
              { title: '转账收款', icon: 'transfer' },
              { title: '退款返还', icon: 'refund' },
              { title: '其他收入', icon: 'other' }
            ];
            const randomType = incomeTypes[Math.floor(Math.random() * incomeTypes.length)];
            title = randomType.title;
            icon = randomType.icon;
          }
          
          // 随机生成时间
          const hours = Math.floor(Math.random() * 24);
          const minutes = Math.floor(Math.random() * 60);
          const seconds = Math.floor(Math.random() * 60);
          const time = new Date(year, month - 1, day, hours, minutes, seconds).getTime();
          
          // 随机生成支付方式
          const paymentMethods = ['微信支付', '支付宝', '银联云闪付', '现金'];
          const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
          
          // 生成随机订单号
          const orderNo = `ORDER${year}${month}${day}${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`;
          
          // 随机生成备注
          const remarks = [
            '',
            '日常消费',
            '家庭开支',
            '公司报销',
            '朋友聚餐',
            '购物消费'
          ];
          const remark = remarks[Math.floor(Math.random() * remarks.length)];
          
          bills.push({
            id: `bill-${year}${month}${day}-${i}`,
            title,
            amount: parseFloat(amount),
            time,
            type: isExpense ? 'expense' : 'income',
            icon,
            orderNo,
            paymentMethod,
            remark
          });
        }
      }
      
      // 按时间倒序排序
      return bills.sort((a, b) => b.time - a.time);
    },
    loadMore() {
      if (this.hasMore) {
        this.page++;
        this.loadBillData();
      }
    },
    onRefresh() {
      this.isRefreshing = true;
      this.page = 1;
      this.loadBillData();
    },
    viewBillDetail(bill) {
      this.selectedBill = bill;
      this.$refs.billDetailPopup.open();
    },
    closeBillDetail() {
      this.$refs.billDetailPopup.close();
    },
    downloadBill() {
      uni.showToast({
        title: '账单下载中...',
        icon: 'loading',
        duration: 2000
      });
      
      // 模拟下载过程
      setTimeout(() => {
        uni.showToast({
          title: '账单已保存到手机',
          icon: 'success'
        });
      }, 2000);
    },
    reportIssue() {
      uni.navigateTo({
        url: '/pages/customer/feedback'
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.bill-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f8f8f8;
}

.nav-bar {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  position: relative;
  padding: 0 15px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.nav-title {
  font-size: 18px;
  font-weight: 500;
  color: #333333;
}

.bill-summary {
  background-color: #ffffff;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-around;
  margin-top: 10px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.summary-label {
  font-size: 14px;
  color: #666666;
  margin-bottom: 5px;
}

.summary-value {
  font-size: 20px;
  font-weight: bold;
  color: #333333;
}

.summary-value.income {
  color: #07c160;
}

.divider {
  width: 1px;
  height: 30px;
  background-color: #eeeeee;
}

.filter-section {
  background-color: #ffffff;
  padding: 15px;
  margin-top: 10px;
}

.date-filter {
  margin-bottom: 15px;
}

.date-picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 15px;
  background-color: #f5f5f5;
  border-radius: 20px;
  width: 120px;
}

.icon-down {
  font-size: 12px;
  color: #999999;
}

.type-filter {
  display: flex;
  border-radius: 20px;
  background-color: #f5f5f5;
  padding: 3px;
  width: 100%;
}

.type-item {
  flex: 1;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #666666;
  border-radius: 17px;
}

.type-item.active {
  background-color: #ffffff;
  color: #007aff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.bill-list {
  flex: 1;
  margin-top: 10px;
}

.date-header {
  padding: 10px 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #f8f8f8;
}

.date-text {
  font-size: 14px;
  color: #666666;
}

.date-amount {
  font-size: 14px;
  color: #333333;
}

.date-amount.income {
  color: #07c160;
}

.bill-item {
  display: flex;
  align-items: center;
  padding: 15px;
  background-color: #ffffff;
  border-bottom: 1px solid #f0f0f0;
}

.bill-icon {
  width: 40px;
  height: 40px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.bill-icon.expense {
  background-color: #ffecec;
}

.bill-icon.income {
  background-color: #e8f7ef;
}

.bill-icon .iconfont {
  font-size: 20px;
}

.bill-info {
  flex: 1;
}

.bill-title {
  font-size: 16px;
  color: #333333;
  margin-bottom: 5px;
}

.bill-time {
  font-size: 12px;
  color: #999999;
}

.bill-amount {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
}

.bill-amount.income {
  color: #07c160;
}

.load-more {
  padding: 15px 0;
  text-align: center;
  color: #999999;
  font-size: 14px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 0;
}

.empty-image {
  width: 120px;
  height: 120px;
  margin-bottom: 15px;
}

.empty-text {
  font-size: 14px;
  color: #999999;
}

.bill-detail-popup {
  background-color: #ffffff;
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
  padding-bottom: 30px;
  max-height: 70vh;
}

.popup-header {
  padding: 15px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  border-bottom: 1px solid #f0f0f0;
}

.popup-title {
  font-size: 18px;
  font-weight: 500;
  color: #333333;
}

.close-icon {
  position: absolute;
  right: 15px;
  font-size: 24px;
  color: #999999;
}

.detail-content {
  padding: 20px;
}

.detail-amount {
  font-size: 30px;
  font-weight: bold;
  color: #333333;
  text-align: center;
  margin-bottom: 30px;
}

.detail-amount.income {
  color: #07c160;
}

.detail-item {
  display: flex;
  margin-bottom: 15px;
}

.detail-label {
  width: 80px;
  font-size: 14px;
  color: #666666;
}

.detail-value {
  flex: 1;
  font-size: 14px;
  color: #333333;
}

.detail-actions {
  display: flex;
  justify-content: space-around;
  margin-top: 30px;
}

.action-button {
  width: 45%;
  height: 40px;
  border-radius: 20px;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
  color: #333333;
}
</style>