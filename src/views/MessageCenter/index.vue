<template>
  <div class="message-center">
    <div class="message-header">
      <h2>消息中心</h2>
      <div class="header-actions">
        <el-button type="primary" size="small" @click="loadMessages">
          <el-icon><Refresh /></el-icon> 刷新
        </el-button>
        <el-button size="small" @click="handleMarkAllRead">
          <el-icon><Check /></el-icon> 全部已读
        </el-button>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="message-tabs">
      <el-tab-pane label="收件箱" name="inbox">
        <div v-if="inboxList.length === 0" class="empty-state">
          <el-empty description="暂无消息" />
        </div>
        <div v-else class="message-list">
          <div
            v-for="msg in inboxList"
            :key="msg.id"
            class="message-item"
            :class="{ unread: msg.status === 'unread' }"
            @click="openMessage(msg)"
          >
            <div class="message-icon">
              <el-avatar :size="40" :style="{ backgroundColor: getMessageIconColor(msg.type) }">
                <el-icon :size="20" color="#fff">
                  <component :is="getMessageIcon(msg.type)" />
                </el-icon>
              </el-avatar>
            </div>
            <div class="message-content">
              <div class="message-title-row">
                <span class="message-title">{{ msg.title }}</span>
                <el-tag v-if="msg.status === 'unread'" size="small" type="danger">未读</el-tag>
                <el-tag v-else-if="msg.status === 'accepted'" size="small" type="success">已同意</el-tag>
                <el-tag v-else-if="msg.status === 'rejected'" size="small" type="info">已拒绝</el-tag>
              </div>
              <div class="message-preview">{{ msg.content }}</div>
              <div class="message-time">{{ formatTime(msg.createdAt) }}</div>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="已处理" name="handled">
        <div v-if="handledList.length === 0" class="empty-state">
          <el-empty description="暂无已处理消息" />
        </div>
        <div v-else class="message-list">
          <div
            v-for="msg in handledList"
            :key="msg.id"
            class="message-item"
            @click="openMessage(msg)"
          >
            <div class="message-icon">
              <el-avatar :size="40" :style="{ backgroundColor: getMessageIconColor(msg.type) }">
                <el-icon :size="20" color="#fff">
                  <component :is="getMessageIcon(msg.type)" />
                </el-icon>
              </el-avatar>
            </div>
            <div class="message-content">
              <div class="message-title-row">
                <span class="message-title">{{ msg.title }}</span>
                <el-tag v-if="msg.status === 'accepted'" size="small" type="success">已同意</el-tag>
                <el-tag v-else-if="msg.status === 'rejected'" size="small" type="info">已拒绝</el-tag>
              </div>
              <div class="message-preview">{{ msg.content }}</div>
              <div class="message-time">{{ formatTime(msg.createdAt) }}</div>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 邮件详情弹窗 -->
    <el-dialog
      v-model="showDetail"
      title="消息详情"
      width="500px"
      align-center
      @closed="onDialogClosed"
    >
      <div v-if="currentMessage" class="message-detail">
        <div class="detail-header">
          <h3>{{ currentMessage.title }}</h3>
          <span class="detail-time">{{ formatTime(currentMessage.createdAt) }}</span>
        </div>
        <div class="detail-content">{{ currentMessage.content }}</div>

        <!-- 邀请类型特殊处理 - 未处理时显示按钮 -->
        <div v-if="currentMessage.type === 'invitation' && (currentMessage.status === 'unread' || currentMessage.status === 'read')" class="invitation-actions">
          <el-button type="primary" @click="handleAccept">
            <el-icon><Check /></el-icon> 同意加入
          </el-button>
          <el-button @click="handleReject">
            <el-icon><Close /></el-icon> 拒绝
          </el-button>
        </div>

        <div v-else-if="currentMessage.type === 'invitation' && currentMessage.status === 'accepted'" class="invitation-result">
          <el-tag type="success" size="large">已加入工作区</el-tag>
        </div>

        <div v-else-if="currentMessage.type === 'invitation' && currentMessage.status === 'rejected'" class="invitation-result">
          <el-tag type="info" size="large">已拒绝邀请</el-tag>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Check, Close, Bell, Message, User } from '@element-plus/icons-vue'
import { getInbox, markAsRead, markAllAsRead, handleInvitation } from '@/api/message'

const activeTab = ref('inbox')
const inboxList = ref([])
const showDetail = ref(false)
const currentMessage = ref(null)
const needMarkRead = ref(false)  // 标记是否需要标记已读

const handledList = computed(() => {
  return inboxList.value.filter(msg => msg.status === 'accepted' || msg.status === 'rejected')
})

