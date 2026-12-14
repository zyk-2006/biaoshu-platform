<<template>
  <teleport to="body">
    <transition name="fade-scale">
      <div v-if="visible" class="stream-overlay" :class="{ 'is-complete': isComplete }">
        <div class="particles">
          <div v-for="n in 20" :key="n" class="particle" :style="particleStyle(n)" />
        </div>

        <div class="center-stage">
          <div class="breathing-ring" :style="ringStyle">
            <div class="ring ring-1" />
            <div class="ring ring-2" />
            <div class="ring ring-3" />
            <div class="core">
              <el-icon :size="48" color="#fff">
                <component :is="currentIconComp" v-if="currentIconComp" />
                <Loading v-else />
              </el-icon>
              <div class="percentage">{{ Math.round(displayProgress) }}%</div>
            </div>
          </div>

          <div class="main-status">
            <div class="status-text">{{ mainStatus }}</div>
            <div v-if="subStatus" class="sub-status">{{ subStatus }}</div>
          </div>
        </div>

        <div class="thinking-timeline">
          <div class="timeline-line" :style="{ height: timelineProgress + '%' }" />
          <div
            v-for="(node, index) in nodes"
            :key="node.id"
            class="timeline-node"
            :class="[`status-${node.status}`, { 'is-last-active': index === lastActiveIndex }]"
          >
            <div class="node-dot">
              <el-icon v-if="node.status === 'completed'" :size="14" color="#67c23a"><CircleCheck /></el-icon>
              <el-icon v-else-if="node.status === 'active'" :size="14" color="#409eff"><Loading /></el-icon>
              <el-icon v-else :size="14" color="#c0c4cc"><MoreFilled /></el-icon>
            </div>
            <div class="node-content">
              <div class="node-title">{{ node.text }}</div>
              <div v-if="node.detail" class="node-detail">{{ node.detail }}</div>
            </div>
            <span v-if="node.status === 'active'" class="typing-cursor">|</span>
          </div>
        </div>

        <div class="bottom-actions">
          <div class="stream-info">
            <el-tag size="small" :type="connectionStatus.type">{{ connectionStatus.text }}</el-tag>
            <span v-if="speed > 0" class="speed">{{ speed }} token/s</span>
          </div>
          <el-button
            v-if="!isComplete && !isFailed"
            type="danger"
            plain
            size="small"
            :icon="Close"
            @click="handleCancel"
          >
            中断生成
          </el-button>
          <el-button
            v-else-if="isComplete"
            type="primary"
            size="small"
            :icon="Check"
            @click="handleClose"
          >
            完成，进入编辑
          </el-button>
          <el-button
            v-else-if="isFailed"
            type="warning"
            size="small"
            :icon="Refresh"
            @click="handleRetry"
          >
            重试
          </el-button>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
import { ref, computed, watch, onUnmounted, markRaw } from 'vue'
import {
  Loading, CircleCheck, MoreFilled, Close, Check, Refresh,
  Search, DocumentChecked, List, EditPen, MagicStick
} from '@element-plus/icons-vue'
import { createAIStream } from '@/utils/sse.js'


const props = defineProps({
  modelValue: Boolean,
  bidId: String,
  bidName: String
})

const emit = defineEmits(['update:modelValue', 'complete', 'cancel', 'error', 'retry'])

const visible = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const displayProgress = ref(0)
const mainStatus = ref('准备中...')
const subStatus = ref('')
const nodes = ref([])
const isComplete = ref(false)
const isFailed = ref(false)
const speed = ref(0)
const connectionStatus = ref({ type: 'info', text: '等待连接' })

const iconMap = {
  Search: markRaw(Search),
  DocumentChecked: markRaw(DocumentChecked),
  List: markRaw(List),
  EditPen: markRaw(EditPen),
  MagicStick: markRaw(MagicStick),
  CircleCheck: markRaw(CircleCheck),
  Loading: markRaw(Loading)
}

const currentIconComp = ref(null)

let streamConn = null
let tokenCount = 0
let lastTime = Date.now()
let progressTimer = null

