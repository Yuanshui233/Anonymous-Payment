<template>
  <view class="order-detail-container">
    <!-- 顶部导航栏 -->
    <view class="nav-bar">
      <view class="back-icon" @click="goBack">〈</view>
      <text class="nav-title">订单详情</text>
    </view>
    
    <!-- 订单状态 -->
    <view class="order-status" :class="getStatusClass(order.status)">
      <view class="status-icon">
        <text class="iconfont" :class="getStatusIcon(order.status)">{{ getStatusIconText(order.status) }}</text>
      </view>
      <view class="status-info">
        <text class="status-text">{{ getStatusText(order.status) }}</text>
        <text class="status-desc">{{ getStatusDescription(order.status) }}</text>
      </view>
    </view>
    
    <!-- 订单信息 -->
    <view class="order-info-card">
      <view class="card-title">订单信息</view>
      
      <view class="info-item">
        <text class="info-label">订单编号</text>
        <view class="info-value-copy">
          <text class="info-value">{{ order.orderNo }}</text>
          <text class="copy-btn" @click="copyOrderNo">复制</text>
        </view>
      </view>
      
      <view class="info-item">
        <text class="info-label">创建时间</text>
        <text class="info-value">{{ formatDateTime(order.createTime) }}</text>
      </view>
      
      <view class="info-item">
        <text class="info-label">支付方式</text>
        <text class="info-value">{{ order.paymentMethod }}</text>
      </view>
      
      <view class="info-item">
        <text class="info-label">支付时间</text>
        <text class="info-value">{{ order.payTime ? formatDateTime(order.payTime) : '未支付' }}</text>
      </view>
      
      <view class="info-item" v-if="order.remark">
        <text class="info-label">备注</text>
        <text class="info-value">{{ order.remark }}</text>
      </view>
    </view>
    
    <!-- 商品信息 -->
    <view class="order-goods-card">
      <view class="card-title">商品信息</view>
      
      <view 
        class="goods-item"
        v-for="(item, index) in order.goods" 
        :key="index"
      >
        <image class="goods-image" :src="item.image" mode="aspectFill"></image>
        <view class="goods-info">
          <text class="goods-name">{{ item.name }}</text>
          <text class="goods-spec" v-if="item.spec">{{ item.spec }}</text>
          <view class="goods-price-qty">
            <text class="goods-price">¥{{ item.price.toFixed(2) }}</text>
            <text class="goods-qty">x{{ item.quantity }}</text>
          </view>
        </view>
      </view>
      
      <!-- 金额信息 -->
      <view class="amount-info">
        <view class="amount-item">
          <text class="amount-label">商品金额</text>
          <text class="amount-value">¥{{ getGoodsTotal().toFixed(2) }}</text>
        </view>
        
        <view class="amount-item" v-if="order.discount > 0">
          <text class="amount-label">优惠金额</text>
          <text class="amount-value discount">-¥{{ order.discount.toFixed(2) }}</text>
        </view>
        
        <view class="amount-item" v-if="order.deliveryFee > 0">
          <text class="amount-label">配送费</text>
          <text class="amount-value">¥{{ order.deliveryFee.toFixed(2) }}</text>
        </view>
        
        <view class="amount-item total">
          <text class="amount-label">实付金额</text>
          <text class="amount-value total">¥{{ order.totalAmount.toFixed(2) }}</text>
        </view>
      </view>
    </view>
    
    <!-- 商家信息 -->
    <view class="merchant-card">
      <view class="card-title">商家信息</view>
      
      <view class="merchant-info">
        <image class="merchant-logo" :src="order.merchant.logo" mode="aspectFill"></image>
        <view class="merchant-detail">
          <text class="merchant-name">{{ order.merchant.name }}</text>
          <text class="merchant-address">{{ order.merchant.address }}</text>
        </view>
        <view class="contact-btn" @click="contactMerchant">
          <text class="iconfont icon-phone">📞</text>
        </view>
      </view>
    </view>
    
    <!-- 底部操作按钮 -->
    <view class="bottom-actions">
      <block v-if="order.status === 'pending'">
        <button class="action-button secondary" @click="cancelOrder">取消订单</button>
        <button class="action-button primary" @click="payOrder">立即支付</button>
      </block>
      
      <block v-else-if="order.status === 'paid'">
        <button class="action-button secondary" @click="viewLogistics">查看物流</button>
        <button class="action-button primary" @click="confirmReceived">确认收货</button>
      </block>
      
      <block v-else-if="order.status === 'completed'">
        <button class="action-button secondary" @click="applyRefund">申请退款</button>
        <button class="action-button primary" @click="writeReview">评价订单</button>
      </block>
      
      <block v-else-if="order.status === 'cancelled'">
        <button class="action-button secondary" @click="deleteOrder">删除订单</button>
        <button class="action-button primary" @click="rebuyOrder">再次购买</button>
      </block>
      
      <block v-else>
        <button class="action-button secondary" @click="contactCustomerService">联系客服</button>
        <button class="action-button primary" @click="viewOrderDetail">订单详情</button>
      </block>
    </view>
  </view>
