<template>
  <div class="notice-board card-panel">
    <div class="panel-header">
      <h3>通知公告</h3>
      <el-button text type="primary" size="small">全部已读</el-button>
    </div>
    <div class="notice-list">
      <div
        v-for="notice in notices"
        :key="notice.id"
        class="notice-item"
        :class="{ unread: !notice.read }"
      >
        <div class="notice-dot" v-if="!notice.read" />
        <div class="notice-content">
          <div class="notice-title">{{ notice.title }}</div>
          <div class="notice-date">{{ notice.date }}</div>
        </div>
        <el-tag :type="noticeType(notice.type)" size="small" effect="plain">
          {{ typeText(notice.type) }}
        </el-tag>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  notices: { type: Array, default: () => [] }
})

const noticeType = (type) => {
  const map = { system: 'danger', update: 'primary', notice: 'info' }
  return map[type] || 'info'
}

const typeText = (type) => {
  const map = { system: '系统', update: '更新', notice: '公告' }
  return map[type] || '其他'
}
</script>

<style scoped>
.card-panel {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.panel-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1d2129;
  margin: 0;
}

.notice-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.notice-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  transition: all 0.2s;
  position: relative;
}

.notice-item:hover {
  background: #f7f8fa;
}

.notice-item.unread {
  background: #f0f7ff;
}

.notice-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #f53f3f;
  flex-shrink: 0;
}

.notice-content {
  flex: 1;
  min-width: 0;
}

.notice-title {
  font-size: 14px;
  color: #1d2129;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.notice-date {
  font-size: 12px;
  color: #86909c;
}
</style>