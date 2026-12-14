<template>
  <div class="workspace-selector">
    <el-dropdown trigger="click" @command="handleCommand">
      <span class="workspace-name">
        {{ currentWorkspace?.name || '选择工作区' }}
        <el-icon class="arrow-icon"><arrow-down /></el-icon>
      </span>
      <template #dropdown>
        <el-dropdown-menu class="workspace-dropdown">
          <el-dropdown-item
            v-for="ws in workspaceList"
            :key="ws.id"
            :command="ws.id"
            :class="{ 'is-active': ws.id === currentWorkspace?.id }"
          >
            <div class="workspace-item">
              <span class="name">{{ ws.name }}</span>
              <!-- 删除按钮：仅 system_admin 可见 -->
              <el-button
                v-if="isSystemAdmin && workspaceList.length > 1 && ws.id !== currentWorkspace?.id"
                type="danger"
                link
                size="small"
                class="delete-btn"
                @click.stop="handleDelete(ws)"
              >
                <el-icon><delete /></el-icon>
              </el-button>
            </div>
          </el-dropdown-item>
          <!-- 创建工作区：仅 system_admin 可见 -->
          <el-dropdown-item v-if="isSystemAdmin" divided command="create">
            <el-icon><plus /></el-icon>
            创建工作区
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>

    <CreateWorkspaceDialog ref="createWorkspaceDialogRef" />

    <el-dialog
      v-model="deleteDialogVisible"
      title="删除工作区"
      width="420px"
      align-center
      :close-on-click-modal="false"
    >
      <div class="delete-content">
        <el-icon class="warning-icon" color="#f56c6c" :size="48"><warning-filled /></el-icon>
        <p class="delete-title">确定要删除工作区 <strong>"{{ deletingWorkspace?.name }}"</strong> 吗？</p>
        <p class="delete-tip">删除后该工作区下的所有标书项目将无法恢复，请谨慎操作！</p>
      </div>
      <template #footer>
        <el-button @click="deleteDialogVisible = false">取消</el-button>
        <el-button type="danger" :loading="deleteLoading" @click="confirmDelete">
          确认删除
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useWorkspaceStore } from '@/stores/workspace'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import { ArrowDown, Plus, Delete, WarningFilled } from '@element-plus/icons-vue'
import CreateWorkspaceDialog from './CreateWorkspaceDialog.vue'

const workspaceStore = useWorkspaceStore()
const userStore = useUserStore()

const workspaceList = computed(() => workspaceStore.workspaceList)
const createWorkspaceDialogRef = ref()
const deleteDialogVisible = ref(false)
const deletingWorkspace = ref(null)
const deleteLoading = ref(false)

const currentWorkspace = computed(() => workspaceStore.currentWorkspace)

// 角色判断
const isSystemAdmin = computed(() => userStore.role === 'system_admin')

const loadWorkspaces = async () => {
  await workspaceStore.loadWorkspaces()
}

const handleCommand = (command) => {
  if (command === 'create') {
    createWorkspaceDialogRef.value?.open()
    return
  }
  if (command === 'logout') {
    // 调用 userStore 的 logout 方法
    const userStore = useUserStore()
    userStore.logout()
    // 跳转到登录页
    window.location.href = '/login'
    return
  }
  const ws = workspaceList.value.find(item => item.id === command)
  if (ws && ws.id !== currentWorkspace.value?.id) {
    workspaceStore.setCurrentWorkspace(ws)
    window.location.reload()
  }
}

const handleDelete = (workspace) => {
  deletingWorkspace.value = workspace
  deleteDialogVisible.value = true
}

const confirmDelete = async () => {
  if (!deletingWorkspace.value) return

  deleteLoading.value = true
  try {
    await workspaceStore.removeWorkspace(deletingWorkspace.value.id)
    ElMessage.success('工作区删除成功')
    deleteDialogVisible.value = false
  } catch (error) {
    ElMessage.error(error.message || '删除失败')
  } finally {
    deleteLoading.value = false
    deletingWorkspace.value = null
  }
}

onMounted(() => {
  loadWorkspaces()
})
</script>

<style scoped>
.workspace-selector {
  display: inline-flex;
  align-items: center;
}

.workspace-name {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  color: #303133;
  font-weight: 500;
  padding: 6px 12px;
  border-radius: 4px;
  transition: background 0.2s;
  font-size: 14px;
}

.workspace-name:hover {
  background: #f5f7fa;
}

.arrow-icon {
  font-size: 12px;
  color: #909399;
}

.workspace-dropdown {
  min-width: 180px;
}

.workspace-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-width: 140px;
  gap: 16px;
}

.workspace-item .name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 删除按钮默认灰色，悬停时变红色 */
.delete-btn {
  opacity: 0.6;
  transition: all 0.2s;
  padding: 2px;
  color: #f56c6c !important;
}

.delete-btn:hover {
  opacity: 1;
  background: #fef0f0;
}

:deep(.el-dropdown-item:hover .delete-btn) {
  opacity: 1;
}

.is-active {
  color: #409eff;
  font-weight: 500;
}

.delete-content {
  text-align: center;
  padding: 16px 0;
}

.warning-icon {
  margin-bottom: 16px;
}

.delete-title {
  font-size: 16px;
  color: #303133;
  margin-bottom: 8px;
}

.delete-title strong {
  color: #f56c6c;
}

.delete-tip {
  font-size: 13px;
  color: #909399;
  margin-top: 0;
}
</style>