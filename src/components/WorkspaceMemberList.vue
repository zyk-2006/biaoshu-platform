<template>
  <div v-if="workspaceId" class="workspace-member-list">
    <el-tooltip content="工作区成员" placement="bottom">
      <div class="member-avatars" @click="showMemberDialog = true">
        <div
          v-for="(member, index) in displayedMembers"
          :key="member.userId"
          class="member-avatar"
          :style="{ zIndex: displayedMembers.length - index, marginLeft: index > 0 ? '-8px' : '0' }"
        >
          <el-avatar
            :size="28"
            :style="{ backgroundColor: getAvatarColor(member.username) }"
          >
            {{ member.username ? member.username.charAt(0).toUpperCase() : '?' }}
          </el-avatar>
        </div>
        <div v-if="members.length > maxDisplay" class="member-avatar more-avatar">
          <el-avatar :size="28" :style="{ backgroundColor: '#e5e6eb', color: '#86909c' }">
            +{{ members.length - maxDisplay }}
          </el-avatar>
        </div>
      </div>
    </el-tooltip>

    <!-- 成员列表弹窗 -->
    <el-dialog
      v-model="showMemberDialog"
      title="工作区成员"
      width="560px"
      align-center
      :close-on-click-modal="true"
    >
      <div class="member-dialog-header">
        <el-button
          v-auth="['workspace_admin','system_admin']"
          type="primary"
          size="small"
          :icon="Plus"
          @click="showInviteDialog = true"
        >
          邀请成员
        </el-button>
      </div>

      <div class="member-list-content">
        <div
          v-for="member in members"
          :key="member.userId"
          class="member-item"
        >
          <el-avatar
            :size="36"
            :style="{ backgroundColor: getAvatarColor(member.username) }"
          >
            {{ member.username ? member.username.charAt(0).toUpperCase() : '?' }}
          </el-avatar>
          <div class="member-info">
            <div class="member-name">
              {{ member.username }}
              <span class="member-uid">UID: {{ member.uid }}</span>
            </div>
            <div class="member-roles">
              <el-tag v-if="member.role === 'owner'" size="small" type="warning">创建者</el-tag>
              <el-tag v-else size="small" type="info">成员</el-tag>
              <el-tag size="small" :type="getGlobalRoleType(member.globalRole)">
                {{ getGlobalRoleLabel(member.globalRole) }}
              </el-tag>
            </div>
          </div>
          <div class="member-actions">
            <span class="member-join-time">{{ formatJoinTime(member.joinedAt) }}</span>
            <el-button
              v-auth="['workspace_admin','system_admin']"
              v-if="member.role !== 'owner' && member.userId !== currentUserId"
              type="danger"
              link
              size="small"
              :icon="Delete"
              @click="handleRemove(member)"
            >
              移除
            </el-button>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 邀请成员弹窗 -->
    <el-dialog
      v-model="showInviteDialog"
      title="邀请成员加入工作区"
      width="400px"
      align-center
      :close-on-click-modal="false"
    >
      <el-form :model="inviteForm" label-width="90px">
        <el-form-item label="用户UID">
          <el-input
            v-model="inviteForm.uid"
            placeholder="请输入8位用户UID，如 10000001"
            maxlength="8"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showInviteDialog = false">取消</el-button>
        <el-button type="primary" :loading="inviteLoading" @click="handleInvite">
          发送邀请
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { getWorkspaceMembers, inviteUserToWorkspace, removeMember } from '@/api/workspace'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'

const props = defineProps({
  workspaceId: {
    type: [Number, String],
    default: null
  }
})

const userStore = useUserStore()
const members = ref([])
const showMemberDialog = ref(false)
const showInviteDialog = ref(false)
const inviteLoading = ref(false)
const maxDisplay = 4

const currentUserId = computed(() => userStore.userInfo?.id)

const displayedMembers = computed(() => {
  return members.value.slice(0, maxDisplay)
})

const inviteForm = ref({
  uid: ''
})

const loadMembers = async () => {
  if (!props.workspaceId) return
  try {
    const res = await getWorkspaceMembers(props.workspaceId)
    if (res.code === 200) {
      members.value = res.data || []
    }
  } catch (error) {
    console.error('加载工作区成员失败:', error)
  }
}

const handleInvite = async () => {
  if (!inviteForm.value.uid) {
    ElMessage.warning('请输入用户UID')
    return
  }

  const uid = inviteForm.value.uid.trim()
  if (!/^\d{8}$/.test(uid)) {
    ElMessage.warning('UID必须为8位数字')
    return
  }

  inviteLoading.value = true
  try {
    const res = await inviteUserToWorkspace(props.workspaceId, uid)
    if (res.code === 200) {
      ElMessage.success('邀请邮件已发送')
      showInviteDialog.value = false
      inviteForm.value.uid = ''
    } else {
      ElMessage.error(res.message || '邀请失败')
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '邀请失败')
  } finally {
    inviteLoading.value = false
  }
}

const handleRemove = async (member) => {
  try {
    await ElMessageBox.confirm(
      `确定要移除成员「${member.username}」吗？`,
      '确认移除',
      {
        confirmButtonText: '确认移除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const res = await removeMember(props.workspaceId, member.userId)
    if (res.code === 200) {
      ElMessage.success('成员已移除')
      await loadMembers()
    } else {
      ElMessage.error(res.message || '移除失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    ElMessage.error(error.response?.data?.message || '移除失败')
  }
}

const getAvatarColor = (username) => {
  if (!username) return '#165dff'
  const colors = ['#165dff', '#722ed1', '#f53f3f', '#ff7d00', '#00b42a', '#14c9c9', '#f7ba1e']
  let hash = 0
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

const getGlobalRoleType = (role) => {
  const map = {
    'system_admin': 'danger',
    'workspace_admin': 'warning',
    'bid_specialist': 'success'
  }
  return map[role] || 'info'
}

const getGlobalRoleLabel = (role) => {
  const map = {
    'system_admin': '系统管理员',
    'workspace_admin': '工作区管理员',
    'bid_specialist': '标书专员'
  }
  return map[role] || role
}

const formatJoinTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

watch(() => props.workspaceId, (newVal) => {
  if (newVal) {
    loadMembers()
  } else {
    members.value = []
  }
}, { immediate: true })
</script>

<style scoped>
.workspace-member-list {
  display: inline-flex;
  align-items: center;
}

.member-avatars {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 20px;
  transition: background 0.2s;
}

.member-avatars:hover {
  background: #f2f3f5;
}

.member-avatar {
  border: 2px solid #fff;
  border-radius: 50%;
  transition: transform 0.2s;
}

.member-avatar:hover {
  transform: translateY(-2px);
  z-index: 100 !important;
}

.more-avatar {
  margin-left: -8px;
}

.member-dialog-header {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f2f3f5;
}

.member-list-content {
  max-height: 400px;
  overflow-y: auto;
}

.member-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f2f3f5;
}

.member-item:last-child {
  border-bottom: none;
}

.member-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.member-name {
  font-size: 14px;
  font-weight: 500;
  color: #1d2129;
  display: flex;
  align-items: center;
  gap: 8px;
}

.member-uid {
  font-size: 12px;
  color: #86909c;
  font-weight: normal;
  background: #f2f3f5;
  padding: 2px 8px;
  border-radius: 4px;
}

.member-roles {
  display: flex;
  gap: 6px;
}

.member-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.member-join-time {
  font-size: 12px;
  color: #86909c;
}
</style>
