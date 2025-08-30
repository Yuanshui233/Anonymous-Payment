/**
 * 用户信息和角色管理工具类
 */

// 用户角色枚举
export enum UserRole {
  C = 'C', // C端用户
  BCashier = 'B-Cashier', // B端收银员
  BAdmin = 'B-Admin', // B端管理员
  Platform = 'Platform' // 平台端拓展员
}

// 用户信息接口
export interface UserInfo {
  phone: string;
  role: UserRole;
  name?: string;
  avatar?: string;
}

// 默认用户信息
const defaultUserInfo: UserInfo = {
  phone: '',
  role: UserRole.C
};

/**
 * 获取用户信息
 * @returns 用户信息对象
 */
export const getUserInfo = (): UserInfo => {
  const userInfo = uni.getStorageSync('userInfo');
  return userInfo || defaultUserInfo;
};

/**
 * 设置用户信息
 * @param userInfo 用户信息对象
 */
export const setUserInfo = (userInfo: UserInfo): void => {
  uni.setStorageSync('userInfo', userInfo);
};

/**
 * 更新用户角色
 * @param role 用户角色
 */
export const updateUserRole = (role: UserRole): void => {
  const userInfo = getUserInfo();
  userInfo.role = role;
  setUserInfo(userInfo);
};

/**
 * 检查用户是否已登录
 * @returns 是否已登录
 */
export const isLoggedIn = (): boolean => {
  return uni.getStorageSync('isLogin') === true;
};

/**
 * 用户登录
 * @param userInfo 用户信息
 */
export const login = (userInfo: UserInfo): void => {
  uni.setStorageSync('isLogin', true);
  setUserInfo(userInfo);
};

/**
 * 用户退出登录
 */
export const logout = (): void => {
  uni.removeStorageSync('isLogin');
  uni.removeStorageSync('userInfo');
};

/**
 * 获取角色显示名称
 * @param role 用户角色
 * @returns 角色显示名称
 */
export const getRoleName = (role: UserRole): string => {
  const roleNames = {
    [UserRole.C]: 'C端-用户',
    [UserRole.BCashier]: 'B端-收银员',
    [UserRole.BAdmin]: 'B端-管理员',
    [UserRole.Platform]: '平台端-拓展员'
  };
  
  return roleNames[role] || 'C端-用户';
};

/**
 * 获取所有可用角色列表
 * @returns 角色列表
 */
export const getRoleList = () => {
  return [
    { label: 'C端-用户', value: UserRole.C },
    { label: 'B端-收银员', value: UserRole.BCashier },
    { label: 'B端-管理员', value: UserRole.BAdmin },
    { label: '平台端-拓展员', value: UserRole.Platform }
  ];
};