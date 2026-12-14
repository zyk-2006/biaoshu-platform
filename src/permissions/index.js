import { useUserStore } from '@/stores/user.js'

// 页面权限配置
const pagePermissions = {
  '/dashboard': ['system_admin', 'workspace_admin', 'bid_specialist'],
  '/rfp': ['bid_specialist'],
  '/bid/create': ['bid_specialist'],
  '/bid/edit/:id': ['bid_specialist'],
  '/asset/qualification': ['workspace_admin', 'bid_specialist'],
  '/asset/performance': ['workspace_admin', 'bid_specialist'],
  '/asset/certificate': ['workspace_admin', 'bid_specialist'],
  '/setting': ['system_admin'],
  '/messages': ['system_admin', 'workspace_admin', 'bid_specialist']
}

/**
 * 检查页面权限
 */
export function hasPagePermission(permission) {
  const userStore = useUserStore()
  const role = userStore.role
  if (!role) return false

  const allowedRoles = pagePermissions[permission]
  if (!allowedRoles) return true

  return allowedRoles.includes(role)
}

/**
 * 检查按钮权限
 */
export function hasButtonPermission(permission) {
  const userStore = useUserStore()
  const role = userStore.role

  const buttonPermissions = {
    // 资质管理：仅工作区管理员
    'qualification:create': ['workspace_admin'],
    'qualification:update': ['workspace_admin'],
    'qualification:delete': ['workspace_admin'],
    // 业绩管理：仅工作区管理员
    'performance:create': ['workspace_admin'],
    'performance:update': ['workspace_admin'],
    'performance:delete': ['workspace_admin'],
    // 系统设置：仅系统管理员
    'setting:manage': ['system_admin'],
    // Dashboard 操作权限
    'workspace:create': ['system_admin'],
    'bid:create': ['bid_specialist'],
    'bid:delete': ['bid_specialist'],
    'bid:approve': ['workspace_admin'],
    'bid:reject': ['workspace_admin'],
    // 消息中心
    'message:invite': ['workspace_admin', 'system_admin']
  }

  const allowedRoles = buttonPermissions[permission]
  if (!allowedRoles) return true

  return allowedRoles.includes(role)
}

/**
 * hasActionPermission - hasButtonPermission 的别名
 */
export const hasActionPermission = hasButtonPermission
