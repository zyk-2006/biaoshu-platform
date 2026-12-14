<template>
  <div class="recent-tasks card-panel">
    <div class="panel-header">
      <h3>最近任务</h3>
      <el-button text type="primary" size="small" @click="$emit('more')">查看更多</el-button>
    </div>
    <div class="task-list">
      <div
        v-for="task in tasks"
        :key="task.id"
        class="task-item"
        @click="$emit('click', task)"
      >
        <div class="task-info">
          <div class="task-name">{{ task.name }}</div>
          <div class="task-meta">
            <el-tag :type="statusType(task.status)" size="small" effect="light" round>
              {{ task.status }}
            </el-tag>
            <span class="task-time">{{ task.updateTime }}</span>
          </div>
        </div>
        <el-icon class="task-arrow"><ArrowRight /></el-icon>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ArrowRight } from '@element-plus/icons-vue'

defineProps({
  tasks: { type: Array, default: () => [] }
})

defineEmits(['click', 'more'])

const statusType = (s) => {
  const map = { '已完成': 'success', '进行中': 'warning', '待完善': 'danger' }
  return map[s] || 'info'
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

.task-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.task-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.task-item:hover {
  background: #f7f8fa;
}

.task-name {
  font-size: 14px;
  color: #1d2129;
  font-weight: 500;
  margin-bottom: 6px;
}

.task-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.task-time {
  font-size: 12px;
  color: #86909c;
}

.task-arrow {
  color: #c9cdd4;
  font-size: 16px;
}
</style>