const lastActiveIndex = computed(() => {
  for (let i = nodes.value.length - 1; i >= 0; i--) {
    if (nodes.value[i].status === 'active') return i
  }
  return -1
})

const timelineProgress = computed(() => {
  if (!nodes.value.length) return 0
  const completed = nodes.value.filter(n => n.status === 'completed').length
  return (completed / nodes.value.length) * 100
})

const ringStyle = computed(() => ({
  '--progress': String(displayProgress.value / 100)
}))

const start = async (apiUrl, payload) => {
  visible.value = true
  isComplete.value = false
  isFailed.value = false
  displayProgress.value = 0
  tokenCount = 0
  lastTime = Date.now()
  connectionStatus.value = { type: 'primary', text: '连接中...' }

  streamConn = createAIStream(apiUrl, payload, (status) => {
    switch (status.type) {
      case 'thinking':
        nodes.value = status.nodes
        const active = status.nodes.find(n => n.status === 'active')
        if (active) {
          mainStatus.value = active.text
          subStatus.value = active.detail || ''
          currentIconComp.value = iconMap[active.icon] || null
        }
        animateProgress(status.progress)
        connectionStatus.value = { type: 'success', text: '生成中' }
        break

      case 'content':
        animateProgress(status.progress)
        tokenCount++
        const now = Date.now()
        if (now - lastTime >= 1000) {
          speed.value = Math.round(tokenCount / ((now - lastTime) / 1000))
          tokenCount = 0
          lastTime = now
        }
        break

      case 'complete':
        isComplete.value = true
        displayProgress.value = 100
        mainStatus.value = '生成完成'
        subStatus.value = '标书正文已就绪，可进入编辑器查看'
        currentIconComp.value = iconMap.CircleCheck
        connectionStatus.value = { type: 'success', text: '已完成' }
        emit('complete', status.result)
        break

      case 'error':
      case 'failed':
        isFailed.value = true
        mainStatus.value = '生成中断'
        subStatus.value = status.message
        connectionStatus.value = { type: 'danger', text: '已中断' }
        emit('error', status)
        break
    }
  })

  streamConn.on('connected', () => {
    connectionStatus.value = { type: 'success', text: '已连接' }
  })

  try {
    await streamConn.connect()
  } catch (err) {
    isFailed.value = true
    mainStatus.value = '连接失败'
    subStatus.value = err.message
    connectionStatus.value = { type: 'danger', text: '连接失败' }
  }
}

const animateProgress = (target) => {
  if (progressTimer) clearInterval(progressTimer)
  progressTimer = setInterval(() => {
    const diff = target - displayProgress.value
    if (Math.abs(diff) < 0.5) {
      displayProgress.value = target
      clearInterval(progressTimer)
      progressTimer = null
    } else {
      displayProgress.value += diff * 0.15
    }
  }, 50)
}

const handleCancel = () => {
  streamConn?.cancel()
  visible.value = false
  emit('cancel')
}

const handleClose = () => {
  visible.value = false
}

const handleRetry = () => {
  emit('retry')
}

const particleStyle = (n) => ({
  left: Math.random() * 100 + '%',
  top: Math.random() * 100 + '%',
  animationDelay: n * 0.5 + 's',
  animationDuration: 8 + Math.random() * 12 + 's'
})

onUnmounted(() => {
  streamConn?.cancel()
  if (progressTimer) {
    clearInterval(progressTimer)
    progressTimer = null
  }
})

defineExpose({ start })
</script>

<style scoped lang="scss">
.stream-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: linear-gradient(135deg, #0d1b2a 0%, #1b2838 50%, #0d1b2a 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: #fff;
}

.stream-overlay.is-complete {
  .breathing-ring {
    animation: none;
  }
  .ring {
    animation: none;
    opacity: 0.3;
  }
  .core {
    animation: pulse-success 2s ease-in-out infinite;
  }
}

.particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.particle {
  position: absolute;
  width: 3px;
  height: 3px;
  background: rgba(64, 158, 255, 0.4);
  border-radius: 50%;
  animation: float-particle linear infinite;
}

.center-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 2;
  margin-bottom: 48px;
}

.breathing-ring {
  position: relative;
  width: 160px;
  height: 160px;
  margin-bottom: 32px;
}

.ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid transparent;
}

.ring-1 {
  border-color: rgba(64, 158, 255, 0.3);
  animation: breathe 3s ease-in-out infinite;
}

.ring-2 {
  inset: 12px;
  border-color: rgba(64, 158, 255, 0.2);
  animation: breathe 3s ease-in-out infinite;
  animation-delay: 0.5s;
}

.ring-3 {
  inset: 24px;
  border-color: rgba(64, 158, 255, 0.1);
  animation: breathe 3s ease-in-out infinite;
  animation-delay: 1s;
}

.core {
  position: absolute;
  inset: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 40px rgba(64, 158, 255, 0.4);
}

.percentage {
  margin-top: 4px;
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.main-status {
  text-align: center;
}

.status-text {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 2px;
  display: inline-block;
  background-image: linear-gradient(90deg, #ffffff, #a0cfff, #ffffff);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
  animation: shimmer 3s linear infinite;
}

.sub-status {
  margin-top: 8px;
  font-size: 14px;
  color: #8c9db5;
  min-height: 20px;
}

.thinking-timeline {
  position: relative;
  width: 320px;
  max-height: 280px;
  overflow-y: auto;
  padding-left: 24px;
  z-index: 2;
}

.timeline-line {
  position: absolute;
  left: 11px;
  top: 8px;
  width: 2px;
  background: linear-gradient(to bottom, #409eff, #67c23a);
  transition: height 0.6s ease;
  border-radius: 1px;
}

.timeline-node {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 0;
  transition: all 0.4s ease;
}

.node-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #2c3e50;
  border: 2px solid #4a5568;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  z-index: 1;
  transition: all 0.4s ease;
}

.node-content {
  flex: 1;
}

.node-title {
  font-size: 14px;
  color: #a0aec0;
  transition: color 0.3s;
}

.node-detail {
  font-size: 12px;
  color: #718096;
  margin-top: 2px;
}

.typing-cursor {
  color: #409eff;
  font-weight: 700;
  animation: blink 1s step-end infinite;
}

.timeline-node.status-completed .node-dot {
  background: rgba(103, 194, 58, 0.12);
  border-color: #67c23a;
}

.timeline-node.status-completed .node-title {
  color: #67c23a;
  text-decoration: line-through;
  opacity: 0.7;
}

.timeline-node.status-active .node-dot {
  background: rgba(64, 158, 255, 0.18);
  border-color: #409eff;
  animation: dot-pulse 2s infinite;
}

.timeline-node.status-active .node-title {
  color: #fff;
  font-weight: 500;
}

.timeline-node.is-last-active {
  transform: translateX(4px);
}

.bottom-actions {
  position: absolute;
  bottom: 40px;
  display: flex;
  align-items: center;
  gap: 16px;
  z-index: 2;
}

.stream-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.speed {
  font-size: 12px;
  color: #8c9db5;
  font-variant-numeric: tabular-nums;
}

/* 动画定义 */
@keyframes breathe {
  0%, 100% {
    transform: scale(1);
    opacity: 0.6;
  }
  50% {
    transform: scale(1.08);
    opacity: 1;
  }
}

@keyframes pulse-success {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 0 40px rgba(103, 194, 58, 0.4);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 0 60px rgba(103, 194, 58, 0.6);
  }
}

@keyframes shimmer {
  0% {
    background-position: 200% center;
  }
  100% {
    background-position: -200% center;
  }
}

@keyframes float-particle {
  0% {
    transform: translateY(100vh) scale(0);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(-10vh) scale(1);
    opacity: 0;
  }
}

@keyframes blink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}

@keyframes dot-pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(64, 158, 255, 0.4);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(64, 158, 255, 0);
  }
}

.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: all 0.5s ease;
}

.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>