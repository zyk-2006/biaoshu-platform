<template>
  <el-dialog
    v-model="visible"
    title="导出标书"
    width="400px"
    :close-on-click-modal="false"
  >
    <div class="export-options">
      <p class="tip">请选择导出格式：</p>
      <el-radio-group v-model="format">
        <el-radio label="word">Word 文档 (.docx)</el-radio>
        <el-radio label="pdf">PDF 文档 (.pdf)</el-radio>
      </el-radio-group>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="handleExport" :loading="loading">
          确认导出
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { bidApi } from '@/api/bid.js'

const props = defineProps({
  modelValue: { type: Boolean, required: true },
  bidId: { type: [String, Number], required: true },
  bidName: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue'])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const format = ref('word')
const loading = ref(false)

const handleExport = async () => {
  loading.value = true
  try {
    const api = format.value === 'word' ? bidApi.exportWord : bidApi.exportPdf
    const res = await api(props.bidId)
    
    const blob = new Blob([res.data], {
      type: format.value === 'word' 
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'application/pdf'
    })
    
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${props.bidName || '标书'}_${props.bidId}.${format.value === 'word' ? 'docx' : 'pdf'}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
    
    ElMessage.success('导出成功')
    visible.value = false
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.export-options {
  padding: 20px 0;
}
.tip {
  margin-bottom: 16px;
  color: #606266;
  font-size: 14px;
}
.el-radio-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>