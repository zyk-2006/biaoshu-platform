import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'
import { hasPagePermission } from '@/permissions/index.js'
import { useUserStore } from '@/stores/user.js'

import Login from '../views/Login/index.vue'
import Home from '../views/Home/index.vue'
import HomeContent from '../views/Home/components/HomeContent.vue'
import Dashboard from '../views/Dashboard/index.vue'
import RfpParser from '../views/RfpParser/index.vue'
import BidCreate from '../views/BidCreate/index.vue'
import BidEdit from '../views/BidEdit/index.vue'
import Qualification from '../views/Asset/Qualification/index.vue'
import Performance from '../views/Asset/Performance/index.vue'
import Certificate from '../views/Asset/Certificate/index.vue'
import SystemSetting from '../views/SystemSetting/index.vue'

const routes = [
  // 封面页（默认首页）
  {
    path: '/',
    name: 'Cover',
    component: () => import('@/views/Cover/index.vue'),
    meta: { public: true }
  },

  // 登录页
  { 
    path: '/login', 
    component: Login, 
    meta: { public: true } 
  },

  // 首页布局框架
  {
    path: '/home',
    component: Home,
    redirect: '/home/content',
    children: [
      { path: 'content', component: HomeContent }
    ],
    meta: { requiresAuth: true, permission: '/home' }
  },

  // 工作区大盘
  {
    path: '/dashboard',
    component: Home,
    children: [
      { path: '', component: Dashboard }
    ],
    meta: { requiresAuth: true, permission: '/dashboard' }
  },

  // 招标解析
  {
    path: '/rfp',
    component: RfpParser,
    meta: { requiresAuth: true, permission: '/rfp', fullScreen: true }
  },

  // 新建标书
  {
    path: '/bid/create',
    component: Home,
    children: [
      { path: '', component: BidCreate }
    ],
    meta: { requiresAuth: true, permission: '/bid/create' }
  },

  // 编辑标书
  {
    path: '/bid/edit/:id',
    component: Home,
    children: [
      { path: '', component: BidEdit }
    ],
    meta: { requiresAuth: true, permission: '/bid/edit/:id' }
  },

  // 资质管理
  {
    path: '/asset/qualification',
    component: Home,
    children: [
      { path: '', component: Qualification }
    ],
    meta: { requiresAuth: true, permission: '/asset/qualification' }
  },

  // 业绩管理
  {
    path: '/asset/performance',
    component: Home,
    children: [
      { path: '', component: Performance }
    ],
    meta: { requiresAuth: true, permission: '/asset/performance' }
  },

  // 证书管理
  {
    path: '/asset/certificate',
    component: Home,
    children: [
      { path: '', component: Certificate }
    ],
    meta: { requiresAuth: true, permission: '/asset/certificate' }
  },

  // 系统设置
  {
    path: '/setting',
    component: Home,
    children: [
      { path: '', component: SystemSetting }
    ],
    meta: { requiresAuth: true, permission: '/setting' }
  },

  // 消息中心
  {
    path: '/messages',
    component: Home,
    children: [
      { path: '', component: () => import('@/views/MessageCenter/index.vue') }
    ],
    meta: { requiresAuth: true, permission: '/messages' }
  },

  // 编辑器（独立全屏，不嵌套 Home 布局）
  {
    path: '/editor/:id',
    name: 'Editor',
    component: () => import('@/views/Editor/index.vue'),
    meta: { requiresAuth: true, permission: '/editor/:id', fullScreen: true }
  },

  // 404 兜底
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 权限守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')

  // 公开页面直接放行
  if (to.meta.public) {
    next()
    return
  }

  // 未登录跳转登录
  if (!token) {
    next('/login')
    return
  }

  // 检查页面权限
  if (to.meta.permission && !hasPagePermission(to.meta.permission)) {
    ElMessage.error('您没有权限访问该页面')
    next('/home')
    return
  }

  next()
})

export default router
