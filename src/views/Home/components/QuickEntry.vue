<template>
  <div class="quick-entry">
    <div
      v-for="item in entries"
      :key="item.name"
      class="entry-card"
      @click="$emit('navigate', item.path)"
    >
      <div class="entry-icon" :style="{ background: item.bgColor }">
        <el-icon :size="24" :color="item.iconColor">
          <component :is="item.icon" />
        </el-icon>
      </div>
      <div class="entry-name">{{ item.name }}</div>
      <div class="entry-desc">{{ item.desc }}</div>
    </div>
  </div>
</template>

<script setup>
import { Document, Edit, Reading, DataLine, FolderOpened, Setting } from '@element-plus/icons-vue'

defineEmits(['navigate'])

const entries = [
  { name: '新建标书', desc: '快速创建', icon: 'Document', path: '/bid/create', bgColor: '#e8f3ff', iconColor: '#165dff' },
  { name: '招标解析', desc: '智能分析', icon: 'Reading', path: '/rfp', bgColor: '#fff7e8', iconColor: '#ff7d00' },
  { name: '工作区', desc: '任务管理', icon: 'Edit', path: '/dashboard', bgColor: '#e8ffea', iconColor: '#00b42a' },
  { name: '资质管理', desc: '企业资质', icon: 'FolderOpened', path: '/asset/qualification', bgColor: '#f5e8ff', iconColor: '#722ed1' },
  { name: '业绩管理', desc: '项目业绩', icon: 'DataLine', path: '/asset/performance', bgColor: '#ffe8e8', iconColor: '#f53f3f' },
  { name: '系统设置', desc: '偏好配置', icon: 'Setting', path: '/setting', bgColor: '#e8f5ff', iconColor: '#0e8ee9' }
]
</script>

<style scoped>
.quick-entry {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.entry-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.entry-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.entry-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 12px;
}

.entry-name {
  font-size: 14px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 4px;
}

.entry-desc {
  font-size: 12px;
  color: #86909c;
}

@media (max-width: 1200px) {
  .quick-entry {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .quick-entry {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>