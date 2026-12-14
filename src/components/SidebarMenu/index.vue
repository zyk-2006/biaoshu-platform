<<template>
  <div class="sidebar-menu">
    <div class="logo">
      <el-icon :size="28"><DocumentChecked /></el-icon>
      <span>标书系统</span>
    </div>
    
    <el-scrollbar class="menu-scroll">
      <el-menu
        :default-active="activePath"
        :collapse="isCollapse"
        :collapse-transition="false"
        router
      >
        <template v-for="item in authorizedMenus" :key="item.path || item.name">
          <!-- 有子菜单 -->
          <el-sub-menu v-if="item.children" :index="item.path || item.name">
            <template #title>
              <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
              <span>{{ item.name }}</span>
            </template>
            <el-menu-item
              v-for="child in item.children"
              :key="child.path"
              :index="child.path"
            >
              {{ child.name }}
            </el-menu-item>
          </el-sub-menu>
          
          <!-- 无子菜单 -->
          <el-menu-item v-else :index="item.path">
            <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
            <template #title>
              <span>{{ item.name }}</span>
            </template>
          </el-menu-item>
        </template>
      </el-menu>
    </el-scrollbar>
    
    <div class="user-info">
      <el-avatar :size="32" :icon="UserFilled" />
      <div class="user-detail">
        <div class="username">{{ userName }}</div>
        <el-tag size="small" :type="roleTagType">{{ roleText }}</el-tag>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { DocumentChecked, UserFilled } from '@element-plus/icons-vue'
import { getAuthorizedMenus, getCurrentRole } from '@/permissions/index.js'

const route = useRoute()
const isCollapse = ref(false)

const activePath = computed(() => route.path)

// 有权限的菜单
const authorizedMenus = computed(() => getAuthorizedMenus())

// 用户信息
const userInfo = computed(() => JSON.parse(localStorage.getItem('userInfo') || '{}'))
const userName = computed(() => userInfo.value.name || '管理员')
const roleText = computed(() => {
  const map = {
    system_admin: '系统管理员',
    workspace_admin: '工作区管理员',
    bid_specialist: '标书专员'
  }
  return map[getCurrentRole()] || '未知角色'
})
const roleTagType = computed(() => {
  const map = {
    system_admin: 'danger',
    workspace_admin: 'warning',
    bid_specialist: 'success'
  }
  return map[getCurrentRole()] || 'info'
})
</script>

<style scoped lang="scss">
.sidebar-menu {
  width: 220px;
  height: 100vh;
  background: #001529;
  color: #fff;
  display: flex;
  flex-direction: column;
  
  .logo {
    height: 64px;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 20px;
    border-bottom: 1px solid rgba(255,255,255,0.1);
    font-size: 18px;
    font-weight: 600;
  }
  
  .menu-scroll {
    flex: 1;
    
    :deep(.el-menu) {
      background: transparent;
      border-right: none;
      
      .el-menu-item, .el-sub-menu__title {
        color: rgba(255,255,255,0.65);
        
        &:hover, &.is-active {
          color: #fff;
          background: #1890ff;
        }
      }
      
      .el-sub-menu__title {
        color: rgba(255,255,255,0.65);
      }
    }
  }
  
  .user-info {
    padding: 16px 20px;
    border-top: 1px solid rgba(255,255,255,0.1);
    display: flex;
    align-items: center;
    gap: 12px;
    
    .user-detail {
      .username {
        font-size: 14px;
        font-weight: 500;
        margin-bottom: 4px;
      }
    }
  }
}
</style>