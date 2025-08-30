<template>
  <view class="enterprise-detail" v-if="enterprise">
    <view class="status-bar" :class="'status-' + enterprise.status">
      {{ getStatusText(enterprise.status) }}
    </view>
    
    <view class="detail-card">
      <view class="section">
        <view class="section-title">基本信息</view>
        <view class="info-item">
          <text class="label">企业名称</text>
          <text class="value">{{ enterprise.name }}</text>
        </view>
        <view class="info-item">
          <text class="label">企业类型</text>
          <text class="value">{{ enterprise.type }}</text>
        </view>
        <view class="info-item">
          <text class="label">联系人</text>
          <text class="value">{{ enterprise.contactPerson }}</text>
        </view>
        <view class="info-item">
          <text class="label">联系电话</text>
          <text class="value">{{ enterprise.contactPhone }}</text>
        </view>
        <view class="info-item">
          <text class="label">申请时间</text>
          <text class="value">{{ enterprise.applyTime }}</text>
        </view>
      </view>
      
      <view class="section">
        <view class="section-title">企业资质</view>
        <view class="info-item">
          <text class="label">统一社会信用代码</text>
          <text class="value">{{ enterprise.creditCode || '91440300MA5EYKB23R' }}</text>
        </view>
        <view class="info-item">
          <text class="label">法定代表人</text>
          <text class="value">{{ enterprise.legalPerson || '张三' }}</text>
        </view>
        <view class="info-item">
          <text class="label">注册资本</text>
          <text class="value">{{ enterprise.registeredCapital || '1000万元人民币' }}</text>
        </view>
        <view class="info-item">
          <text class="label">成立日期</text>
          <text class="value">{{ enterprise.establishDate || '2018-05-20' }}</text>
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
          {{ enterprise.businessScope || '计算机软硬件技术开发、销售；信息系统集成服务；信息技术咨询服务；数据处理和存储服务；互联网信息服务；电子产品、通讯设备的研发与销售；国内贸易；经营进出口业务。' }}
        </view>
      </view>
      
      <view class="section" v-if="enterprise.status === 'pending'">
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
            <button class="reject-btn" @click="auditEnterprise('rejected')">拒绝申请</button>
            <button class="approve-btn" @click="auditEnterprise('approved')">通过申请</button>
          </view>
        </view>
      </view>
      
      <view class="section" v-else>
        <view class="section-title">审核记录</view>
        <view class="audit-record">
          <view class="info-item">
            <text class="label">审核结果</text>
            <text :class="['value', 'text-' + enterprise.status]">{{ getStatusText(enterprise.status) }}</text>
          </view>
          <view class="info-item">
            <text class="label">审核时间</text>
            <text class="value">{{ enterprise.auditTime || '2023-06-02 14:30' }}</text>
          </view>
          <view class="info-item">
            <text class="label">审核人员</text>
            <text class="value">{{ enterprise.auditor || '张三' }}</text>
          </view>
          <view class="info-item">
            <text class="label">审核备注</text>
            <text class="value">{{ enterprise.auditRemark || '资料齐全，符合入驻条件' }}</text>
          </view>
        </view>
      </view>
    </view>
    
    <view class="action-bar">
      <button class="back-btn" @click="goBack">返回列表</button>
      <button class="contact-btn" @click="contactEnterprise">联系企业</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app'
import { UserRole, isLoggedIn, getUserInfo } from '@/utils/user';

// 企业ID
const enterpriseId = ref<number>(0);

// 企业详情
const enterprise = ref<any>(null);

// 审核备注
const auditRemark = ref('');

// 页面加载
onLoad((options) => {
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
  
  // 获取企业ID
  if (options?.id) {
    enterpriseId.value = parseInt(options.id);
    fetchEnterpriseDetail();
  } else {
    uni.showToast({
      title: '参数错误',
      icon: 'none'
    });
    goBack();
  }
});

