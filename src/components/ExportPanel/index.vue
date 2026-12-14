<<template>
  <el-dialog
    v-model="visible"
    title="文档导出"
    width="480px"
    :close-on-click-modal="false"
  >
    <div class="export-options">
      <div class="preview-info">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="标书名称">{{ bidName }}</el-descriptions-item>
          <el-descriptions-item label="文档字数">{{ wordCount }}</el-descriptions-item>
          <el-descriptions-item label="占位符状态">
            <el-tag :type="placeholderFilled ? 'success' : 'warning'" size="small">
              {{ placeholderFilled ? '已填充' : `未填充 (${unfilledCount} 个)` }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="关联资产">
            <el-tag type="info" size="small">{{ assetCount }} 项</el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <el-divider />

      <div class="format-select">
        <div class="format-title">选择导出格式</div>
        <div class="format-list">
          <div
            v-for="fmt in formats"
            :key="fmt.value"
            class="format-item"
            :class="{ active: selectedFormat === fmt.value }"
            @click="selectedFormat = fmt.value"
          >
            <el-icon :size="32" :color="fmt.color">
              <component :is="fmt.icon" />
            </el-icon>
            <div class="format-name">{{ fmt.label }}</div>
            <div class="format-desc">{{ fmt.desc }}</div>
          </div>
        </div>
      </div>

      <el-divider />

      <div class="export-settings">
        <el-checkbox v-model="settings.includeCover">包含封面页</el-checkbox>
        <el-checkbox v-model="settings.includeCatalog">自动生成目录</el-checkbox>
        <el-checkbox v-model="settings.watermark">添加水印（机密）</el-checkbox>
        <el-checkbox v-model="settings.pageNumber">显示页码</el-checkbox>
      </div>
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="exporting" :icon="Download" @click="handleExport">
        {{ exporting ? '生成中...' : '立即导出' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Document, DocumentChecked, Files, Download } from '@element-plus/icons-vue'
import { exportToDocxModern } from '@/utils/docxExport.js'
import { exportToPdfPrint, exportToMarkdown } from '@/utils/pdfExport.js'

const props = defineProps({
  modelValue: Boolean,
  bidId: String,
  bidName: { type: String, default: '未命名标书' },
  htmlContent: { type: String, default: '' },
  wordCount: { type: Number, default: 0 },
  placeholders: { type: Array, default: () => [] },
  assets: { type: Array, default: () => [] }
})

const emit = defineEmits(['update:modelValue', 'export'])

const visible = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const selectedFormat = ref('docx')
const exporting = ref(false)

const formats = [
  { value: 'docx', label: 'Word 文档', desc: '.doc 格式，可编辑', icon: Document, color: '#409eff' },
  { value: 'pdf', label: 'PDF 文档', desc: '.pdf 格式，不可编辑', icon: DocumentChecked, color: '#f56c6c' },
  { value: 'md', label: 'Markdown', desc: '.md 格式，纯文本', icon: Files, color: '#67c23a' }
]

const settings = ref({
  includeCover: true,
  includeCatalog: true,
  watermark: true,
  pageNumber: true
})

const placeholderFilled = computed(() => props.placeholders.every(p => p.filled))
const unfilledCount = computed(() => props.placeholders.filter(p => !p.filled).length)
const assetCount = computed(() => props.assets.length)

const handleExport = async () => {
  if (!props.htmlContent) {
    ElMessage.warning('文档内容为空，无法导出')
    return
  }

  exporting.value = true

  try {
    let processedHtml = props.htmlContent

    // 替换占位符
    props.placeholders.forEach(p => {
      if (p.value) {
        processedHtml = processedHtml.replace(
          new RegExp(`\\{\\{${p.key}\\}\\}`, 'g'),
          p.value
        )
      }
    })

    // 添加封面
    if (settings.value.includeCover) {
      const coverHtml = `
        <div style="text-align:center;padding:120px 0;">
          <h1 style="font-size:36pt;margin-bottom:40px;">${props.bidName}</h1>
          <p style="font-size:14pt;color:#666;">投标文件</p>
          <p style="font-size:12pt;color:#999;margin-top:80px;">${new Date().toLocaleDateString('zh-CN')}</p>
        </div>
        <div style="page-break-after:always;"></div>
      `
      processedHtml = coverHtml + processedHtml
    }

    // 添加水印
    if (settings.value.watermark) {
      processedHtml = `<div style="background:url('data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'200\\' height=\\'200\\'><text x=\\'50%\\' y=\\'50%\\' font-size=\\'14\\' fill=\\'%23ddd\\' transform=\\'rotate(-45 100 100)\\' text-anchor=\\'middle\\'>机密文件</text></svg>');">${processedHtml}</div>`
    }

    const filename = `${props.bidName}_${new Date().toISOString().slice(0, 10)}`

    switch (selectedFormat.value) {
      case 'docx':
        exportToDocxModern(processedHtml, filename)
        break
      case 'pdf':
        exportToPdfPrint(processedHtml, filename)
        break
      case 'md':
        exportToMarkdown(processedHtml, filename)
        break
    }

    emit('export', { format: selectedFormat.value, filename })
    ElMessage.success(`${filename}.${selectedFormat.value} 导出成功`)
    visible.value = false
  } catch (err) {
    console.error('导出失败:', err)
    ElMessage.error('导出失败: ' + err.message)
  } finally {
    exporting.value = false
  }
}
</script>

<style scoped lang="scss">
.export-options {
  .preview-info {
    margin-bottom: 16px;
  }

  .format-select {
    .format-title {
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 12px;
      color: #303133;
    }

    .format-list {
      display: flex;
      gap: 12px;

      .format-item {
        flex: 1;
        border: 2px solid #e4e7ed;
        border-radius: 8px;
        padding: 16px;
        text-align: center;
        cursor: pointer;
        transition: all 0.3s;

        &:hover {
          border-color: #a0cfff;
          background: #f5f7fa;
        }

        &.active {
          border-color: #409eff;
          background: #ecf5ff;
        }

        .format-name {
          font-size: 14px;
          font-weight: 500;
          margin-top: 8px;
          color: #303133;
        }

        .format-desc {
          font-size: 12px;
          color: #909399;
          margin-top: 4px;
        }
      }
    }
  }

  .export-settings {
    display: flex;
    flex-direction: column;
    gap: 8px;

    :deep(.el-checkbox) {
      margin-right: 0;
    }
  }
}
</style>