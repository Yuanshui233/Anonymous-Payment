<template>
  <view class="merchant-detail" v-if="merchant">
    <view class="status-bar" :class="'status-' + merchant.status">
      {{ getStatusText(merchant.status) }}
    </view>
    
    <view class="header">
      <view class="title">商家详情</view>
    </view>
    
    <!-- 收益图表 -->
    <view class="chart-section">
      <view class="section-title">收益统计</view>
      <view class="time-filter">
        <text 
          class="filter-item" 
          :class="{ active: currentTimeFilter === 'day' }" 
          @click="changeTimeFilter('day')"
        >近7日</text>
        <text 
          class="filter-item" 
          :class="{ active: currentTimeFilter === 'month' }" 
          @click="changeTimeFilter('month')"
        >月收益</text>
        <text 
          class="filter-item" 
          :class="{ active: currentTimeFilter === 'year' }" 
          @click="changeTimeFilter('year')"
        >年收益</text>
      </view>
      
      <view class="chart-container">
        <view class="chart-y-axis">
          <text class="y-axis-label" v-for="(value, index) in yAxisLabels" :key="index">{{ value }}</text>
        </view>
        <view class="chart-content">
          <view class="chart-line">
            <template v-if="currentTimeFilter === 'day'">
              <view 
                v-for="(point, index) in chartDataDay" 
                :key="index"
                class="chart-point"
                :style="{ left: `${index * (100 / (chartDataDay.length - 1))}%`, bottom: `${point.value}%` }"
              ></view>
              <view 
                v-for="(point, index) in chartDataDay.slice(0, -1)" 
                :key="index"
                class="chart-line-segment"
                :style="{ 
                  left: `${index * (100 / (chartDataDay.length - 1))}%`, 
                  bottom: `${point.value}%`,
                  width: `${100 / (chartDataDay.length - 1)}%`,
                  transform: `rotate(${Math.atan((chartDataDay[index + 1].value - point.value) / (100 / (chartDataDay.length - 1)))}rad)`,
                  transformOrigin: 'left bottom'
                }"
              ></view>
            </template>
            <template v-else-if="currentTimeFilter === 'month'">
              <!-- 月收益图表 -->
              <view 
                v-for="(point, index) in chartDataMonth" 
                :key="index"
                class="chart-point"
                :style="{ left: `${index * (100 / (chartDataMonth.length - 1))}%`, bottom: `${point.value}%` }"
              ></view>
              <view 
                v-for="(point, index) in chartDataMonth.slice(0, -1)" 
                :key="index"
                class="chart-line-segment"
                :style="{ 
                  left: `${index * (100 / (chartDataMonth.length - 1))}%`, 
                  bottom: `${point.value}%`,
                  width: `${100 / (chartDataMonth.length - 1)}%`,
                  transform: `rotate(${Math.atan((chartDataMonth[index + 1].value - point.value) / (100 / (chartDataMonth.length - 1)))}rad)`,
                  transformOrigin: 'left bottom'
                }"
              ></view>
            </template>
            <template v-else>
              <!-- 年收益图表 -->
              <view 
                v-for="(point, index) in chartDataYear" 
                :key="index"
                class="chart-point"
                :style="{ left: `${index * (100 / (chartDataYear.length - 1))}%`, bottom: `${point.value}%` }"
              ></view>
              <view 
                v-for="(point, index) in chartDataYear.slice(0, -1)" 
                :key="index"
                class="chart-line-segment"
                :style="{ 
                  left: `${index * (100 / (chartDataYear.length - 1))}%`, 
                  bottom: `${point.value}%`,
                  width: `${100 / (chartDataYear.length - 1)}%`,
                  transform: `rotate(${Math.atan((chartDataYear[index + 1].value - point.value) / (100 / (chartDataYear.length - 1)))}rad)`,
                  transformOrigin: 'left bottom'
                }"
              ></view>
            </template>
          </view>
          <view class="chart-x-axis">
            <text class="x-axis-label" v-for="(label, index) in xAxisLabels" :key="index">{{ label }}</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 交易记录 -->
    <view class="transaction-section">
      <view class="section-title">交易记录</view>
      <view class="transaction-list">
        <view class="transaction-item" v-for="(item, index) in transactions" :key="index">
          <view class="transaction-info">
            <text class="transaction-id">{{ item.id }}</text>
            <text class="transaction-time">{{ item.time }}</text>
          </view>
          <text class="transaction-amount">¥ {{ item.amount }}</text>
        </view>
      </view>
    </view>
    
    <view class="detail-card">
      <view class="section">
        <view class="section-title">基本信息</view>
        <view class="info-item">
          <text class="label">商家名称</text>
          <text class="value">{{ merchant.name }}</text>
        </view>
        <view class="info-item">
          <text class="label">商家地址</text>
          <text class="value">{{ merchant.address }}</text>
        </view>
        <view class="info-item">
          <text class="label">联系人</text>
          <text class="value">{{ merchant.contactPerson }}</text>
        </view>
        <view class="info-item">
          <text class="label">联系电话</text>
          <text class="value">{{ merchant.contactPhone }}</text>
        </view>
        <view class="info-item">
          <text class="label">申请时间</text>
          <text class="value">{{ merchant.applyTime }}</text>
        </view>
      </view>
      
      <view class="section">
        <view class="section-title">营业执照</view>
        <image 
          src="/static/license-example.png" 
          mode="aspectFit" 
          class="license-image"
          @click="previewImage('/static/license-example.png')"
        ></image>
      </view>
      
      <view class="section">
        <view class="section-title">经营范围</view>
        <view class="business-scope">
          {{ merchant.businessScope || '餐饮服务、食品销售、饮料销售、日用百货零售' }}
        </view>
      </view>
      
      <view class="section">
        <view class="section-title">店铺照片</view>
        <scroll-view scroll-x class="shop-photos">
          <view 
            v-for="(photo, index) in shopPhotos" 
            :key="index"
            class="photo-item"
          >
            <image 
              :src="photo" 
              mode="aspectFill" 
              @click="previewImages(shopPhotos, index)"
            ></image>
          </view>
        </scroll-view>
      </view>
      
      <view class="section" v-if="merchant.status === 'pending'">
        <view class="section-title">审核操作</view>
        <view class="audit-form">
          <view class="form-item">
            <text class="form-label">审核备注</text>
            <textarea 
              v-model="auditRemark" 
              placeholder="请输入审核备注信息"
              class="audit-remark"
            ></textarea>
          </view>
          <view class="audit-buttons">
            <button class="reject-btn" @click="auditMerchant('rejected')">拒绝申请</button>
            <button class="approve-btn" @click="auditMerchant('approved')">通过申请</button>
          </view>
        </view>
      </view>
      
      <view class="section" v-else>
        <view class="section-title">审核记录</view>
        <view class="audit-record">
          <view class="info-item">
            <text class="label">审核结果</text>
            <text :class="['value', 'text-' + merchant.status]">{{ getStatusText(merchant.status) }}</text>
          </view>
          <view class="info-item">
            <text class="label">审核时间</text>
            <text class="value">{{ merchant.auditTime || '2023-06-02 14:30' }}</text>
          </view>
          <view class="info-item">
            <text class="label">审核人员</text>
            <text class="value">{{ merchant.auditor || '张三' }}</text>
          </view>
          <view class="info-item">
            <text class="label">审核备注</text>
            <text class="value">{{ merchant.auditRemark || '资料齐全，符合入驻条件' }}</text>
          </view>
        </view>
      </view>
    </view>
    
    <view class="action-bar">
      <button class="back-btn" @click="goBack">返回列表</button>
      <button class="contact-btn" @click="contactMerchant">联系商家</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app'
