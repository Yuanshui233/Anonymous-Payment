<template>
  <view class="login-container">
    <view class="logo-area">
      <image class="logo" src="/static/logo.png" mode="aspectFit"></image>
      <text class="app-name">支付小程序</text>
    </view>
    
    <view class="form-area">
      <view class="input-group">
        <text class="label">手机号</text>
        <input type="number" v-model="phone" placeholder="请输入手机号" :maxlength="11" />
      </view>
      
      <!-- 暂时关闭短信验证
      <view class="input-group">
        <text class="label">验证码</text>
        <view class="code-input-group">
          <input type="number" v-model="code" placeholder="请输入验证码" :maxlength="6" />
          <button class="code-btn" @click="sendCode">{{ codeText }}</button>
        </view>
      </view>
      -->
    </view>
    
    <button class="login-btn" @click="login">登录</button>
    
    <!-- 暂时关闭协议提示
    <view class="agreement">
      <text>登录即表示同意</text>
      <text class="link">《用户协议》</text>
      <text>和</text>
      <text class="link">《隐私政策》</text>
    </view>
    -->
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { UserRole, login as userLogin } from '@/utils/user';

const phone = ref('');
const code = ref('');
const codeText = ref('获取验证码');
const isAgree = ref(false);

// 发送验证码
const sendCode = () => {
  if (phone.value.length !== 11) {
    uni.showToast({
      title: '请输入正确的手机号',
      icon: 'none'
    });
    return;
  }
  
  // 模拟发送验证码
  let countdown = 3;
  codeText.value = `${countdown}s`;
  
  const timer = setInterval(() => {
    countdown--;
    if (countdown <= 0) {
      clearInterval(timer);
      codeText.value = '获取验证码';
    } else {
      codeText.value = `${countdown}s`;
    }
  }, 1000);
};

// 登录
const login = () => {
  if (phone.value.length !== 11) {
    uni.showToast({
      title: '请输入正确的手机号',
      icon: 'none'
    });
    return;
  }
  
  // 暂时关闭短信验证
  // if (code.value.length !== 6) {
  //   uni.showToast({
  //     title: '请输入6位验证码',
  //     icon: 'none'
  //   });
  //   return;
  // }
  
  // 暂时关闭协议检查
  // if (!isAgree.value) {
  //   uni.showToast({
  //     title: '请阅读并同意用户协议和隐私政策',
  //     icon: 'none'
  //   });
  //   return;
  // }
  
  // 模拟登录
  uni.showLoading({
    title: '登录中...'
  });
  
  setTimeout(() => {
    uni.hideLoading();
    
    // 使用用户工具类处理登录逻辑
    userLogin({
      phone: phone.value,
      role: UserRole.C // 默认为C端用户
    });
    
    uni.showToast({
      title: '登录成功',
      icon: 'success'
    });
    
    // 跳转到首页
    uni.switchTab({
      url: '/pages/index/index'
    });
  }, 1500);
};

// 查看用户协议
const viewAgreement = () => {
  uni.showToast({
    title: '查看用户协议',
    icon: 'none'
  });
};

// 查看隐私政策
const viewPrivacy = () => {
  uni.showToast({
    title: '查看隐私政策',
    icon: 'none'
  });
};
</script>

<style>
.login-container {
  padding: 40rpx;
}

.logo-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 80rpx;
  margin-bottom: 80rpx;
}

.logo {
  width: 180rpx;
  height: 180rpx;
}

.app-name {
  font-size: 40rpx;
  font-weight: bold;
  margin-top: 20rpx;
}

.form-area {
  margin-bottom: 60rpx;
}

.input-group {
  margin-bottom: 30rpx;
}

.label {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 10rpx;
  display: block;
}

input {
  height: 90rpx;
  border: 1px solid #ddd;
  border-radius: 8rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
}

.code-input-group {
  display: flex;
  justify-content: space-between;
}

.code-input-group input {
  flex: 1;
}

.code-btn {
  width: 200rpx;
  height: 90rpx;
  line-height: 90rpx;
  font-size: 28rpx;
  margin-left: 20rpx;
  background-color: #f0f0f0;
  color: #333;
}

.login-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  background-color: #3cc51f;
  color: #fff;
  font-size: 32rpx;
  border-radius: 8rpx;
}

.agreement {
  font-size: 24rpx;
  color: #999;
  text-align: center;
  margin-top: 30rpx;
}

.link {
  color: #3cc51f;
}
</style>