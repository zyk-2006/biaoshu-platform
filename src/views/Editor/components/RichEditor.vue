<<template>
  <div class="rich-editor">
    <div class="toolbar">
      <el-select v-model="heading" style="width:90px" size="small" @change="exec('formatBlock', false, heading)">
        <el-option label="正文" value="p" /><el-option label="标题1" value="h1" />
        <el-option label="标题2" value="h2" /><el-option label="标题3" value="h3" />
      </el-select>
      <el-divider direction="vertical" />
      
      <!-- 粗体：不用图标，用文字 B -->
      <el-button text @click="exec('bold')" :type="isBold?'primary':''">
        <span style="font-weight:900;font-size:14px">B</span>
      </el-button>
      
      <!-- 斜体：同样改用文字 I（如果 Italic 也有问题） -->
      <el-button text @click="exec('italic')" :type="isItalic?'primary':''">
        <span style="font-style:italic;font-weight:600;font-size:14px">I</span>
      </el-button>
      
      <el-button text @click="exec('underline')">
        <span style="text-decoration:underline;font-weight:600;font-size:14px">U</span>
      </el-button>
      
      <el-divider direction="vertical" />
      <el-button text :icon="List" @click="exec('insertUnorderedList')" />
      <el-button text @click="exec('insertOrderedList')">
        <span style="font-weight:600;font-size:14px">1.</span>
      </el-button>
      
      <el-divider direction="vertical" />
      <el-button text @click="insertTable">
        <span style="font-size:14px">▦</span>
      </el-button>
      
      <el-divider direction="vertical" />
      <el-dropdown @command="insertPlaceholder">
        <el-button text :icon="MagicStick">占位符<<el-icon class="el-icon--right"><ArrowDown /></el-icon></el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item v-for="p in registry" :key="p.key" :command="p.key">
              <span :style="{color:p.color}">●</span> {{ p.label }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <div ref="editorRef" class="content" contenteditable="true" @input="onInput" @click="onClick" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { List, MagicStick, ArrowDown } from '@element-plus/icons-vue'
import { usePlaceholder } from '../composables/usePlaceholder.js'

const props = defineProps({ modelValue: { type: String, default: '' } })
const emit = defineEmits(['update:modelValue', 'outline-change'])

const editorRef = ref(null)
const heading = ref('p')
const isBold = ref(false), isItalic = ref(false)
const { registry } = usePlaceholder()

let raw = props.modelValue || ''

watch(() => props.modelValue, (v) => {
  if (v !== raw) { raw = v || ''; if (editorRef.value) editorRef.value.innerHTML = raw }
})

onMounted(() => { if (editorRef.value) editorRef.value.innerHTML = raw })

const onInput = () => {
  raw = editorRef.value.innerHTML
  emit('update:modelValue', raw)
  emit('outline-change', raw)
  updateState()
}

const onClick = () => updateState()

const exec = (cmd, showUI = false, val = null) => {
  document.execCommand(cmd, showUI, val)
  editorRef.value.focus(); updateState()
}

const updateState = () => {
  isBold.value = document.queryCommandState('bold')
  isItalic.value = document.queryCommandState('italic')
  heading.value = document.queryCommandValue('formatBlock') || 'p'
}

const insertTable = () => {
  const html = `<table style="width:100%;border-collapse:collapse;margin:12px 0;border:1px solid #ccc">
    <tr><th style="border:1px solid #ccc;padding:8px">标题1</th><th style="border:1px solid #ccc;padding:8px">标题2</th></tr>
    <tr><td style="border:1px solid #ccc;padding:8px">内容1</td><td style="border:1px solid #ccc;padding:8px">内容2</td></tr>
  </table>`
  exec('insertHTML', false, html)
}

const insertPlaceholder = (key) => {
  exec('insertHTML', false, `{{${key}}}`)
}

const setHtml = (html) => { raw = html; editorRef.value.innerHTML = raw; emit('update:modelValue', raw) }

defineExpose({ setHtml })
</script>

<style scoped lang="scss">
.rich-editor { height: 100%; display: flex; flex-direction: column; background: #fff;
  .toolbar { padding: 8px 12px; border-bottom: 1px solid #e4e7ed; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; background: #f5f7fa; }
  .content { flex: 1; padding: 24px 32px; overflow-y: auto; font-size: 14px; line-height: 1.8; color: #303133; outline: none;
    &:focus { background: #fafafa; }
    :deep(h1) { font-size: 24px; border-bottom: 2px solid #409eff; padding-bottom: 8px; margin: 24px 0 16px; }
    :deep(h2) { font-size: 20px; border-left: 4px solid #67c23a; padding-left: 12px; margin: 20px 0 12px; }
    :deep(h3) { font-size: 16px; color: #606266; margin: 16px 0 8px; }
    :deep(p) { margin: 8px 0; }
    :deep(ul,ol) { padding-left: 24px; margin: 8px 0; }
    :deep(table) { width: 100%; border-collapse: collapse; margin: 12px 0;
      th, td { border: 1px solid #dcdfe6; padding: 8px 12px; text-align: left; }
      th { background: #f5f7fa; font-weight: 600; }
    }
  }
}
</style>