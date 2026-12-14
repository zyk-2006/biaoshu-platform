<template>
  <div class="user-management">
    <div class="page-header">
      <h3>用户管理</h3>
      <el-button type="primary" :icon="Refresh" @click="loadUsers">刷新</el-button>
    </div>
    
    <el-table :data="userList" v-loading="loading" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="username" label="用户名" min-width="150" />
      <el-table-column prop="email" label="邮箱" min-width="200" />
      <el-table-column prop="uid" label="UID" width="120" />
      <el-table-column prop="role" label="当前角色" width="120">
        <template #default="{ row }">
          <el-tag :type="roleTagType(row.role)">{{ roleText(row.role) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="enabled" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.enabled !== false ? 'success' : 'danger'">
            {{ row.enabled !== false ? '正常' : '已停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="380" fixed="right">
        <template #default="{ row }">
          <div class="action-row">
            <!-- 角色修改 -->
            <div class="role-edit-row">
              <el-select 
                v-model="row.newRole" 
                placeholder="选择新角色" 
                size="small" 
                style="width: 120px"
              >
                <el-option label="系统管理员" value="system_admin" />
                <el-option label="工作区管理员" value="workspace_admin" />
                <el-option label="标书专员" value="bid_specialist" />
              </el-select>
              <el-button 
                type="primary" 
                size="small" 
                :disabled="row.newRole === row.role"
                @click="handleUpdateRole(row)"
              >
                保存
              </el-button>
            </div>
            <!-- 启用/停用 -->
            <el-button
              v-if="row.enabled !== false"
              type="danger"
              size="small"
              :disabled="row.role === 'system_admin'"
              @click="handleDisable(row)"
            >
              停用
            </el-button>
            <el-button
              v-else
              type="success"
              size="small"
              @click="handleEnable(row)"
            >
              启用
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    
    <div class="pagination-bar">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { getUserList, updateUserRole, enableUser, disableUser } from '@/api/user.js'

const loading = ref(false)
const userList = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const roleText = (role) => {
  const map = {
    'system_admin': '系统管理员',
    'workspace_admin': '工作区管理员',
    'bid_specialist': '标书专员'
  }
  return map[role] || role
}

const roleTagType = (role) => {
  const map = {
    'system_admin': 'danger',
    'workspace_admin': 'warning',
    'bid_specialist': 'success'
  }
  return map[role] || 'info'
}

const loadUsers = async () => {
  loading.value = true
  try {
    const res = await getUserList({ page: currentPage.value - 1, size: pageSize.value })
    if (res.code === 200) {
      userList.value = (res.data?.content || res.data?.list || res.data || []).map(u => ({ 
        ...u, 
        newRole: u.role 
      }))
      total.value = res.data?.totalElements || res.data?.total || userList.value.length
    }
  } catch (error) {
    console.error('加载用户失败:', error)
    ElMessage.error('加载用户失败')
  } finally {
    loading.value = false
  }
}

const handleUpdateRole = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定将用户「${row.username}」的角色修改为「${roleText(row.newRole)}」？`,
      '确认修改角色',
      { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' }
    )
    
    const res = await updateUserRole(row.id, row.newRole)
    if (res.code === 200) {
      ElMessage.success('角色修改成功')
      row.role = row.newRole
    } else {
      ElMessage.error(res.message || '操作失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    console.error('修改角色失败:', error)
    ElMessage.error(error.response?.data?.message || '修改失败')
  }
}

// 新增：停用用户
const handleDisable = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定停用用户「${row.username}」？停用后该用户将无法登录。`,
      '确认停用账号',
      { confirmButtonText: '确认停用', cancelButtonText: '取消', type: 'warning' }
    )
    
    const res = await disableUser(row.id)
    if (res.code === 200) {
      ElMessage.success('账号已停用')
      row.enabled = false
    } else {
      ElMessage.error(res.message || '操作失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    console.error('停用失败:', error)
    ElMessage.error(error.response?.data?.message || '停用失败')
  }
}

// 新增：启用用户
const handleEnable = async (row) => {
  try {
    const res = await enableUser(row.id)
    if (res.code === 200) {
      ElMessage.success('账号已启用')
      row.enabled = true
    } else {
      ElMessage.error(res.message || '操作失败')
    }
  } catch (error) {
    console.error('启用失败:', error)
    ElMessage.error(error.response?.data?.message || '启用失败')
  }
}

const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
  loadUsers()
}

const handlePageChange = (val) => {
  currentPage.value = val
  loadUsers()
}

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.user-management {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.action-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.role-edit-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-bar {
  display: flex;
  justify-content: flex-end;
  padding: 20px 0;
}
</style>