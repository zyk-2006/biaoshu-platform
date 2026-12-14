<template>
  <div class="login-page" :style="pageStyle">
    <div class="login-card">
      <!-- 左侧品牌区（宽屏显示） -->
      <div class="login-brand">
        <div class="brand-content">
          <el-icon :size="48" color="#fff"><DocumentChecked /></el-icon>
          <h2>标书生成系统</h2>
          <p>AI 智能投标助手<br>让中标更简单</p>
          <div class="brand-features">
            <div class="feature-item">
              <el-icon><CircleCheck /></el-icon>
              <span>智能解析招标</span>
            </div>
            <div class="feature-item">
              <el-icon><CircleCheck /></el-icon>
              <span>一键生成标书</span>
            </div>
            <div class="feature-item">
              <el-icon><CircleCheck /></el-icon>
              <span>资质自动核验</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧表单区 -->
      <div class="login-form-area">
        <div class="form-header">
          <h3>{{ formTitle }}</h3>
          <p>{{ formSubtitle }}</p>
        </div>

        <!-- 登录表单 -->
        <el-form
          v-if="mode === 'login'"
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form"
          @keyup.enter="handleLogin"
        >
          <el-tabs v-model="loginType" class="login-tabs">
            <el-tab-pane label="账号密码" name="account">
              <el-form-item prop="username">
                <el-input
                  v-model="loginForm.username"
                  placeholder="请输入用户名/手机号"
                  size="large"
                  :prefix-icon="User"
                  clearable
                />
              </el-form-item>
              <el-form-item prop="password">
                <el-input
                  v-model="loginForm.password"
                  placeholder="请输入密码"
                  size="large"
                  type="password"
                  show-password
                  :prefix-icon="Lock"
                />
              </el-form-item>
            </el-tab-pane>

            <el-tab-pane label="手机验证码" name="phone">
              <el-form-item prop="phone">
                <el-input
                  v-model="loginForm.phone"
                  placeholder="请输入手机号"
                  size="large"
                  :prefix-icon="Iphone"
                  maxlength="11"
                  clearable
                />
              </el-form-item>
              <el-form-item prop="smsCode">
                <div class="sms-code-row">
                  <el-input
                    v-model="loginForm.smsCode"
                    placeholder="请输入验证码"
                    size="large"
                    :prefix-icon="Message"
                    maxlength="6"
                    class="sms-input"
                  />
                  <el-button
                    size="large"
                    :disabled="smsCountdown > 0"
                    :loading="smsLoading"
                    @click="sendSmsCode"
                  >
                    {{ smsCountdown > 0 ? `${smsCountdown}s后重试` : '获取验证码' }}
                  </el-button>
                </div>
              </el-form-item>
            </el-tab-pane>
          </el-tabs>

          <div class="form-options">
            <el-checkbox v-model="rememberMe">记住我</el-checkbox>
            <span class="forgot-link" @click="switchMode('forgot')">忘记密码？</span>
          </div>

          <el-form-item>
            <el-button
              type="primary"
              size="large"
              class="submit-btn"
              :loading="loading"
              native-type="button"
              @click="handleLogin"
            >
              {{ loading ? '登录中...' : '登 录' }}
            </el-button>
          </el-form-item>

          <div class="form-footer">
            <span>还没有账号？</span>
            <span class="switch-link" @click="switchMode('register')">立即注册</span>
          </div>
        </el-form>

        <!-- ✅ 注册表单 - 改为邮箱注册 -->
        <el-form
          v-if="mode === 'register'"
          ref="registerFormRef"
          :model="registerForm"
          :rules="registerRules"
          class="login-form"
          @keyup.enter="handleRegister"
        >
          <el-form-item prop="username">
            <el-input
              v-model="registerForm.username"
              placeholder="设置用户名（2-20位字母数字）"
              size="large"
              :prefix-icon="User"
              clearable
            />
          </el-form-item>

          <!-- ✅ 改为邮箱输入 -->
          <el-form-item prop="email">
            <el-input
              v-model="registerForm.email"
              placeholder="请输入邮箱"
              size="large"
              :prefix-icon="Message"
              clearable
            />
          </el-form-item>

          <!-- ✅ 改为邮箱验证码 -->
          <el-form-item prop="emailCode">
            <div class="sms-code-row">
              <el-input
                v-model="registerForm.emailCode"
                placeholder="请输入验证码"
                size="large"
                :prefix-icon="Key"
                maxlength="6"
                class="sms-input"
              />
              <el-button
                size="large"
                :disabled="smsCountdown > 0"
                :loading="smsLoading"
                @click="handleSendEmailCode"
              >
                {{ smsCountdown > 0 ? `${smsCountdown}s后重试` : '获取验证码' }}
              </el-button>
            </div>
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="registerForm.password"
              placeholder="设置密码（6-20位）"
              size="large"
              type="password"
              show-password
              :prefix-icon="Lock"
            />
          </el-form-item>

          <el-form-item prop="confirmPassword">
            <el-input
              v-model="registerForm.confirmPassword"
              placeholder="确认密码"
              size="large"
              type="password"
              show-password
              :prefix-icon="Lock"
            />
          </el-form-item>

          <!-- ✅ 角色选择增加系统管理员 -->
          <el-form-item prop="role">
            <el-select v-model="registerForm.role" placeholder="选择身份" size="large" style="width: 100%">
              <el-option label="标书专员" value="bid_specialist" />
              <el-option label="工作区管理员" value="workspace_admin" />
              <el-option label="系统管理员" value="system_admin" />
            </el-select>
          </el-form-item>

          <el-form-item prop="agreement">
            <el-checkbox v-model="registerForm.agreement">
              我已阅读并同意
              <span class="agreement-link" @click.stop="showAgreement">《用户协议》</span>
              和
              <span class="agreement-link" @click.stop="showPrivacy">《隐私政策》</span>
            </el-checkbox>
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              size="large"
              class="submit-btn"
              :loading="loading"
              @click="handleRegister"
            >
              {{ loading ? '注册中...' : '注 册' }}
            </el-button>
          </el-form-item>

          <div class="form-footer">
            <span>已有账号？</span>
            <span class="switch-link" @click="switchMode('login')">立即登录</span>
          </div>
        </el-form>

        <!-- 忘记密码表单 -->
        <el-form
          v-if="mode === 'forgot'"
          ref="forgotFormRef"
          :model="forgotForm"
          :rules="forgotRules"
          class="login-form"
          @keyup.enter="handleReset"
        >
          <el-form-item prop="phone">
            <el-input
              v-model="forgotForm.phone"
              placeholder="请输入注册手机号"
              size="large"
              :prefix-icon="Iphone"
              maxlength="11"
              clearable
            />
          </el-form-item>

          <el-form-item prop="smsCode">
            <div class="sms-code-row">
              <el-input
                v-model="forgotForm.smsCode"
                placeholder="请输入验证码"
                size="large"
                :prefix-icon="Message"
                maxlength="6"
                class="sms-input"
              />
              <el-button
                size="large"
                :disabled="smsCountdown > 0"
                :loading="smsLoading"
                @click="sendSmsCode"
              >
                {{ smsCountdown > 0 ? `${smsCountdown}s后重试` : '获取验证码' }}
              </el-button>
            </div>
          </el-form-item>

          <el-form-item prop="newPassword">
            <el-input
              v-model="forgotForm.newPassword"
              placeholder="设置新密码（6-20位）"
              size="large"
              type="password"
              show-password
              :prefix-icon="Lock"
            />
          </el-form-item>

          <el-form-item prop="confirmPassword">
            <el-input
              v-model="forgotForm.confirmPassword"
              placeholder="确认新密码"
              size="large"
              type="password"
              show-password
              :prefix-icon="Lock"
            />
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              size="large"
              class="submit-btn"
              :loading="loading"
              @click="handleReset"
            >
              {{ loading ? '重置中...' : '重置密码' }}
            </el-button>
          </el-form-item>

          <div class="form-footer">
            <span>想起密码了？</span>
            <span class="switch-link" @click="switchMode('login')">返回登录</span>
          </div>
        </el-form>

        <!-- 其他登录方式 -->
        <div v-if="mode === 'login'" class="other-login">
          <el-divider>
            <span class="divider-text">其他登录方式</span>
          </el-divider>
          <div class="social-login">
            <el-tooltip content="微信登录" placement="top">
              <div class="social-icon wechat">
                <el-icon><ChatDotRound /></el-icon>
              </div>
            </el-tooltip>
            <el-tooltip content="钉钉登录" placement="top">
              <div class="social-icon dingtalk">
                <el-icon><Connection /></el-icon>
              </div>
            </el-tooltip>
            <el-tooltip content="企业微信" placement="top">
              <div class="social-icon workwechat">
                <el-icon><OfficeBuilding /></el-icon>
              </div>
            </el-tooltip>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部 -->
    <div class="login-footer">
      <p>标书生成系统 · 让投标更简单</p>
      <p>
        <span @click="showAgreement">用户协议</span>
        <el-divider direction="vertical" />
        <span @click="showPrivacy">隐私政策</span>
        <el-divider direction="vertical" />
        <span>帮助中心</span>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  User,
  Lock,
  Iphone,
  Message,
  Key,
  DocumentChecked,
  CircleCheck,
  ChatDotRound,
  Connection,
  OfficeBuilding
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user.js'
import { register, login, sendSms, sendEmailCode, smsLogin, getMe } from '@/api/auth.js'
import request from '@/utils/request.js'
import bgImage from '../../assets/login-bg.jpg'
import { useWorkspaceStore } from '@/stores/workspace.js'

