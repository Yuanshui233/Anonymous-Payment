<template>
  <view class="payment-container">
    <!-- 顶部导航栏 -->
    <view class="nav-bar">
      <text class="nav-title">支付</text>
    </view>
    
    <!-- 支付金额输入 -->
    <view class="amount-input-section">
      <text class="currency-symbol">¥</text>
      <input 
        class="amount-input" 
        type="digit" 
        v-model="amount" 
        placeholder="0.00" 
        @input="validateAmount"
        focus
      />
    </view>
    
    <!-- 支付方式选择 -->
    <view class="payment-methods">
      <text class="section-title">支付方式</text>
      <view class="method-list">
        <view 
          v-for="(method, index) in paymentMethods" 
          :key="index"
          class="method-item"
          :class="{ 'selected': selectedMethod === method.id }"
          @click="selectPaymentMethod(method.id)"
        >
          <image class="method-icon" :src="method.icon" mode="aspectFit"></image>
          <view class="method-info">
            <text class="method-name">{{ method.name }}</text>
            <text class="method-desc" v-if="method.description">{{ method.description }}</text>
          </view>
          <view class="method-select">
            <view class="select-circle" :class="{ 'selected': selectedMethod === method.id }"></view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 备注信息 -->
    <view class="remark-section">
      <text class="section-title">备注信息</text>
      <textarea 
        class="remark-input" 
        v-model="remark" 
        placeholder="请输入备注信息（选填）"
        maxlength="100"
      ></textarea>
      <text class="remark-count">{{ remark.length }}/100</text>
    </view>
    
    <!-- 支付按钮 -->
    <view class="bottom-actions">
      <button 
        class="pay-button" 
        :disabled="!isValidAmount || !selectedMethod" 
        @click="handlePayment"
      >
        确认支付
      </button>
    </view>
    
    <!-- 支付确认弹窗 -->
    <uni-popup ref="paymentConfirmPopup" type="center">
      <view class="confirm-popup">
        <view class="popup-header">
          <text class="popup-title">确认支付</text>
        </view>
        <view class="popup-content">
          <text class="popup-amount">¥{{ amount }}</text>
          <text class="popup-method">支付方式：{{ getSelectedMethodName() }}</text>
          <text class="popup-remark" v-if="remark">备注：{{ remark }}</text>
        </view>
        <view class="popup-actions">
          <button class="cancel-button" @click="cancelPayment">取消</button>
          <button class="confirm-button" @click="confirmPayment">确认</button>
        </view>
      </view>
    </uni-popup>
    
    <!-- 支付结果弹窗 -->
    <uni-popup ref="paymentResultPopup" type="center">
      <view class="result-popup">
        <view class="result-icon" :class="paymentResult.success ? 'success' : 'fail'">
          <text class="iconfont" :class="paymentResult.success ? 'icon-success' : 'icon-fail'"></text>
        </view>
        <text class="result-title">{{ paymentResult.title }}</text>
        <text class="result-message">{{ paymentResult.message }}</text>
        <button class="result-button" @click="closeResultPopup">{{ paymentResult.buttonText }}</button>
      </view>
    </uni-popup>
  </view>
</template>

<script>
import { getUserInfo, isLoggedIn, UserRole } from '@/utils/user.ts';

