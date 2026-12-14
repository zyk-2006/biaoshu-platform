<template>
  <div class="home-banner">
    <div class="welcome-text">
      <h2>{{ greeting }}，{{ userName }}</h2>
      <p>{{ dateText }}</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  userName: { type: String, default: '管理员' }
})

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return '早上好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const dateText = computed(() => {
  const now = new Date()
  const week = ['日', '一', '二', '三', '四', '五', '六']
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 星期${week[now.getDay()]}`
})
</script>

<style scoped>
.home-banner {
  background: linear-gradient(135deg, #165dff 0%, #4e8aff 100%);
  border-radius: 12px;
  padding: 24px 28px;
  color: #fff;
}

.welcome-text h2 {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 8px;
}

.welcome-text p {
  font-size: 13px;
  opacity: 0.85;
  margin: 0;
}
</style>