// 角色定义
export const ROLES = {
  SYSTEM_ADMIN: 'system_admin',      // 系统管理员
  WORKSPACE_ADMIN: 'workspace_admin',  // 工作区管理员
  BID_SPECIALIST: 'bid_specialist',    // 标书专员
  FRONTEND_DEV: 'frontend_dev'         // 前端开发者（全权限）
}

// 角色权限映射
export const ROLE_PERMISSIONS = {
  [ROLES.SYSTEM_ADMIN]: {
    pages: ['/dashboard', '/rfp', '/bid/create', '/bid/edit/:id', '/editor/:id', 
            '/asset/qualification', '/asset/performance', '/asset/certificate', '/setting'],
    actions: ['create', 'edit', 'delete', 'approve', 'export', 'manage_users', 'manage_workspace']
  },
  [ROLES.WORKSPACE_ADMIN]: {
    pages: ['/dashboard', '/rfp', '/bid/create', '/bid/edit/:id', '/editor/:id', 
            '/asset/qualification', '/asset/performance', '/asset/certificate', '/setting'],
    actions: ['create', 'edit', 'delete', 'approve', 'export', 'manage_workspace']
  },
  [ROLES.BID_SPECIALIST]: {
    pages: ['/dashboard', '/rfp', '/bid/create', '/bid/edit/:id', '/editor/:id', 
            '/asset/qualification', '/asset/performance', '/asset/certificate'],
    actions: ['create', 'edit', 'delete', 'export']
  },
  // 前端开发者：拥有所有权限
  [ROLES.FRONTEND_DEV]: {
    pages: ['*'],  // 所有页面
    actions: ['*'] // 所有操作
  }
}

// 菜单配置
export const MENU_CONFIG = [
  { path: '/dashboard', title: '工作区大盘', icon: 'Dashboard', roles: [ROLES.SYSTEM_ADMIN, ROLES.WORKSPACE_ADMIN, ROLES.BID_SPECIALIST, ROLES.FRONTEND_DEV] },
  { path: '/rfp', title: '招标解析', icon: 'Document', roles: [ROLES.WORKSPACE_ADMIN, ROLES.BID_SPECIALIST, ROLES.FRONTEND_DEV] },
  { path: '/bid/create', title: '创建标书', icon: 'Plus', roles: [ROLES.WORKSPACE_ADMIN, ROLES.BID_SPECIALIST, ROLES.FRONTEND_DEV] },
  { path: '/asset/qualification', title: '资质管理', icon: 'Trophy', roles: [ROLES.WORKSPACE_ADMIN, ROLES.BID_SPECIALIST, ROLES.FRONTEND_DEV] },
  { path: '/asset/performance', title: '业绩管理', icon: 'Medal', roles: [ROLES.WORKSPACE_ADMIN, ROLES.BID_SPECIALIST, ROLES.FRONTEND_DEV] },
  { path: '/asset/certificate', title: '证书管理', icon: 'Stamp', roles: [ROLES.WORKSPACE_ADMIN, ROLES.BID_SPECIALIST, ROLES.FRONTEND_DEV] },
  { path: '/setting', title: '系统设置', icon: 'Setting', roles: [ROLES.SYSTEM_ADMIN, ROLES.WORKSPACE_ADMIN, ROLES.FRONTEND_DEV] }
]