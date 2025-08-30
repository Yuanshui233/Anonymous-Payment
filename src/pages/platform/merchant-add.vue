<template>
  <view class="merchant-add">
    <view class="form-header">
      <view class="title">添加新商家</view>
      <view class="subtitle">请填写商家入驻信息</view>
    </view>
    
    <view class="form-content">
      <view class="form-section">
        <view class="section-title">基本信息</view>
        
        <view class="form-item">
          <text class="form-label">商家名称 <text class="required">*</text></text>
          <input 
            type="text" 
            v-model="formData.name" 
            placeholder="请输入商家名称"
            class="form-input"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">商家地址 <text class="required">*</text></text>
          <input 
            type="text" 
            v-model="formData.address" 
            placeholder="请输入商家详细地址"
            class="form-input"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">联系人 <text class="required">*</text></text>
          <input 
            type="text" 
            v-model="formData.contactPerson" 
            placeholder="请输入联系人姓名"
            class="form-input"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">联系电话 <text class="required">*</text></text>
          <input 
            type="number" 
            v-model="formData.contactPhone" 
            placeholder="请输入联系电话"
            class="form-input"
          />
        </view>
      </view>
      
      <view class="form-section">
        <view class="section-title">营业执照</view>
        
        <view class="form-item">
          <text class="form-label">营业执照号 <text class="required">*</text></text>
          <input 
            type="text" 
            v-model="formData.licenseNumber" 
            placeholder="请输入营业执照号码"
            class="form-input"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">营业执照照片 <text class="required">*</text></text>
          <view class="upload-box" @click="uploadLicense" v-if="!formData.licenseImage">
            <text class="upload-icon">+</text>
            <text class="upload-text">上传照片</text>
          </view>
          <view class="image-preview" v-else>
            <image :src="formData.licenseImage" mode="aspectFit" class="preview-image"></image>
            <text class="delete-icon" @click.stop="deleteLicense">×</text>
          </view>
        </view>
      </view>
      
      <view class="form-section">
        <view class="section-title">经营信息</view>
        
        <view class="form-item">
          <text class="form-label">经营范围 <text class="required">*</text></text>
          <textarea 
            v-model="formData.businessScope" 
            placeholder="请输入经营范围"
            class="form-textarea"
          ></textarea>
        </view>
        
        <view class="form-item">
          <text class="form-label">店铺照片 <text class="required">*</text></text>
          <view class="upload-list">
            <view 
              class="upload-box small" 
              @click="uploadShopPhoto"
              v-if="formData.shopPhotos.length < 5"
            >
              <text class="upload-icon">+</text>
              <text class="upload-text">上传照片</text>
            </view>
            <view 
              v-for="(photo, index) in formData.shopPhotos" 
              :key="index"
              class="image-preview small"
            >
              <image :src="photo" mode="aspectFill" class="preview-image"></image>
              <text class="delete-icon" @click.stop="deleteShopPhoto(index)">×</text>
            </view>
          </view>
          <text class="form-tip">最多上传5张店铺照片</text>
        </view>
      </view>
      
      <view class="form-section">
        <view class="section-title">备注信息</view>
        
        <view class="form-item">
          <text class="form-label">备注</text>
          <textarea 
            v-model="formData.remark" 
            placeholder="请输入备注信息（选填）"
            class="form-textarea"
          ></textarea>
        </view>
      </view>
    </view>
    
    <view class="form-actions">
      <button class="cancel-btn" @click="cancel">取消</button>
      <button class="submit-btn" @click="submitForm">提交申请</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { onLoad } from '@dcloudio/uni-app'
import { UserRole, isLoggedIn, getUserInfo } from '@/utils/user';

// 表单数据
const formData = reactive({
  name: '',
  address: '',
  contactPerson: '',
  contactPhone: '',
  licenseNumber: '',
  licenseImage: '',
  businessScope: '',
  shopPhotos: [] as string[],
  remark: ''
});

// 页面加载
onLoad(() => {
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
  }
});

// 上传营业执照
const uploadLicense = () => {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      formData.licenseImage = res.tempFilePaths[0];
    }
  });
};

// 删除营业执照
const deleteLicense = () => {
  formData.licenseImage = '';
};

// 上传店铺照片
const uploadShopPhoto = () => {
  if (formData.shopPhotos.length >= 5) {
    uni.showToast({
      title: '最多上传5张照片',
      icon: 'none'
    });
    return;
  }
  
  uni.chooseImage({
    count: 5 - formData.shopPhotos.length,
    success: (res) => {
      formData.shopPhotos = [...formData.shopPhotos, ...res.tempFilePaths];
    }
  });
};