const router = useRouter()
const userStore = useUserStore()
const workspaceStore = useWorkspaceStore()

// ========== 状态 ==========
const mode = ref('login')
const loginType = ref('account')
const loading = ref(false)
const smsLoading = ref(false)
const rememberMe = ref(false)
const smsCountdown = ref(0)

const loginFormRef = ref()
const registerFormRef = ref()
const forgotFormRef = ref()

// ========== 表单数据 ==========
const loginForm = reactive({
  username: '',
  password: '',
  phone: '',
  smsCode: ''
})

const registerForm = reactive({
  username: '',
  email: '',
  emailCode: '',
  password: '',
  confirmPassword: '',
  role: 'bid_specialist',
  agreement: false
})

const forgotForm = reactive({
  phone: '',
  smsCode: '',
  newPassword: '',
  confirmPassword: ''
})

// ========== 校验规则 ==========
const validateEmail = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入邮箱'))
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    callback(new Error('邮箱格式不正确'))
  } else {
    callback()
  }
}

const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6 || value.length > 20) {
    callback(new Error('密码长度应为6-20位'))
  } else {
    callback()
  }
}

const validateConfirmPwd = (formRef) => {
  return (rule, value, callback) => {
    const form = formRef === 'register' ? registerForm : forgotForm
    const pwd = formRef === 'register' ? form.password : form.newPassword
    if (!value) {
      callback(new Error('请确认密码'))
    } else if (value !== pwd) {
      callback(new Error('两次输入的密码不一致'))
    } else {
      callback()
    }
  }
}

