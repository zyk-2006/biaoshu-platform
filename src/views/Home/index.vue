<template>
  <div class="home-layout">
    <!-- 左侧边栏 — 固定不动 -->
    <aside class="home-sidebar">
      <div class="sidebar-header">
        <div class="logo">
          <el-icon :size="24" color="#165dff"><DocumentChecked /></el-icon>
          <span>标书系统</span>
        </div>
      </div>

      <nav class="sidebar-menu">
        <div
          v-for="item in filteredMenuItems"
          :key="item.path"
          class="menu-item"
          :class="{ active: currentPath === item.path }"
          @click="handleNavigate(item.path)"
        >
          <div class="menu-icon" :style="{ background: item.bgColor }">
            <el-icon :size="18" :color="item.iconColor">
              <component :is="item.icon" />
            </el-icon>
          </div>
          <div class="menu-info">
            <div class="menu-name">{{ item.name }}</div>
          </div>
        </div>
      </nav>

      <div class="sidebar-footer">
        <div class="user-mini">
          <el-avatar :size="32" :icon="UserFilled" />
          <div class="user-info">
            <span class="user-name">{{ displayUserName }}</span>
            <span class="user-uid">UID: {{ displayUserUid }}</span>
            <span class="user-role">{{ displayRoleName }}</span>
          </div>
          <div class="user-actions">
            <!-- 邮件图标 -->
            <el-badge :value="unreadCount" :hidden="unreadCount === 0" class="message-badge">
              <el-icon class="message-icon" @click="goToMessages">
                <Message />
              </el-icon>
            </el-badge>
            <el-dropdown @command="handleCommand">
              <el-icon class="more-icon"><MoreFilled /></el-icon>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="logout">
                    <el-icon><SwitchButton /></el-icon>
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>
    </aside>

    <!-- 右侧内容区 — 根据路由变化 -->
    <main class="home-main">
      <!-- Banner 只在首页显示 -->
      <Banner v-if="currentPath === '/home'" :user-name="displayUserName" />

      <!-- 子路由内容 -->
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document,
  Reading,
  Edit,
  FolderOpened,
  DataLine,
  Setting,
  DocumentChecked,
  UserFilled,
  MoreFilled,
  SwitchButton,
  Message
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user.js'
import { getUnreadCount } from '@/api/message'
import Banner from './components/Banner.vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// ========== 用户信息 ==========
const userName = computed(() => userStore.userInfo?.username || '用户')
const userRole = computed(() => userStore.role || '')
const userUid = computed(() => userStore.userInfo?.uid || '')

const displayUserName = computed(() => userName.value)
const displayUserUid = computed(() => userUid.value)
const displayRoleName = computed(() => {
  const roleMap = {
    'system_admin': '系统管理员',
    'workspace_admin': '工作区管理员',
    'bid_specialist': '标书专员'
  }
  return roleMap[userRole.value] || '用户'
})

// ========== 未读消息 ==========
const unreadCount = ref(0)
let unreadTimer = null

const loadUnreadCount = async () => {
  try {
    const res = await getUnreadCount()
    if (res.code === 200) {
      unreadCount.value = res.data || 0
    }
  } catch (error) {
    console.error('获取未读消息失败:', error)
  }
}

const goToMessages = () => {
  router.push('/messages')
}

// ========== 菜单配置（含权限控制）==========
const allMenuItems = [
  { name: '首页', icon: 'DocumentChecked', path: '/home', bgColor: '#e8f3ff', iconColor: '#165dff', roles: ['system_admin', 'workspace_admin', 'bid_specialist'] },
  { name: '新建标书', icon: 'Document', path: '/bid/create', bgColor: '#e8f3ff', iconColor: '#165dff', roles: ['bid_specialist'] },
  { name: '工作区', icon: 'Edit', path: '/dashboard', bgColor: '#e8ffea', iconColor: '#00b42a', roles: ['system_admin', 'workspace_admin', 'bid_specialist'] },
  { name: '资质管理', icon: 'FolderOpened', path: '/asset/qualification', bgColor: '#f5e8ff', iconColor: '#722ed1', roles: ['workspace_admin', 'bid_specialist'] },
  { name: '业绩管理', icon: 'DataLine', path: '/asset/performance', bgColor: '#ffe8e8', iconColor: '#f53f3f', roles: ['workspace_admin', 'bid_specialist'] },
  { name: '消息中心', icon: 'Message', path: '/messages', bgColor: '#fff7e8', iconColor: '#ff7d00', roles: ['system_admin', 'workspace_admin', 'bid_specialist'] },
  { name: '系统设置', icon: 'Setting', path: '/setting', bgColor: '#e8f5ff', iconColor: '#0e8ee9', roles: ['system_admin'] }
]

const filteredMenuItems = computed(() => {
  const role = userStore.role
  if (!role) return []
  return allMenuItems.filter(item => item.roles.includes(role))
})

// ========== 路由导航 ==========
const currentPath = computed(() => route.path)

const handleNavigate = (path) => {
  router.push(path)
}

// ========== 下拉菜单操作 ==========
const handleCommand = (command) => {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      userStore.logout()
      router.push('/login')
      ElMessage.success('已退出登录')
    }).catch(() => {})
  }
}

onMounted(() => {
  loadUnreadCount()
  // 每30秒刷新一次未读数量
  unreadTimer = setInterval(loadUnreadCount, 30000)
})

onUnmounted(() => {
  if (unreadTimer) clearInterval(unreadTimer)
})
</script>

<style scoped>
.home-layout {
  display: flex;
  min-height: 100vh;
}

/* ========== 左侧边栏 ========== */
.home-sidebar {
  width: 220px;
  background: #fff;
  border-right: 1px solid #e5e6eb;
  flex-shrink: 0;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #f2f3f5;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 700;
  color: #1d2129;
}

.sidebar-menu {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.25s ease;
  margin-bottom: 4px;
}

.menu-item:hover {
  background: #f7f8fa;
}

.menu-item.active {
  background: #e8f3ff;
}

.menu-item.active .menu-name {
  color: #165dff;
  font-weight: 600;
}

.menu-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.menu-info {
  flex: 1;
}

.menu-name {
  font-size: 14px;
  color: #4e5969;
  font-weight: 500;
}

.menu-item.active .menu-name {
  color: #165dff;
}

/* ========== 底部用户信息 ========== */
.sidebar-footer {
  padding: 12px 16px;
  border-top: 1px solid #f2f3f5;
}

.user-mini {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow: hidden;
}

.user-name {
  font-size: 14px;
  color: #1d2129;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-uid {
  font-size: 11px;
  color: #86909c;
  font-family: monospace;
  background: #f2f3f5;
  padding: 1px 6px;
  border-radius: 4px;
  width: fit-content;
}

.user-role {
  font-size: 12px;
  color: #86909c;
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.message-badge :deep(.el-badge__content) {
  top: 6px;
  right: 6px;
}

.message-icon {
  font-size: 18px;
  color: #86909c;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s;
}

.message-icon:hover {
  background: #f2f3f5;
  color: #165dff;
}

.more-icon {
  font-size: 16px;
  color: #86909c;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.more-icon:hover {
  background: #f2f3f5;
  color: #4e5969;
}

/* ========== 右侧主体 ========== */
.home-main {
  flex: 1;
  margin-left: 220px;
  padding: 20px;
  min-height: 100vh;
  background: #f5f7fa;
  box-sizing: border-box;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ========== 响应式 ========== */
@media (max-width: 768px) {
  .home-sidebar {
    display: none;
  }
  .home-main {
    margin-left: 0;
  }
}
</style>
