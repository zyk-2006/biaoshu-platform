import request from '@/utils/request'

// 注册
export const register = (data) => {
  return request({
    url: '/auth/register',
    method: 'post',
    data
  })
}

// 账号密码登录
export const login = (data) => {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}

// 获取当前用户信息
export const getMe = () => {
  return request({
    url: '/auth/me',
    method: 'get'
  })
}

// 发送短信验证码（保留，登录页手机验证码登录仍可用）
export const sendSms = (phone) => {
  return request({
    url: '/auth/sms/send',
    method: 'post',
    data: { phone }
  })
}

// 短信验证码登录（保留）
export const smsLogin = (data) => {
  return request({
    url: '/auth/sms/login',
    method: 'post',
    data
  })
}

// ✅ 新增：发送邮箱验证码
export const sendEmailCode = (email) => {
  return request({
    url: '/auth/email/send',
    method: 'post',
    data: { email }
  })
}

// ✅ 新增：邮箱验证码登录（可选）
export const emailLogin = (data) => {
  return request({
    url: '/auth/email/login',
    method: 'post',
    data
  })
}