<<template>
  <div class="home-content">
    <Banner :user-name="userName" />
    
    <div class="content-grid">
      <div class="content-left">
        <RecentTasks :tasks="recentTasks" @click="goTask" @more="goDashboard" />
      </div>
      <div class="content-right">
        <NoticeBoard :notices="notices" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Banner from './Banner.vue'
import RecentTasks from './RecentTasks.vue'
import NoticeBoard from './NoticeBoard.vue'

const router = useRouter()
const userName = ref('管理员')

const recentTasks = ref([
  { id: 1, name: '2026风电场运维项目', status: '进行中', updateTime: '2小时前' },
  { id: 2, name: '光伏电站维保服务', status: '待完善', updateTime: '昨天' },
  { id: 3, name: '老旧线路改造工程', status: '已完成', updateTime: '3天前' },
  { id: 4, name: '变电站智能化升级', status: '进行中', updateTime: '5天前' }
])

const notices = ref([
  { id: 1, title: '系统将于今晚进行升级维护', date: '2026-05-22', type: 'system', read: false },
  { id: 2, title: '新增电力工程类标书模板', date: '2026-05-20', type: 'update', read: false },
  { id: 3, title: '关于规范标书格式的通知', date: '2026-05-18', type: 'notice', read: true }
])

const goTask = (task) => {
  router.push(`/bid/edit/${task.id}`)
}

const goDashboard = () => {
  router.push('/dashboard')
}
</script>

<style scoped>
.home-content {
  width: 100%;
}

.content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-top: 20px;
}

@media (max-width: 1024px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
}
</style>