import { UserRole, isLoggedIn, getUserInfo } from '@/utils/user';

// 商家ID
const merchantId = ref<number>(0);

// 商家详情
const merchant = ref<any>(null);

// 审核备注
const auditRemark = ref('');

// 店铺照片示例
const shopPhotos = [
  '/static/shop-photo1.png',
  '/static/shop-photo2.png',
  '/static/shop-photo3.png'
];

// 时间过滤器
const currentTimeFilter = ref('day');

// 图表数据 - 近7日
const chartDataDay = ref([
  { label: '5-20', value: 30 },
  { label: '5-21', value: 45 },
  { label: '5-22', value: 25 },
  { label: '5-23', value: 60 },
  { label: '5-24', value: 40 },
  { label: '5-25', value: 70 },
  { label: '5-26', value: 55 }
]);

// 图表数据 - 月收益
const chartDataMonth = ref([
  { label: '1周', value: 20 },
  { label: '2周', value: 35 },
  { label: '3周', value: 45 },
  { label: '4周', value: 60 },
  { label: '5周', value: 50 }
]);

// 图表数据 - 年收益
const chartDataYear = ref([
  { label: '1月', value: 15 },
  { label: '2月', value: 25 },
  { label: '3月', value: 35 },
  { label: '4月', value: 30 },
  { label: '5月', value: 45 },
  { label: '6月', value: 55 },
  { label: '7月', value: 50 },
  { label: '8月', value: 65 },
  { label: '9月', value: 60 },
  { label: '10月', value: 70 },
  { label: '11月', value: 75 },
  { label: '12月', value: 85 }
]);