// 删除店铺照片
const deleteShopPhoto = (index: number) => {
  formData.shopPhotos.splice(index, 1);
};

// 验证表单
const validateForm = () => {
  if (!formData.name) {
    uni.showToast({
      title: '请输入商家名称',
      icon: 'none'
    });
    return false;
  }
  
  if (!formData.address) {
    uni.showToast({
      title: '请输入商家地址',
      icon: 'none'
    });
    return false;
  }
  
  if (!formData.contactPerson) {
    uni.showToast({
      title: '请输入联系人',
      icon: 'none'
    });
    return false;
  }
  
  if (!formData.contactPhone) {
    uni.showToast({
      title: '请输入联系电话',
      icon: 'none'
    });
    return false;
  }
  
  if (!formData.licenseNumber) {
    uni.showToast({
      title: '请输入营业执照号',
      icon: 'none'
    });
    return false;
  }
  
  if (!formData.licenseImage) {
    uni.showToast({
      title: '请上传营业执照照片',
      icon: 'none'
    });
    return false;
  }
  
  if (!formData.businessScope) {
    uni.showToast({
      title: '请输入经营范围',
      icon: 'none'
    });
    return false;
  }
  
  if (formData.shopPhotos.length === 0) {
    uni.showToast({
      title: '请上传店铺照片',
      icon: 'none'
    });
    return false;
  }
  
  return true;
};

// 提交表单
const submitForm = () => {
  if (!validateForm()) return;
  
  uni.showLoading({ title: '提交中...' });
  
  // 模拟提交
  setTimeout(() => {
    uni.hideLoading();
    
    uni.showToast({
      title: '提交成功',
      icon: 'success'
    });
    
    // 返回列表页
    setTimeout(() => {
      uni.navigateBack();
    }, 1500);
  }, 2000);
};

// 取消
const cancel = () => {
  uni.navigateBack();
};
</script>

<style>
.merchant-add {
  padding: 20rpx;
  padding-bottom: 120rpx;
}

.form-header {
  margin-bottom: 30rpx;
}

.title {
  font-size: 36rpx;
  font-weight: bold;
}

.subtitle {
  font-size: 28rpx;
  color: #666;
  margin-top: 10rpx;
}

.form-section {
  background-color: #fff;
  border-radius: 10rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
  padding-left: 20rpx;
  border-left: 8rpx solid #007aff;
}

.form-item {
  margin-bottom: 30rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  margin-bottom: 10rpx;
}

.required {
  color: #f44336;
}

.form-input {
  width: 100%;
  height: 80rpx;
  background-color: #f5f5f5;
  border-radius: 10rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
}

.form-textarea {
  width: 100%;
  height: 200rpx;
  background-color: #f5f5f5;
  border-radius: 10rpx;
  padding: 20rpx;
  font-size: 28rpx;
}

.upload-box {
  width: 100%;
  height: 300rpx;
  background-color: #f5f5f5;
  border-radius: 10rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.upload-box.small {
  width: 200rpx;
  height: 200rpx;
}

.upload-icon {
  font-size: 60rpx;
  color: #999;
}

.upload-text {
  font-size: 28rpx;
  color: #999;
  margin-top: 10rpx;
}

.image-preview {
  width: 100%;
  height: 300rpx;
  position: relative;
  border-radius: 10rpx;
  overflow: hidden;
}

.image-preview.small {
  width: 200rpx;
  height: 200rpx;
  display: inline-block;
  margin-right: 20rpx;
  margin-bottom: 20rpx;
}

.preview-image {
  width: 100%;
  height: 100%;
}

.delete-icon {
  position: absolute;
  top: 10rpx;
  right: 10rpx;
  width: 40rpx;
  height: 40rpx;
  background-color: rgba(0, 0, 0, 0.5);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
}

.upload-list {
  display: flex;
  flex-wrap: wrap;
}

.form-tip {
  font-size: 24rpx;
  color: #999;
  margin-top: 10rpx;
}

.form-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  padding: 20rpx;
  background-color: #fff;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.cancel-btn, .submit-btn {
  flex: 1;
  margin: 0 10rpx;
  font-size: 28rpx;
}

.cancel-btn {
  background-color: #f5f5f5;
  color: #333;
}

.submit-btn {
  background-color: #007aff;
  color: #fff;
}
</style>