</template>

<script>
import { getUserInfo, isLoggedIn, UserRole } from '@/utils/user.ts';

export default {
  data() {
    return {
      orderId: '',
      order: {
        id: '',
        orderNo: '',
        status: 'paid', // pending, paid, shipped, completed, cancelled, refunded
        createTime: 0,
        payTime: 0,
        paymentMethod: '',
        totalAmount: 0,
        discount: 0,
        deliveryFee: 0,
        remark: '',
        goods: [],
        merchant: {
          id: '',
          name: '',
          logo: '',
          address: '',
          phone: ''
        }
      }
    };
  },
  onLoad(options) {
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
    
    if (options.id) {
      this.orderId = options.id;
      this.loadOrderDetail();
    }
  },
  methods: {
    loadOrderDetail() {
      uni.showLoading({
        title: '加载中...'
      });
      
      // 模拟网络请求获取订单详情
      setTimeout(() => {
        // 生成模拟订单数据
        this.order = this.generateMockOrderDetail(this.orderId);
        
        uni.hideLoading();
      }, 1000);
    },
    generateMockOrderDetail(orderId) {
      // 生成随机订单状态
      const statuses = ['pending', 'paid', 'shipped', 'completed', 'cancelled', 'refunded'];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      
      // 生成随机创建时间（过去7天内）
      const now = Date.now();
      const createTime = now - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000);
      
      // 生成随机支付时间（创建时间之后）
      const payTime = randomStatus !== 'pending' ? createTime + Math.floor(Math.random() * 30 * 60 * 1000) : 0;
      
      // 随机生成支付方式
      const paymentMethods = ['微信支付', '支付宝', '银联云闪付'];
      const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
      
      // 随机生成商品列表
      const goodsCount = Math.floor(Math.random() * 3) + 1;
      const goods = [];
      
      const goodsOptions = [
        {
          name: '高级羊毛衫',
          image: '/static/images/product1.jpg',
          price: 299.00,
          spec: '灰色, XL'
        },
        {
          name: '时尚休闲裤',
          image: '/static/images/product2.jpg',
          price: 199.00,
          spec: '黑色, 32码'
        },
        {
          name: '轻便运动鞋',
          image: '/static/images/product3.jpg',
          price: 499.00,
          spec: '白色, 42码'
        },
        {
          name: '纯棉T恤',
          image: '/static/images/product4.jpg',
          price: 99.00,
          spec: '蓝色, L'
        },
        {
          name: '真皮钱包',
          image: '/static/images/product5.jpg',
          price: 399.00,
          spec: '棕色'
        }
      ];
      
      for (let i = 0; i < goodsCount; i++) {
        const randomGoodsIndex = Math.floor(Math.random() * goodsOptions.length);
        const quantity = Math.floor(Math.random() * 3) + 1;
        
        goods.push({
          ...goodsOptions[randomGoodsIndex],
          quantity
        });
      }
      
      // 计算商品总金额
      const goodsTotal = goods.reduce((sum, item) => sum + item.price * item.quantity, 0);
      
      // 随机生成优惠金额（0-50元）
      const discount = Math.random() > 0.5 ? Math.floor(Math.random() * 50) : 0;
      
      // 随机生成配送费（0-20元）
      const deliveryFee = Math.random() > 0.3 ? Math.floor(Math.random() * 20) : 0;
      
      // 计算实付金额
      const totalAmount = goodsTotal - discount + deliveryFee;
      
      // 随机生成备注
      const remarks = [
        '',
        '请尽快发货',
        '周末送达',
        '电话联系',
        '放到门卫处'
      ];
      const remark = remarks[Math.floor(Math.random() * remarks.length)];
      
      // 随机生成商家信息
      const merchants = [
        {
          id: 'merchant1',
          name: '优品服饰旗舰店',
          logo: '/static/images/merchant1.jpg',
          address: '北京市朝阳区建国路88号',
          phone: '010-12345678'
        },
        {
          id: 'merchant2',
          name: '时尚前线专卖店',
          logo: '/static/images/merchant2.jpg',
          address: '上海市静安区南京西路123号',
          phone: '021-87654321'
        },
        {
          id: 'merchant3',
          name: '潮流服饰生活馆',
          logo: '/static/images/merchant3.jpg',
          address: '广州市天河区天河路45号',
          phone: '020-56781234'
        }
      ];
      const merchant = merchants[Math.floor(Math.random() * merchants.length)];
      
      return {
        id: orderId,
        orderNo: `ORDER${createTime.toString().substring(0, 10)}`,
        status: randomStatus,
        createTime,
        payTime,
        paymentMethod,
        totalAmount,
        discount,
        deliveryFee,
        remark,
        goods,
        merchant
      };
    },
    formatDateTime(timestamp) {
      if (!timestamp) return '';
      
      const date = new Date(timestamp);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    },
    getStatusClass(status) {
      const statusClassMap = {
        'pending': 'status-pending',
        'paid': 'status-paid',
        'shipped': 'status-shipped',
        'completed': 'status-completed',
        'cancelled': 'status-cancelled',
        'refunded': 'status-refunded'
      };
      
      return statusClassMap[status] || '';
    },
    getStatusIcon(status) {
      const statusIconMap = {
        'pending': 'icon-pending',
        'paid': 'icon-paid',
        'shipped': 'icon-shipped',
        'completed': 'icon-completed',
        'cancelled': 'icon-cancelled',
        'refunded': 'icon-refunded'
      };
      
      return statusIconMap[status] || '';
    },
    getStatusIconText(status) {
      const statusIconTextMap = {
        'pending': '⏳',
        'paid': '💰',
        'shipped': '🚚',
        'completed': '✅',
        'cancelled': '❌',
        'refunded': '↩️'
      };
      
      return statusIconTextMap[status] || '';
    },
    getStatusText(status) {
      const statusTextMap = {
        'pending': '待支付',
        'paid': '已支付',
        'shipped': '已发货',
        'completed': '已完成',
        'cancelled': '已取消',
        'refunded': '已退款'
      };
      
      return statusTextMap[status] || '';
    },
    getStatusDescription(status) {
      const statusDescMap = {
        'pending': '请在30分钟内完成支付',
        'paid': '商家正在处理您的订单',
        'shipped': '商品正在配送中',
        'completed': '交易已完成',
        'cancelled': '订单已取消',
        'refunded': '退款已处理'
      };
      
      return statusDescMap[status] || '';
    },
    getGoodsTotal() {
      return this.order.goods.reduce((sum, item) => sum + item.price * item.quantity, 0);
    },
    copyOrderNo() {
      uni.setClipboardData({
        data: this.order.orderNo,
        success: () => {
          uni.showToast({
            title: '订单号已复制',
            icon: 'success'
          });
        }
      });
    },
    contactMerchant() {
      uni.makePhoneCall({
        phoneNumber: this.order.merchant.phone,
        fail: () => {
          uni.showToast({
            title: '拨打电话失败',
            icon: 'none'
          });
        }
      });
    },
    goBack() {
      uni.navigateBack();
    },
    cancelOrder() {
      uni.showModal({
        title: '取消订单',
        content: '确定要取消该订单吗？',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({
              title: '处理中...'
            });
            
            // 模拟网络请求
            setTimeout(() => {
              this.order.status = 'cancelled';
              uni.hideLoading();
              uni.showToast({
                title: '订单已取消',
                icon: 'success'
              });
            }, 1000);
          }
        }
      });
    },
    payOrder() {
      uni.navigateTo({
        url: `/pages/customer/payment?amount=${this.order.totalAmount.toFixed(2)}&orderId=${this.order.id}`
      });
    },
    viewLogistics() {
      uni.showToast({
        title: '查看物流功能开发中',
        icon: 'none'
      });
    },
    confirmReceived() {
      uni.showModal({
        title: '确认收货',
        content: '确认已收到商品吗？',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({
              title: '处理中...'
            });
            
            // 模拟网络请求
            setTimeout(() => {
              this.order.status = 'completed';
              uni.hideLoading();
              uni.showToast({
                title: '已确认收货',
                icon: 'success'
              });
            }, 1000);
          }
        }
      });
    },
    applyRefund() {
      uni.showToast({
        title: '申请退款功能开发中',
        icon: 'none'
      });
    },
    writeReview() {
      uni.showToast({
        title: '评价功能开发中',
        icon: 'none'
      });
    },
    deleteOrder() {
      uni.showModal({
        title: '删除订单',
        content: '确定要删除该订单吗？删除后将无法恢复。',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({
              title: '处理中...'
            });
            
            // 模拟网络请求
            setTimeout(() => {
              uni.hideLoading();
              uni.showToast({
                title: '订单已删除',
                icon: 'success'
              });
              
              // 返回上一页
              setTimeout(() => {
                uni.navigateBack();
              }, 1500);
            }, 1000);
          }
        }
      });
    },
    rebuyOrder() {
      uni.showToast({
        title: '再次购买功能开发中',
        icon: 'none'
      });
    },
    contactCustomerService() {
      uni.showToast({
        title: '客服功能开发中',
        icon: 'none'
      });
    },
    viewOrderDetail() {
      // 已经在订单详情页面，无需操作
    }
  }
};
</script>