// 坐标轴标签
const xAxisLabels = computed(() => {
  if (currentTimeFilter.value === 'day') {
    return chartDataDay.value.map(item => item.label);
  } else if (currentTimeFilter.value === 'month') {
    return chartDataMonth.value.map(item => item.label);
  } else {
    return chartDataYear.value.map(item => item.label);
  }
});

const yAxisLabels = ref(['0', '500', '1000', '1500', '2000']);

// 交易记录
const transactions = ref([
  { id: 'T-0729750848', time: '2023-05-26 10:23', amount: '1500.00' },
  { id: 'T-0729750849', time: '2023-05-25 14:45', amount: '1500.00' },
  { id: 'T-0729750850', time: '2023-05-24 09:30', amount: '1500.00' },
  { id: 'T-0729750851', time: '2023-05-23 16:15', amount: '1500.00' },
  { id: 'T-0729750852', time: '2023-05-22 11:40', amount: '1500.00' },
  { id: 'T-0729750853', time: '2023-05-21 13:20', amount: '1500.00' },
  { id: 'T-0729750854', time: '2023-05-20 15:55', amount: '1500.00' }
]);

// 切换时间过滤器
const changeTimeFilter = (filter: string) => {
  currentTimeFilter.value = filter;
};

// 页面加载
onLoad((options) => {
  try {
    // 检查用户角色
    if (!isLoggedIn()) {
      uni.showToast({
        title: '请先登录',
        icon: 'none'
      });
      uni.navigateTo({
        url: '/pages/login/login'
      });
      return;
    }
    
    const userInfo = getUserInfo();
    if (userInfo.role !== UserRole.Platform) {
      uni.showToast({
        title: '无权访问该页面',
        icon: 'none'
      });
      uni.switchTab({
        url: '/pages/index/index'
      });
      return;
    }
    
    // 获取商家ID或名称
    if (options?.id) {
      merchantId.value = parseInt(options.id);
      // 使用setTimeout延迟执行，避免页面渲染阻塞
      setTimeout(() => {
        fetchMerchantDetail();
      }, 0);
    } else if (options?.name) {
      // 如果是通过名称跳转过来的，查找对应商家
      // 先设置一个默认值，避免页面空白
      merchant.value = {
        id: 0,
        name: decodeURIComponent(options.name),
        status: 'pending',
        address: '加载中...',
        contactPerson: '加载中...',
        contactPhone: '',
        applyTime: '加载中...'
      };
      
      // 使用setTimeout延迟执行，避免页面渲染阻塞
      setTimeout(() => {
        try {
          fetchMerchantByName(decodeURIComponent(options.name));
        } catch (error) {
          console.error('解析商家名称出错:', error);
          // 如果解码失败，尝试直接使用原始名称
          fetchMerchantByName(options.name);
        }
      }, 0);
    } else {
      uni.showToast({
        title: '参数错误',
        icon: 'none'
      });
      goBack();
    }
  } catch (error) {
    console.error('页面加载出错:', error);
    uni.showToast({
      title: '页面加载出错',
      icon: 'none'
    });
  }
});

