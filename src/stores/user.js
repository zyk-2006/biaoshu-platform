import { defineStore } from 'pinia'
import { ref,computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || '{}'))

  // 新增：role 独立存储，方便权限判断
  const role = ref(localStorage.getItem('userRole') || '')

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => role.value === 'system_admin')
  const isWorkspaceAdmin = computed(() => role.value === 'workspace_admin')
  const isBidSpecialist = computed(() => role.value === 'bid_specialist')

  const setToken = (newToken) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUserInfo = (info) => {
    userInfo.value = info
    localStorage.setItem('userInfo', JSON.stringify(info))
    // 同步设置 role
    if (info.role) {
      role.value = info.role
      localStorage.setItem('userRole', info.role)
    }
  }

  const setRole = (newRole) => {
    role.value = newRole
    localStorage.setItem('userRole', newRole)
  }

  const logout = () => {
    token.value = ''
    userInfo.value = {}
    role.value = ''
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('userRole')
    localStorage.removeItem('currentWorkspace')
    localStorage.removeItem('workspaceCachedUserId')
  }

  return {
    token,
    userInfo,
    role,
    isLoggedIn,
    isAdmin,
    isWorkspaceAdmin,
    isBidSpecialist,
    setToken,
    setUserInfo,
    setRole,
    logout
  }
})