<style lang="scss" scoped>
.order-detail-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f8f8f8;
  padding-bottom: 80px; // 为底部按钮留出空间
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

.back-icon {
  position: absolute;
  left: 15px;
  font-size: 18px;
  color: #333333;
}

.nav-title {
  font-size: 18px;
  font-weight: 500;
  color: #333333;
}

.order-status {
  padding: 20px 15px;
  display: flex;
  align-items: center;
}

.status-icon {
  width: 50px;
  height: 50px;
  border-radius: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.status-icon .iconfont {
  font-size: 24px;
  color: #ffffff;
}

.status-info {
  flex: 1;
}

.status-text {
  font-size: 18px;
  font-weight: 500;
  color: #ffffff;
  margin-bottom: 5px;
}

.status-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.status-pending {
  background-color: #ff9800;
}

.status-paid {
  background-color: #2196f3;
}

.status-shipped {
  background-color: #9c27b0;
}

.status-completed {
  background-color: #4caf50;
}

.status-cancelled {
  background-color: #9e9e9e;
}

.status-refunded {
  background-color: #f44336;
}

.order-info-card,
.order-goods-card,
.merchant-card {
  background-color: #ffffff;
  border-radius: 8px;
  margin: 10px 15px;
  padding: 15px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.card-title {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 15px;
  position: relative;
  padding-left: 10px;
}

.card-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 2px;
  height: 16px;
  width: 3px;
  background-color: #007aff;
  border-radius: 3px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-label {
  font-size: 14px;
  color: #666666;
}

.info-value {
  font-size: 14px;
  color: #333333;
}

.info-value-copy {
  display: flex;
  align-items: center;
}

.copy-btn {
  font-size: 12px;
  color: #007aff;
  margin-left: 5px;
  padding: 2px 5px;
  border: 1px solid #007aff;
  border-radius: 3px;
}

.goods-item {
  display: flex;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.goods-item:last-child {
  border-bottom: none;
}

.goods-image {
  width: 80px;
  height: 80px;
  border-radius: 4px;
  margin-right: 10px;
  background-color: #f5f5f5;
}

.goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.goods-name {
  font-size: 14px;
  color: #333333;
  margin-bottom: 5px;
}

.goods-spec {
  font-size: 12px;
  color: #999999;
  margin-bottom: 5px;
}

.goods-price-qty {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.goods-price {
  font-size: 14px;
  color: #333333;
  font-weight: 500;
}

.goods-qty {
  font-size: 14px;
  color: #999999;
}

.amount-info {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
}

.amount-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.amount-item:last-child {
  margin-bottom: 0;
}

.amount-label {
  font-size: 14px;
  color: #666666;
}

.amount-value {
  font-size: 14px;
  color: #333333;
}

.amount-value.discount {
  color: #ff3b30;
}

.amount-item.total {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #f0f0f0;
}

.amount-value.total {
  font-size: 16px;
  font-weight: bold;
  color: #ff3b30;
}

.merchant-info {
  display: flex;
  align-items: center;
}

.merchant-logo {
  width: 40px;
  height: 40px;
  border-radius: 20px;
  margin-right: 10px;
  background-color: #f5f5f5;
}

.merchant-detail {
  flex: 1;
}

.merchant-name {
  font-size: 14px;
  color: #333333;
  margin-bottom: 5px;
}

.merchant-address {
  font-size: 12px;
  color: #999999;
}

.contact-btn {
  width: 36px;
  height: 36px;
  border-radius: 18px;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.contact-btn .iconfont {
  font-size: 18px;
  color: #333333;
}

.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 15px;
  box-shadow: 0 -1px 5px rgba(0, 0, 0, 0.1);
}

.action-button {
  height: 40px;
  border-radius: 20px;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
  margin-left: 10px;
}

.action-button.primary {
  background-color: #007aff;
  color: #ffffff;
}

.action-button.secondary {
  background-color: #ffffff;
  color: #333333;
  border: 1px solid #dddddd;
}
</style>