// 获取商家详情
const fetchMerchantDetail = () => {
  // 模拟获取商家详情
  // 实际应用中应该从服务器获取数据
  const mockMerchants = [
    {
      id: 1,
      name: '星巴克咖啡（科技园店）',
      address: '深圳市南山区科技园南区8栋101',
      contactPerson: '张经理',
      contactPhone: '13800138000',
      status: 'pending',
      applyTime: '2023-06-01 10:30',
      businessScope: '咖啡制作与销售、饮品、简餐、零食、咖啡相关器具销售'
    },
    {
      id: 2,
      name: '麦当劳（世界之窗店）',
      address: '深圳市南山区世界之窗商业街A1-01',
      contactPerson: '李经理',
      contactPhone: '13900139000',
      status: 'approved',
      applyTime: '2023-05-28 14:20',
      auditTime: '2023-05-29 09:15',
      auditor: '王五',
      auditRemark: '资料齐全，符合入驻条件',
      businessScope: '快餐服务、汉堡、薯条、饮料等快餐食品制作与销售'
    },
    {
      id: 3,
      name: '沃尔玛超市',
      address: '深圳市南山区科技园北区10栋101',
      contactPerson: '王经理',
      contactPhone: '13700137000',
      status: 'approved',
      applyTime: '2023-05-15 09:30',
      auditTime: '2023-05-16 10:45',
      auditor: '李四',
      auditRemark: '资料齐全，符合入驻条件',
      businessScope: '零售百货、食品、日用品、电器等综合商品销售'
    },
    {
      id: 4,
      name: '优衣库（海岸城店）',
      address: '深圳市南山区海岸城购物中心2楼2A-12',
      contactPerson: '王经理',
      contactPhone: '13700137000',
      status: 'rejected',
      applyTime: '2023-05-25 09:15',
      auditTime: '2023-05-26 11:30',
      auditor: '李四',
      auditRemark: '营业执照已过期，请更新后重新提交',
      businessScope: '服装、服饰、鞋帽、箱包等零售'
    },
    {
      id: 4,
      name: '喜茶（万象天地店）',
      address: '深圳市南山区万象天地购物中心L1-18',
      contactPerson: '刘经理',
      contactPhone: '13600136000',
      status: 'pending',
      applyTime: '2023-06-02 16:40',
      businessScope: '茶饮品制作与销售、甜品、零食'
    }
  ];
  
  const result = mockMerchants.find(item => item.id === merchantId.value);
  if (result) {
    merchant.value = result;
  } else {
    uni.showToast({
      title: '商家不存在',
      icon: 'none'
    });
    goBack();
  }
};

// 通过商家名称查找商家
const fetchMerchantByName = (name: string) => {
  // 模拟通过名称查找商家
  const mockMerchants = [
    {
      id: 1,
      name: '星巴克咖啡（科技园店）',
      address: '深圳市南山区科技园南区8栋101',
      contactPerson: '张经理',
      contactPhone: '13800138000',
      status: 'pending',
      applyTime: '2023-06-01 10:30',
      businessScope: '咖啡制作与销售、饮品、简餐、零食、咖啡相关器具销售'
    },
    {
      id: 2,
      name: '麦当劳（世界之窗店）',
      address: '深圳市南山区世界之窗商业街A1-01',
      contactPerson: '李经理',
      contactPhone: '13900139000',
      status: 'approved',
      applyTime: '2023-05-28 14:20',
      auditTime: '2023-05-29 09:15',
      auditor: '王五',
      auditRemark: '资料齐全，符合入驻条件',
      businessScope: '快餐服务、汉堡、薯条、饮料等快餐食品制作与销售'
    },
    {
      id: 3,
      name: '沃尔玛超市1号店',
      address: '深圳市南山区科技园北区10栋101',
      contactPerson: '王经理',
      contactPhone: '13700137000',
      status: 'approved',
      applyTime: '2023-05-15 09:30',
      auditTime: '2023-05-16 10:45',
      auditor: '李四',
      auditRemark: '资料齐全，符合入驻条件',
      businessScope: '零售百货、食品、日用品、电器等综合商品销售'
    },
    {
      id: 4,
      name: '沃尔玛超市2号店',
      address: '深圳市南山区海岸城购物中心2楼2A-12',
      contactPerson: '王经理',
      contactPhone: '13700137000',
      status: 'approved',
      applyTime: '2023-05-25 09:15',
      auditTime: '2023-05-26 11:30',
      auditor: '李四',
      auditRemark: '资料齐全，符合入驻条件',
      businessScope: '零售百货、食品、日用品、电器等综合商品销售'
    },
    {
      id: 5,
      name: '沃尔玛超市3号店',
      address: '深圳市南山区万象天地购物中心L1-18',
      contactPerson: '刘经理',
      contactPhone: '13600136000',
      status: 'approved',
      applyTime: '2023-06-02 16:40',
      businessScope: '零售百货、食品、日用品、电器等综合商品销售'
    },
    {
      id: 6,
      name: '沃尔玛超市4号店',
      address: '深圳市南山区万象天地购物中心L1-18',
      contactPerson: '刘经理',
      contactPhone: '13600136000',
      status: 'approved',
      applyTime: '2023-06-02 16:40',
      businessScope: '零售百货、食品、日用品、电器等综合商品销售'
    },
    {
      id: 7,
      name: '沃尔玛超市5号店',
      address: '深圳市南山区万象天地购物中心L1-18',
      contactPerson: '刘经理',
      contactPhone: '13600136000',
      status: 'approved',
      applyTime: '2023-06-02 16:40',
      businessScope: '零售百货、食品、日用品、电器等综合商品销售'
    }
  ];
  
  // 尝试精确匹配
  let found = mockMerchants.find(m => m.name === name);
  
  // 如果没有精确匹配，尝试部分匹配（包含关系）
  if (!found) {
    found = mockMerchants.find(m => m.name.includes(name) || name.includes(m.name));
  }
  
  if (found) {
    merchant.value = found;
    merchantId.value = found.id;
  } else {
    // 如果仍然找不到，创建一个默认的商家信息
    merchant.value = {
      id: 999,
      name: name,
      address: '深圳市南山区科技园',
      contactPerson: '店长',
      contactPhone: '13800000000',
      status: 'approved',
      applyTime: '2023-05-15 09:30',
      auditTime: '2023-05-16 10:45',
      auditor: '系统管理员',
      auditRemark: '资料齐全，符合入驻条件',
      businessScope: '零售百货、食品、日用品、电器等综合商品销售'
    };
    merchantId.value = 999;
  }
};

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'pending': '待审核',
    'approved': '已通过',
    'rejected': '已拒绝'
  };
  return statusMap[status] || status;
};