export default {
  data() {
    return {
      amount: '',
      isValidAmount: false,
      remark: '',
      selectedMethod: 'wechat',
      paymentMethods: [
        {
          id: 'wechat',
          name: '微信支付',
          icon: '/static/images/wechat_pay.png',
          description: '推荐使用微信支付'
        },
        {
          id: 'alipay',
          name: '支付宝',
          icon: '/static/images/alipay.png',
          description: ''
        },
        {
          id: 'unionpay',
          name: '银联云闪付',
          icon: '/static/images/unionpay.png',
          description: ''
        }
      ],
      paymentResult: {
        success: false,
        title: '',
        message: '',
        buttonText: ''
      }
    };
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
  },
  methods: {
    validateAmount(e) {
      // 验证金额格式
      const value = e.detail.value;
      // 只允许输入数字和小数点，且最多两位小数
      const regex = /^\d+(\.\d{0,2})?$/;
      if (value && !regex.test(value)) {
        this.amount = this.amount.substring(0, this.amount.length - 1);
        return;
      }
      
      // 验证金额是否有效（大于0）
      this.isValidAmount = parseFloat(this.amount) > 0;
    },
    selectPaymentMethod(methodId) {
      this.selectedMethod = methodId;
    },
    getSelectedMethodName() {
      const method = this.paymentMethods.find(m => m.id === this.selectedMethod);
      return method ? method.name : '';
    },
    handlePayment() {
      if (!this.isValidAmount || !this.selectedMethod) {
        return;
      }
      
      // 显示支付确认弹窗
      this.$refs.paymentConfirmPopup.open();
    },
    cancelPayment() {
      // 关闭支付确认弹窗
      this.$refs.paymentConfirmPopup.close();
    },
    confirmPayment() {
      // 关闭支付确认弹窗
      this.$refs.paymentConfirmPopup.close();
      
      // 模拟支付过程
      uni.showLoading({
        title: '支付处理中...'
      });
      
      // 模拟网络请求延迟
      setTimeout(() => {
        uni.hideLoading();
        
        // 随机模拟支付成功或失败
        const isSuccess = Math.random() > 0.2; // 80%概率成功
        
        if (isSuccess) {
          this.paymentResult = {
            success: true,
            title: '支付成功',
            message: `成功支付 ¥${this.amount}`,
            buttonText: '查看订单'
          };
        } else {
          this.paymentResult = {
            success: false,
            title: '支付失败',
            message: '支付处理过程中出现错误，请重试',
            buttonText: '重新支付'
          };
        }
        
        // 显示支付结果弹窗
        this.$refs.paymentResultPopup.open();
      }, 2000);
    },
    closeResultPopup() {
      // 关闭支付结果弹窗
      this.$refs.paymentResultPopup.close();
      
      if (this.paymentResult.success) {
        // 支付成功，跳转到订单详情页
        uni.navigateTo({
          url: '/pages/customer/order-detail?id=123456'
        });
      } else {
        // 支付失败，重置支付方式，保留金额和备注
        this.selectedMethod = 'wechat';
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.payment-container {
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

.amount-input-section {
  background-color: #ffffff;
  padding: 30px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 10px;
}

.currency-symbol {
  font-size: 30px;
  font-weight: bold;
  color: #333333;
  margin-right: 5px;
}

.amount-input {
  font-size: 40px;
  font-weight: bold;
  color: #333333;
  width: 80%;
  text-align: left;
}

.payment-methods {
  background-color: #ffffff;
  padding: 15px;
  margin-top: 10px;
}

.section-title {
  font-size: 16px;
  color: #333333;
  margin-bottom: 15px;
  font-weight: 500;
}

.method-list {
  display: flex;
  flex-direction: column;
}

.method-item {
  display: flex;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;
}

.method-item:last-child {
  border-bottom: none;
}

.method-icon {
  width: 30px;
  height: 30px;
  margin-right: 15px;
}

.method-info {
  flex: 1;
}

.method-name {
  font-size: 16px;
  color: #333333;
}

.method-desc {
  font-size: 12px;
  color: #999999;
  margin-top: 5px;
}

.method-select {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.select-circle {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1px solid #dddddd;
  display: flex;
  align-items: center;
  justify-content: center;
}

.select-circle.selected {
  border-color: #007aff;
  background-color: #ffffff;
  position: relative;
}

.select-circle.selected::after {
  content: '';
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #007aff;
  position: absolute;
}

.remark-section {
  background-color: #ffffff;
  padding: 15px;
  margin-top: 10px;
  position: relative;
}

.remark-input {
  width: 100%;
  height: 100px;
  background-color: #f8f8f8;
  border-radius: 5px;
  padding: 10px;
  font-size: 14px;
  color: #333333;
}

.remark-count {
  position: absolute;
  right: 15px;
  bottom: 15px;
  font-size: 12px;
  color: #999999;
}

.bottom-actions {
  padding: 20px;
  margin-top: auto;
}

.pay-button {
  width: 100%;
  height: 50px;
  background-color: #007aff;
  color: #ffffff;
  font-size: 18px;
  font-weight: 500;
  border-radius: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pay-button:disabled {
  background-color: #cccccc;
}

.confirm-popup {
  width: 280px;
  background-color: #ffffff;
  border-radius: 10px;
  overflow: hidden;
}

.popup-header {
  padding: 15px;
  text-align: center;
  border-bottom: 1px solid #f0f0f0;
}

.popup-title {
  font-size: 18px;
  font-weight: 500;
  color: #333333;
}

.popup-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.popup-amount {
  font-size: 30px;
  font-weight: bold;
  color: #333333;
  margin-bottom: 15px;
}

.popup-method, .popup-remark {
  font-size: 14px;
  color: #666666;
  margin-bottom: 5px;
  align-self: flex-start;
}

.popup-actions {
  display: flex;
  border-top: 1px solid #f0f0f0;
}

.cancel-button, .confirm-button {
  flex: 1;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.cancel-button {
  color: #666666;
  border-right: 1px solid #f0f0f0;
}

.confirm-button {
  color: #007aff;
  font-weight: 500;
}

.result-popup {
  width: 280px;
  background-color: #ffffff;
  border-radius: 10px;
  padding: 30px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.result-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.result-icon.success {
  background-color: #07c160;
}

.result-icon.fail {
  background-color: #fa5151;
}

.result-icon .iconfont {
  font-size: 30px;
  color: #ffffff;
}

.result-title {
  font-size: 18px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 10px;
}

.result-message {
  font-size: 14px;
  color: #666666;
  margin-bottom: 20px;
  text-align: center;
}

.result-button {
  width: 100%;
  height: 40px;
  background-color: #007aff;
  color: #ffffff;
  font-size: 16px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>