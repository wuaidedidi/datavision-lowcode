import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import logger from '@/utils/logger'

const USERS_KEY = 'datavision_users'
const AUTH_KEY = 'datavision_auth'

// 预置用户
const DEFAULT_USERS = [
  { username: 'admin', password: '123456', nickname: '管理员', avatar: '' }
]

function getUsers() {
  const raw = localStorage.getItem(USERS_KEY)
  if (!raw) {
    localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS))
    return [...DEFAULT_USERS]
  }
  return JSON.parse(raw)
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref(null)
  const isAuthenticated = computed(() => !!currentUser.value)

  function initAuth() {
    const saved = localStorage.getItem(AUTH_KEY)
    if (saved) {
      try {
        currentUser.value = JSON.parse(saved)
        logger.info('恢复登录状态', { user: currentUser.value.username })
      } catch {
        localStorage.removeItem(AUTH_KEY)
      }
    }
    // 确保默认用户存在
    getUsers()
  }

  function login(username, password) {
    const users = getUsers()
    const user = users.find(u => u.username === username && u.password === password)
    if (!user) {
      return { success: false, message: '用户名或密码错误' }
    }
    const userData = { username: user.username, nickname: user.nickname, avatar: user.avatar }
    currentUser.value = userData
    localStorage.setItem(AUTH_KEY, JSON.stringify(userData))
    logger.info('用户登录成功', { username })
    return { success: true }
  }

  function register(username, password, nickname) {
    const users = getUsers()
    if (users.find(u => u.username === username)) {
      return { success: false, message: '用户名已存在' }
    }
    const newUser = { username, password, nickname: nickname || username, avatar: '' }
    users.push(newUser)
    saveUsers(users)
    logger.info('用户注册成功', { username })
    return { success: true }
  }

  function logout() {
    logger.info('用户退出登录', { username: currentUser.value?.username })
    currentUser.value = null
    localStorage.removeItem(AUTH_KEY)
  }

  function updateProfile(updates) {
    if (!currentUser.value) return
    const users = getUsers()
    const idx = users.findIndex(u => u.username === currentUser.value.username)
    if (idx !== -1) {
      if (updates.nickname) users[idx].nickname = updates.nickname
      if (updates.avatar !== undefined) users[idx].avatar = updates.avatar
      if (updates.password) users[idx].password = updates.password
      saveUsers(users)
      currentUser.value = { ...currentUser.value, ...updates }
      delete currentUser.value.password
      localStorage.setItem(AUTH_KEY, JSON.stringify(currentUser.value))
      logger.info('用户信息更新', { username: currentUser.value.username })
    }
  }

  return {
    currentUser,
    isAuthenticated,
    initAuth,
    login,
    register,
    logout,
    updateProfile
  }
})