// 绘制收益图表
const drawChart = () => {
  // 在实际应用中，这里应该使用canvas或图表库绘制图表
  // 这里只是模拟图表绘制逻辑
  console.log('绘制收益图表，当前时间过滤器:', currentTimeFilter.value);
  
  // 根据当前过滤器选择数据
  let chartData;
  if (currentTimeFilter.value === 'day') {
    chartData = chartDataDay.value;
  } else if (currentTimeFilter.value === 'month') {
    chartData = chartDataMonth.value;
  } else {
    chartData = chartDataYear.value;
  }
  
  // 模拟图表绘制
  console.log('图表数据:', chartData);
  console.log('X轴标签:', xAxisLabels.value);
  console.log('Y轴标签:', yAxisLabels.value);
};

// 预览单张图片
const previewImage = (url: string) => {
  uni.previewImage({
    urls: [url],
    current: url
  });
};

// 预览多张图片
const previewImages = (urls: string[], current: number) => {
  uni.previewImage({
    urls: urls,
    current: urls[current]
  });
};

// 审核商家
const auditMerchant = (status: string) => {
  if (status === 'rejected' && !auditRemark.value) {
    uni.showToast({
      title: '请填写拒绝原因',
      icon: 'none'
    });
    return;
  }
  
  uni.showLoading({ title: '处理中...' });
  
  // 模拟审核操作
  setTimeout(() => {
    uni.hideLoading();
    
    // 更新商家状态
    if (merchant.value) {
      merchant.value.status = status;
      merchant.value.auditTime = new Date().toLocaleString();
      merchant.value.auditor = getUserInfo().name || '平台管理员';
      merchant.value.auditRemark = auditRemark.value || '资料齐全，符合入驻条件';
    }
    
    uni.showToast({
      title: status === 'approved' ? '已通过申请' : '已拒绝申请',
      icon: 'success'
    });
  }, 1500);
};

// 联系商家
const contactMerchant = () => {
  if (merchant.value && merchant.value.contactPhone) {
    uni.makePhoneCall({
      phoneNumber: merchant.value.contactPhone
    });
  }
};

// 返回列表
const goBack = () => {
  uni.navigateBack();
};
</script>

<style>
.merchant-detail {
  padding-bottom: 120rpx;
}

.status-bar {
  padding: 20rpx;
  text-align: center;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}

.status-pending {
  background-color: #ff9800;
}

.status-approved {
  background-color: #4caf50;
}

.status-rejected {
  background-color: #f44336;
}

.header {
  padding: 30rpx 20rpx;
}

.title {
  font-size: 36rpx;
  font-weight: bold;
}

