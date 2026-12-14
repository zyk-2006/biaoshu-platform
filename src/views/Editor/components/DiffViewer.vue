<<template>
  <el-dialog v-model="visible" title="实时防冲突 — Diff 比对" width="900px" :close-on-click-modal="false">
    <el-alert :title="`检测到 ${info.user} 于 ${info.time} 保存了内容`" type="warning" :closable="false" show-icon style="margin-bottom: 16px" />
    <div class="diff-box">
      <div class="diff-side">
        <div class="side-title"><el-tag type="info">当前版本（本地）</el-tag></div>
        <div class="side-body" v-html="leftHtml" />
      </div>
      <div class="diff-vs">VS</div>
      <div class="diff-side">
        <div class="side-title"><el-tag type="danger">远程版本（{{ info.user }}）</el-tag></div>
        <div class="side-body" v-html="rightHtml" />
      </div>
    </div>
    <template #footer>
      <el-button @click="resolve('local')"><el-icon><CircleCheck /></el-icon> 保留本地</el-button>
      <el-button type="warning" @click="resolve('remote')"><el-icon><Download /></el-icon> 接受远程</el-button>
      <el-button type="primary" @click="merge"><el-icon><DocumentCopy /></el-icon> 智能合并</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, watch, ref } from 'vue'
import { CircleCheck, Download, DocumentCopy } from '@element-plus/icons-vue'
import { useDiff } from '../composables/useDiff.js'

const props = defineProps({ modelValue: Boolean, localContent: String, remoteContent: String, conflictInfo: Object })
const emit = defineEmits(['update:modelValue', 'resolve'])

const visible = computed({ get: () => props.modelValue, set: v => emit('update:modelValue', v) })
const { computeLineDiff, renderSideBySide } = useDiff()
const leftHtml = ref(''), rightHtml = ref('')
const info = computed(() => props.conflictInfo || {})

watch(() => [props.localContent, props.remoteContent, props.modelValue], () => {
  if (!props.modelValue) return
  const { left, right } = renderSideBySide(computeLineDiff(props.localContent || '', props.remoteContent || ''))
  leftHtml.value = left; rightHtml.value = right
}, { immediate: true })

const resolve = (s) => { emit('resolve', s); visible.value = false }

const merge = () => {
  const diff = computeLineDiff(props.remoteContent || '', props.localContent || '')
  let merged = ''
  diff.forEach(i => { if (i.type === 'equal' || i.type === 'insert') merged += i.line + '\n' })
  emit('resolve', 'merge', merged)
  visible.value = false
}
</script>

<style scoped lang="scss">
.diff-box { display: flex; gap: 12px; height: 480px; border: 1px solid #e4e7ed; border-radius: 4px; overflow: hidden;
  .diff-side { flex: 1; display: flex; flex-direction: column; overflow: hidden;
    .side-title { padding: 8px 12px; background: #f5f7fa; border-bottom: 1px solid #e4e7ed; }
    .side-body { flex: 1; overflow: auto; padding: 12px; font-family: 'Courier New', monospace; font-size: 13px; line-height: 1.8; white-space: pre-wrap;
      :deep(.diff-line) { padding: 2px 8px; border-radius: 3px; margin: 2px 0;
        &.diff-equal { color: #606266; }
        &.diff-delete { background: #fde2e2; color: #f56c6c; text-decoration: line-through; }
        &.diff-insert { background: #e1f3d8; color: #67c23a; }
        &.diff-empty { color: #c0c4cc; background: #f5f7fa; }
      }
    }
  }
  .diff-vs { width: 40px; display: flex; align-items: center; justify-content: center; background: #f5f7fa; color: #909399; font-weight: 600; border-left: 1px solid #e4e7ed; border-right: 1px solid #e4e7ed; }
}
</style>