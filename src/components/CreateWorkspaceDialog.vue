<<template>
  <el-dialog
    v-model="visible"
    title="创建工作区"
    width="500px"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
    >
      <el-form-item label="工作区名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入工作区名称" />
      </el-form-item>
      <el-form-item label="工作区编码" prop="code">
        <el-input v-model="form.code" placeholder="英文编码，如：project2026" />
      </el-form-item>
      <el-form-item label="描述说明" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          placeholder="可选，描述工作区用途"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="saving" @click="handleSubmit">
        创建
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useWorkspaceStore } from '@/stores/workspace.js'

const workspaceStore = useWorkspaceStore()
const visible = ref(false)
const saving = ref(false)
const formRef = ref()

const form = ref({
  name: '',
  code: '',
  description: ''
})

const rules = {
  name: [{ required: true, message: '请输入工作区名称', trigger: 'blur' }],
  code: [
    { required: true, message: '请输入工作区编码', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_-]+$/, message: '编码只能包含字母、数字、下划线和横线', trigger: 'blur' }
  ]
}

const open = () => {
  form.value = { name: '', code: '', description: '' }
  visible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const submitData = {
      ...form.value,
      status: 1
    }
    
    await workspaceStore.addWorkspace(submitData)
    ElMessage.success('工作区创建成功')
    visible.value = false
  } catch (error) {
    ElMessage.error('创建失败：' + (error.message || '请稍后重试'))
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>