const validatePhone = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入手机号'))
  } else if (!/^1[3-9]\d{9}$/.test(value)) {
    callback(new Error('手机号格式不正确'))
  } else {
    callback()
  }
}

const loginRules = computed(() => {
  if (loginType.value === 'account') {
    return {
      username: [
        { required: true, message: '请输入用户名', trigger: 'blur' }
      ],
      password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 6, max: 20, message: '密码长度6-20位', trigger: 'blur' }
      ]
    }
  } else {
    return {
      phone: [
        { validator: validatePhone, trigger: 'blur' }
      ],
      smsCode: [
        { required: true, message: '请输入验证码', trigger: 'blur' },
        { len: 6, message: '验证码为6位数字', trigger: 'blur' }
      ]
    }
  }
})

const registerRules = {
  username: [
    { required: true, message: '请设置用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名2-20位', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '只能包含字母、数字、下划线', trigger: 'blur' }
  ],
  email: [
    { validator: validateEmail, trigger: 'blur' }
  ],
  emailCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 6, message: '验证码为6位数字', trigger: 'blur' }
  ],
  password: [
    { validator: validatePassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { validator: validateConfirmPwd('register'), trigger: 'blur' }
  ],
  agreement: [
    {
      validator: (rule, value, callback) => {
        if (!value) callback(new Error('请同意用户协议'))
        else callback()
      },
      trigger: 'change'
    }
  ],
  role: [
    { required: true, message: '请选择身份', trigger: 'change' }
  ]
}

const forgotRules = {
  phone: [
    { validator: validatePhone, trigger: 'blur' }
  ],
  smsCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 6, message: '验证码为6位数字', trigger: 'blur' }
  ],
  newPassword: [
    { validator: validatePassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { validator: validateConfirmPwd('forgot'), trigger: 'blur' }
  ]
}

const formTitle = computed(() => {
  const titles = { login: '欢迎回来', register: '创建账号', forgot: '找回密码' }
  return titles[mode.value]
})