// 获取企业详情
const fetchEnterpriseDetail = () => {
  // 模拟获取企业详情
  // 实际应用中应该从服务器获取数据
  const mockEnterprises = [
    {
      id: 1,
      name: '深圳市科技有限公司',
      type: '科技/互联网',
      contactPerson: '张总',
      contactPhone: '13800138000',
      status: 'pending',
      applyTime: '2023-06-01 10:30',
      creditCode: '91440300MA5EYKB23R',
      legalPerson: '张三',
      registeredCapital: '1000万元人民币',
      establishDate: '2018-05-20',
      businessScope: '计算机软硬件技术开发、销售；信息系统集成服务；信息技术咨询服务；数据处理和存储服务；互联网信息服务；电子产品、通讯设备的研发与销售；国内贸易；经营进出口业务。'
    },
    {
      id: 2,
      name: '广州餐饮管理有限公司',
      type: '餐饮/服务',
      contactPerson: '李总',
      contactPhone: '13900139000',
      status: 'approved',
      applyTime: '2023-05-28 14:20',
      auditTime: '2023-05-29 09:15',
      auditor: '王五',
      auditRemark: '资料齐全，符合入驻条件',
      creditCode: '91440101MA5FGHY45X',
      legalPerson: '李四',
      registeredCapital: '500万元人民币',
      establishDate: '2019-03-15',
      businessScope: '餐饮管理；餐饮服务；食品销售；餐饮配送服务；餐饮咨询服务；厨房设备租赁；厨房用具批发；日用杂品批发；商业特许经营；企业管理咨询服务。'
    },
    {
      id: 3,
      name: '北京教育科技有限公司',
      type: '教育/培训',
      contactPerson: '王总',
      contactPhone: '13700137000',
      status: 'rejected',
      applyTime: '2023-05-25 09:15',
      auditTime: '2023-05-26 11:30',
      auditor: '李四',
      auditRemark: '营业执照已过期，请更新后重新提交',
      creditCode: '91110108MA5GHTY67Z',
      legalPerson: '王五',
      registeredCapital: '300万元人民币',
      establishDate: '2017-09-10',
      businessScope: '技术开发、技术推广、技术转让、技术咨询、技术服务；教育咨询；企业管理咨询；组织文化艺术交流活动；会议服务；承办展览展示活动；计算机技术培训；销售计算机、软件及辅助设备、电子产品、文具用品、体育用品、日用品。'
    },
    {
      id: 4,
      name: '上海医疗器械有限公司',
      type: '医疗/健康',
      contactPerson: '刘总',
      contactPhone: '13600136000',
      status: 'pending',
      applyTime: '2023-06-02 16:40',
      creditCode: '91310115MA5FC7X93P',
      legalPerson: '刘六',
      registeredCapital: '800万元人民币',
      establishDate: '2020-01-05',
      businessScope: '医疗器械经营；第一类医疗器械销售；第二类医疗器械销售；第三类医疗器械经营；消毒剂销售；卫生用品和一次性使用医疗用品销售；医护人员防护用品批发；医用口罩批发；医护人员防护用品零售；医用口罩零售；日用口罩（非医用）销售；医疗设备租赁；医疗器械技术开发、技术咨询、技术转让、技术服务。'
    }
  ];
  
  const result = mockEnterprises.find(item => item.id === enterpriseId.value);
  if (result) {
    enterprise.value = result;
  } else {
    uni.showToast({
      title: '企业不存在',
      icon: 'none'
    });
    goBack();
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

// 预览图片
const previewImage = (url: string) => {
  uni.previewImage({
    urls: [url],
    current: url
  });
};

// 审核企业
const auditEnterprise = (status: string) => {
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
    
    // 更新企业状态
    if (enterprise.value) {
      enterprise.value.status = status;
      enterprise.value.auditTime = new Date().toLocaleString();
      enterprise.value.auditor = getUserInfo().name || '平台管理员';
      enterprise.value.auditRemark = auditRemark.value || '资料齐全，符合入驻条件';
    }
    
    uni.showToast({
      title: status === 'approved' ? '已通过申请' : '已拒绝申请',
      icon: 'success'
    });
  }, 1500);
};

// 联系企业
const contactEnterprise = () => {
  if (enterprise.value && enterprise.value.contactPhone) {
    uni.makePhoneCall({
      phoneNumber: enterprise.value.contactPhone
    });
  }
};

// 返回列表
const goBack = () => {
  uni.navigateBack();
};
</script>

<style>
.enterprise-detail {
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