/* 收益图表样式 */
.chart-section {
  background-color: #fff;
  border-radius: 20rpx;
  margin: 20rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.time-filter {
  display: flex;
  margin: 20rpx 0 30rpx;
}

.filter-item {
  flex: 1;
  text-align: center;
  padding: 10rpx 0;
  font-size: 28rpx;
  color: #666;
  position: relative;
}

.filter-item.active {
  color: #007aff;
  font-weight: bold;
}

.filter-item.active::after {
  content: '';
  position: absolute;
  bottom: -6rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 6rpx;
  background-color: #007aff;
  border-radius: 3rpx;
}

.chart-container {
  height: 400rpx;
  display: flex;
  position: relative;
  margin-top: 40rpx;
}

.chart-y-axis {
  width: 80rpx;
  height: 100%;
  display: flex;
  flex-direction: column-reverse;
  justify-content: space-between;
}

.y-axis-label {
  font-size: 24rpx;
  color: #999;
  height: 30rpx;
  line-height: 30rpx;
}

.chart-content {
  flex: 1;
  height: 100%;
  position: relative;
  border-left: 2rpx solid #eee;
  border-bottom: 2rpx solid #eee;
}

.chart-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 30rpx;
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
  bottom: 0;
  left: 0;
  right: 0;
  height: 30rpx;
  display: flex;
  justify-content: space-between;
}

.x-axis-label {
  font-size: 24rpx;
  color: #999;
  text-align: center;
  transform: translateX(-50%);
}

/* 交易记录样式 */
.transaction-section {
  background-color: #fff;
  border-radius: 20rpx;
  margin: 20rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.transaction-list {
  margin-top: 20rpx;
}

.transaction-item {
  display: flex;
  justify-content: space-between;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #eee;
}

.transaction-item:last-child {
  border-bottom: none;
}

.transaction-info {
  display: flex;
  flex-direction: column;
}

.transaction-id {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 10rpx;
}

.transaction-time {
  font-size: 24rpx;
  color: #999;
}

.transaction-amount {
  font-size: 32rpx;
  color: #f44336;
  font-weight: bold;
}

.detail-card {
  background-color: #fff;
  border-radius: 20rpx;
  margin: 20rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.section {
  margin-bottom: 40rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
  padding-left: 20rpx;
  border-left: 8rpx solid #007aff;
}

.info-item {
  display: flex;
  margin-bottom: 20rpx;
}

.label {
  width: 180rpx;
  color: #666;
  font-size: 28rpx;
}

.value {
  flex: 1;
  font-size: 28rpx;
}

.text-approved {
  color: #4caf50;
}

.text-rejected {
  color: #f44336;
}

.license-image {
  width: 100%;
  height: 400rpx;
  background-color: #f5f5f5;
  border-radius: 10rpx;
}

.business-scope {
  font-size: 28rpx;
  line-height: 1.6;
  color: #333;
}

.shop-photos {
  white-space: nowrap;
  margin: 20rpx 0;
}

.photo-item {
  display: inline-block;
  width: 240rpx;
  height: 240rpx;
  margin-right: 20rpx;
  border-radius: 10rpx;
  overflow: hidden;
}

.photo-item image {
  width: 100%;
  height: 100%;
}

.audit-form {
  background-color: #f9f9f9;
  padding: 20rpx;
  border-radius: 10rpx;
}

.form-item {
  margin-bottom: 20rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  margin-bottom: 10rpx;
}

.audit-remark {
  width: 100%;
  height: 200rpx;
  background-color: #fff;
  border-radius: 10rpx;
  padding: 20rpx;
  box-sizing: border-box;
  font-size: 28rpx;
}

.audit-buttons {
  display: flex;
  justify-content: space-between;
  margin-top: 30rpx;
}

.approve-btn, .reject-btn {
  width: 45%;
  font-size: 28rpx;
}

.approve-btn {
  background-color: #4caf50;
  color: #fff;
}

.reject-btn {
  background-color: #f44336;
  color: #fff;
}

.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  padding: 20rpx;
  background-color: #fff;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.back-btn, .contact-btn {
  flex: 1;
  margin: 0 10rpx;
  font-size: 28rpx;
}

.back-btn {
  background-color: #f5f5f5;
  color: #333;
}

.contact-btn {
  background-color: #007aff;
  color: #fff;
}
</style>