const formSubtitle = computed(() => {
  const subtitles = {
    login: '登录以继续使用标书生成系统',
    register: '注册后即可体验智能标书生成',
    forgot: '验证手机号后重置密码'
  }
  return subtitles[mode.value]
})

const pageStyle = {
  backgroundImage: `url(${bgImage})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat'
}

// ========== 方法 ==========
const switchMode = (newMode) => {
  mode.value = newMode
  setTimeout(() => {
    loginFormRef.value?.resetFields()
    registerFormRef.value?.resetFields()
    forgotFormRef.value?.resetFields()
  }, 0)
}

const handleSendEmailCode = async () => {
  const email = registerForm.email

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    ElMessage.warning('请输入正确的邮箱')
    return
  }

  smsLoading.value = true
  try {
    const res = await sendEmailCode(email)
    ElMessage.success('验证码已发送，请查看邮箱')

    if (res.data && res.data.code) {
      console.log('【邮箱验证码】', res.data.code)
    }

    smsCountdown.value = 60
    const timer = setInterval(() => {
      smsCountdown.value--
      if (smsCountdown.value <= 0) clearInterval(timer)
    }, 1000)
  } catch (error) {
    ElMessage.error('发送失败，请重试')
  } finally {
    smsLoading.value = false
  }
}

const sendSmsCode = async () => {
  const phone = mode.value === 'login' ? loginForm.phone :
                mode.value === 'register' ? registerForm.phone :
                forgotForm.phone

  if (!/^1[3-9]\d{9}$/.test(phone)) {
    ElMessage.warning('请输入正确的手机号')
    return
  }

  smsLoading.value = true
  try {
    await sendSms(phone)
    ElMessage.success('验证码已发送，请查看短信')

    smsCountdown.value = 60
    const timer = setInterval(() => {
      smsCountdown.value--
      if (smsCountdown.value <= 0) clearInterval(timer)
    }, 1000)
  } catch (error) {
    ElMessage.error('发送失败，请重试')
  } finally {
    smsLoading.value = false
  }
}

const handleLogin = async () => {
  const formRef = loginFormRef.value
  if (!formRef) {
    ElMessage.error('页面加载异常，请刷新重试')
    return
  }

  let valid = false
  try {
    valid = await formRef.validate()
  } catch (err) {
    ElMessage.warning('请检查输入信息')
    return
  }

  if (!valid) return

  loading.value = true

  try {
    if (loginType.value === 'account') {
      if (!loginForm.username || !loginForm.password) {
        ElMessage.warning('请输入用户名和密码')
        loading.value = false
        return
      }

      const res = await login({
        username: loginForm.username,
        password: loginForm.password
      })

      let token = null
      let user = null

      if (res.data) {
        if (res.data.token) {
          token = res.data.token
          user = res.data.user
        } else if (typeof res.data === 'string') {
          token = res.data
        }
      } else if (res.token) {
        token = res.token
        user = res.user
      }

      if (!token) {
        ElMessage.error('登录失败：未获取到认证信息')
        loading.value = false
        return
      }

      userStore.setToken(token)
      if (user) {
        userStore.setUserInfo(user)
        if (user.role) {
          localStorage.setItem('userRole', user.role)
        }
      }

    } else {
      const res = await smsLogin({
        phone: loginForm.phone,
        code: loginForm.smsCode
      })

      let token = null
      let user = null

      if (res.data) {
        if (res.data.token) {
          token = res.data.token
          user = res.data.user
        }
      } else if (res.token) {
        token = res.token
        user = res.user
      }

      if (!token) {
        ElMessage.error('登录失败：未获取到认证信息')
        loading.value = false
        return
      }

      userStore.setToken(token)
      if (user) userStore.setUserInfo(user)
    }

    if (rememberMe.value) {
      localStorage.setItem('rememberUser', loginForm.username || loginForm.phone)
    }

    // 加载工作区
    await workspaceStore.loadWorkspaces()

    ElMessage.success('登录成功！')
    setTimeout(() => {
      router.push('/home')
    }, 100)

  } catch (error) {
    console.error('登录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleRegister = async () => {
  const valid = await registerFormRef.value?.validate().catch(() => false)
  if (!valid) return

  if (!registerForm.agreement) {
    ElMessage.warning('请同意用户协议')
    return
  }

  loading.value = true

  try {
    const res = await register({
      username: registerForm.username,
      password: registerForm.password,
      email: registerForm.email,
      code: registerForm.emailCode,
      role: registerForm.role
    })

    ElMessage.success('注册成功！请登录')
    switchMode('login')
  } catch (error) {
    console.error('注册失败:', error)
    ElMessage.error(error.response?.data?.message || '注册失败')
  } finally {
    loading.value = false
  }
}

const handleReset = async () => {
  const valid = await forgotFormRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    ElMessage.warning('密码重置功能开发中...')
  } catch (error) {
    console.error('重置失败:', error)
  } finally {
    loading.value = false
  }
}

const showAgreement = () => {
  ElMessageBox.alert('用户协议内容...', '用户协议', {
    confirmButtonText: '我知道了'
  })
}

const showPrivacy = () => {
  ElMessageBox.alert('隐私政策内容...', '隐私政策', {
    confirmButtonText: '我知道了'
  })
}
</script>

<style scoped>
.login-page {
  width: 100vw;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  position: relative;
}

.login-page::before {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(10, 14, 26, 0.75);
  z-index: 1;
}

.login-card {
  position: relative;
  z-index: 10;
  display: flex;
  width: 900px;
  min-height: 560px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-brand {
  width: 360px;
  background: linear-gradient(135deg, #165dff 0%, #0e4ad0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  padding: 40px;
}

.brand-content {
  text-align: center;
}

.brand-content h2 {
  font-size: 24px;
  font-weight: 700;
  margin: 16px 0 8px;
}

.brand-content > p {
  font-size: 14px;
  opacity: 0.8;
  line-height: 1.6;
  margin-bottom: 40px;
}

.brand-features {
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: left;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  opacity: 0.9;
}

.login-form-area {
  flex: 1;
  padding: 40px 48px;
  display: flex;
  flex-direction: column;
}

.form-header {
  margin-bottom: 24px;
}

.form-header h3 {
  font-size: 24px;
  font-weight: 600;
  color: #1d2129;
  margin: 0 0 8px;
}

.form-header p {
  font-size: 14px;
  color: #86909c;
  margin: 0;
}

.login-tabs :deep(.el-tabs__header) {
  margin-bottom: 24px;
}

.login-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
}

.login-tabs :deep(.el-tabs__item) {
  font-size: 15px;
}

.login-form {
  flex: 1;
}

.login-form :deep(.el-input__wrapper) {
  box-shadow: 0 0 0 1px #dcdfe6 inset;
  border-radius: 8px;
  padding: 0 12px;
}

.login-form :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #165dff inset !important;
}

.login-form :deep(.el-input__inner) {
  height: 44px;
  border: none;
  box-shadow: none;
}

.login-form :deep(.el-input__suffix) {
  margin-right: 4px;
}

.sms-code-row {
  display: flex;
  gap: 12px;
}

.sms-input {
  flex: 1;
}

.sms-code-row .el-button {
  width: 120px;
  white-space: nowrap;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 8px 0 20px;
}

.forgot-link {
  font-size: 14px;
  color: #165dff;
  cursor: pointer;
}

.forgot-link:hover {
  text-decoration: underline;
}

.submit-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 8px;
}

.form-footer {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #86909c;
}

.switch-link {
  color: #165dff;
  cursor: pointer;
  font-weight: 500;
  margin-left: 4px;
}

.switch-link:hover {
  text-decoration: underline;
}

.agreement-link {
  color: #165dff;
  cursor: pointer;
}

.other-login {
  margin-top: 24px;
}

.divider-text {
  font-size: 13px;
  color: #c9cdd4;
}

.social-login {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 16px;
}

.social-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  background: #f2f3f5;
  color: #86909c;
}

.social-icon:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.social-icon.wechat:hover {
  background: #07c160;
  color: #fff;
}

.social-icon.dingtalk:hover {
  background: #0089ff;
  color: #fff;
}

.social-icon.workwechat:hover {
  background: #2e7bee;
  color: #fff;
}

.login-footer {
  position: relative;
  z-index: 10;
  text-align: center;
  padding: 20px;
  color: rgba(255, 255, 255, 0.5);
  font-size: 13px;
}

.login-footer p {
  margin: 4px 0;
}

.login-footer span {
  cursor: pointer;
  transition: color 0.3s;
}

.login-footer span:hover {
  color: #fff;
}

@media (max-width: 768px) {
  .login-card {
    width: 90vw;
    flex-direction: column;
  }

  .login-brand {
    width: 100%;
    padding: 24px;
    min-height: 160px;
  }

  .brand-features {
    display: none;
  }

  .login-form-area {
    padding: 24px;
  }
}
</style>