const loadMessages = async () => {
  try {
    const res = await getInbox()
    if (res.code === 200) {
      inboxList.value = res.data || []
    }
  } catch (error) {
    console.error('加载消息失败:', error)
  }
}

const openMessage = (msg) => {
  currentMessage.value = { ...msg }  // 复制对象，避免直接修改列表中的数据
  showDetail.value = true
  needMarkRead.value = msg.status === 'unread'
}

const onDialogClosed = async () => {
  // 弹窗关闭后标记已读
  if (needMarkRead.value && currentMessage.value) {
    try {
      await markAsRead(currentMessage.value.id)
      // 更新列表中的状态
      const msg = inboxList.value.find(m => m.id === currentMessage.value.id)
      if (msg) msg.status = 'read'
    } catch (error) {
      console.error('标记已读失败:', error)
    }
    needMarkRead.value = false
  }
  currentMessage.value = null
}

const handleAccept = async () => {
  if (!currentMessage.value) return

  try {
    const res = await handleInvitation(currentMessage.value.id, true)
    if (res.code === 200) {
      ElMessage.success('已成功加入工作区')
      currentMessage.value.status = 'accepted'

      // 更新列表中的状态
      const msg = inboxList.value.find(m => m.id === currentMessage.value.id)
      if (msg) msg.status = 'accepted'

      needMarkRead.value = false  // 已处理，不需要再标记已读

      setTimeout(() => {
        showDetail.value = false
        location.reload()  // 刷新页面加载新工作区
      }, 1000)
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '处理失败')
  }
}

const handleReject = async () => {
  if (!currentMessage.value) return

  try {
    await ElMessageBox.confirm('确定要拒绝此邀请吗？', '确认', {
      confirmButtonText: '拒绝',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const res = await handleInvitation(currentMessage.value.id, false)
    if (res.code === 200) {
      ElMessage.success('已拒绝邀请')
      currentMessage.value.status = 'rejected'

      // 更新列表中的状态
      const msg = inboxList.value.find(m => m.id === currentMessage.value.id)
      if (msg) msg.status = 'rejected'

      needMarkRead.value = false  // 已处理，不需要再标记已读

      showDetail.value = false
    }
  } catch (error) {
    if (error === 'cancel') return
    ElMessage.error(error.response?.data?.message || '处理失败')
  }
}

const handleMarkAllRead = async () => {
  try {
    await markAllAsRead()
    ElMessage.success('已全部标记为已读')
    await loadMessages()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const getMessageIcon = (type) => {
  const icons = {
    invitation: User,
    system: Bell,
    normal: Message
  }
  return icons[type] || Message
}

const getMessageIconColor = (type) => {
  const colors = {
    invitation: '#165dff',
    system: '#ff7d00',
    normal: '#86909c'
  }
  return colors[type] || '#86909c'
}

const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  const now = new Date()
  const diff = now - date

  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

onMounted(() => {
  loadMessages()
})
</script>

<style scoped>
.message-center {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.message-header h2 {
  margin: 0;
  font-size: 20px;
  color: #1d2129;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.message-tabs :deep(.el-tabs__header) {
  margin-bottom: 16px;
}

.empty-state {
  padding: 40px 0;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.message-item {
  display: flex;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid #e5e6eb;
  cursor: pointer;
  transition: all 0.2s;
}

.message-item:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.message-item.unread {
  background: #f0f7ff;
  border-color: #165dff;
}

.message-icon {
  flex-shrink: 0;
}

.message-content {
  flex: 1;
  min-width: 0;
}

.message-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.message-title {
  font-size: 15px;
  font-weight: 500;
  color: #1d2129;
  flex: 1;
}

.message-item.unread .message-title {
  font-weight: 600;
}

.message-preview {
  font-size: 13px;
  color: #86909c;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  margin-bottom: 6px;
}

.message-time {
  font-size: 12px;
  color: #c9cdd4;
}

/* 详情弹窗 */
.message-detail {
  padding: 10px 0;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e6eb;
}

.detail-header h3 {
  margin: 0;
  font-size: 18px;
  color: #1d2129;
}

.detail-time {
  font-size: 13px;
  color: #86909c;
}

.detail-content {
  font-size: 14px;
  color: #4e5969;
  line-height: 1.8;
  white-space: pre-line;
  margin-bottom: 24px;
}

.invitation-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  padding-top: 16px;
  border-top: 1px solid #e5e6eb;
}

.invitation-result {
  text-align: center;
  padding-top: 16px;
  border-top: 1px solid #e5e6eb;
}
</style>
