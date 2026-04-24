<template>
  <div class="login-page">
    <div class="login-bg">
      <div class="bg-circle c1"></div>
      <div class="bg-circle c2"></div>
      <div class="bg-circle c3"></div>
    </div>

    <div class="login-card">
      <div class="login-header">
        <div class="logo-icon">
          <el-icon :size="36"><DataAnalysis /></el-icon>
        </div>
        <h1 class="login-title">DataVision</h1>
        <p class="login-subtitle">低代码可视化平台</p>
      </div>

      <el-tabs v-model="activeTab" class="login-tabs" stretch>
        <el-tab-pane label="登录" name="login">
          <el-form ref="loginFormRef" :model="loginForm" :rules="loginRules" @submit.prevent="handleLogin">
            <el-form-item prop="username">
              <el-input v-model="loginForm.username" placeholder="请输入用户名" prefix-icon="User" size="large" />
            </el-form-item>
            <el-form-item prop="password">
              <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" prefix-icon="Lock" size="large" show-password @keyup.enter="handleLogin" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" size="large" :loading="loading" class="login-btn" @click="handleLogin">
                登 录
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="注册" name="register">
          <el-form ref="registerFormRef" :model="registerForm" :rules="registerRules" @submit.prevent="handleRegister">
            <el-form-item prop="username">
              <el-input v-model="registerForm.username" placeholder="请输入用户名" prefix-icon="User" size="large" />
            </el-form-item>
            <el-form-item prop="nickname">
              <el-input v-model="registerForm.nickname" placeholder="请输入昵称（选填）" prefix-icon="UserFilled" size="large" />
            </el-form-item>
            <el-form-item prop="password">
              <el-input v-model="registerForm.password" type="password" placeholder="请输入密码" prefix-icon="Lock" size="large" show-password />
            </el-form-item>
            <el-form-item prop="confirmPassword">
              <el-input v-model="registerForm.confirmPassword" type="password" placeholder="请确认密码" prefix-icon="Lock" size="large" show-password @keyup.enter="handleRegister" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" size="large" :loading="loading" class="login-btn" @click="handleRegister">
                注 册
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'

const router = useRouter()
const authStore = useAuthStore()

const activeTab = ref('login')
const loading = ref(false)

const loginFormRef = ref(null)
const registerFormRef = ref(null)

const loginForm = reactive({ username: '', password: '' })
const registerForm = reactive({ username: '', nickname: '', password: '', confirmPassword: '' })

const loginRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度 3-20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

async function handleLogin() {
  if (!loginFormRef.value) return
  try {
    await loginFormRef.value.validate()
  } catch {
    return
  }
  loading.value = true
  // 模拟网络延迟
  await new Promise(r => setTimeout(r, 500))
  const result = authStore.login(loginForm.username, loginForm.password)
  loading.value = false
  if (result.success) {
    ElMessage.success('登录成功，欢迎回来！')
    router.push('/')
  } else {
    ElMessage.error(result.message)
  }
}

async function handleRegister() {
  if (!registerFormRef.value) return
  try {
    await registerFormRef.value.validate()
  } catch {
    return
  }
  loading.value = true
  await new Promise(r => setTimeout(r, 500))
  const result = authStore.register(registerForm.username, registerForm.password, registerForm.nickname)
  loading.value = false
  if (result.success) {
    ElMessage.success('注册成功，请登录')
    activeTab.value = 'login'
    loginForm.username = registerForm.username
    loginForm.password = ''
  } else {
    ElMessage.error(result.message)
  }
}
</script>

<style scoped>
.login-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #030810 0%, #0a1020 50%, #0c1425 100%);
  position: relative;
  overflow: hidden;
}

.login-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.bg-circle {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.35;
}

.c1 {
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(0, 212, 255, 0.3), transparent);
  top: -150px;
  right: -100px;
  animation: float 8s ease-in-out infinite;
}

.c2 {
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(0, 255, 198, 0.2), transparent);
  bottom: -100px;
  left: -100px;
  animation: float 10s ease-in-out infinite reverse;
}

.c3 {
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(0, 212, 255, 0.15), transparent);
  top: 50%;
  left: 50%;
  animation: float 12s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(30px, -30px) scale(1.05); }
  66% { transform: translate(-20px, 20px) scale(0.95); }
}

.login-card {
  position: relative;
  z-index: 2;
  width: 420px;
  padding: 40px;
  background: rgba(12, 20, 37, 0.85);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(0, 212, 255, 0.12);
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6), 0 0 30px rgba(0, 212, 255, 0.08);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.logo-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: linear-gradient(135deg, #00d4ff, #00ffc6);
  margin-bottom: 16px;
  color: #030810;
  box-shadow: 0 8px 24px rgba(0, 212, 255, 0.25);
}

.login-title {
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, #00d4ff, #00ffc6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 2px;
  margin-bottom: 8px;
}

.login-subtitle {
  font-size: 14px;
  color: var(--dv-text-secondary);
  letter-spacing: 1px;
}

.login-tabs {
  margin-bottom: 10px;
}

.login-tabs :deep(.el-tabs__item) {
  color: var(--dv-text-muted) !important;
  font-size: 15px;
  font-weight: 500;
}

.login-tabs :deep(.el-tabs__item.is-active) {
  color: var(--dv-primary) !important;
}

.login-tabs :deep(.el-tabs__active-bar) {
  background: var(--dv-gradient-primary) !important;
  box-shadow: 0 1px 8px var(--dv-primary-glow);
}

.login-tabs :deep(.el-tabs__nav-wrap::after) {
  background-color: var(--dv-border) !important;
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 10px;
  letter-spacing: 4px;
  background: linear-gradient(135deg, #00d4ff, #00ffc6) !important;
  border: none !important;
  color: #030810 !important;
  transition: all 0.3s;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(0, 212, 255, 0.4), 0 0 40px rgba(0, 212, 255, 0.15);
}

/* Element Plus 表单覆盖 */
:deep(.el-input__wrapper) {
  background-color: rgba(10, 16, 32, 0.8) !important;
  border: 1px solid var(--dv-border) !important;
  border-radius: 10px !important;
  box-shadow: none !important;
  height: 44px;
}

:deep(.el-input__wrapper:hover) {
  border-color: var(--dv-border-active) !important;
}

:deep(.el-input__wrapper.is-focus) {
  border-color: var(--dv-primary) !important;
  box-shadow: 0 0 0 3px var(--dv-primary-glow), 0 0 10px rgba(0, 212, 255, 0.1) !important;
}

:deep(.el-input__inner) {
  color: var(--dv-text-primary) !important;
  font-size: 14px;
}

:deep(.el-input__prefix .el-icon) {
  color: var(--dv-text-muted);
  font-size: 16px;
}

:deep(.el-form-item) {
  margin-bottom: 22px;
}

:deep(.el-form-item__error) {
  padding-top: 4px;
}
</style>
