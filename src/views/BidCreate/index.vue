<template>
  <div class="bid-create-page">
    <div class="page-header-bar">
      <div class="header-left">
        <el-button text :icon="ArrowLeft" @click="handleCancel">返回</el-button>
        <h2>新建标书</h2>
      </div>
      <div class="header-right">
        <WorkspaceSelector />
      </div>
    </div>

    <el-card class="form-card">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="bid-form"
      >
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="项目名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入项目名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目编号" prop="code">
              <el-input v-model="form.code" placeholder="请输入项目编号" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="招标单位" prop="client">
              <el-input v-model="form.client" placeholder="请输入招标单位" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="投标截止" prop="deadline">
              <el-date-picker
                v-model="form.deadline"
                type="date"
                placeholder="选择截止日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="项目类型" prop="type">
              <el-select v-model="form.type" placeholder="请选择" style="width: 100%">
                <el-option label="电力工程" value="power" />
                <el-option label="建筑工程" value="construction" />
                <el-option label="信息化" value="it" />
                <el-option label="运维服务" value="maintenance" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预算金额" prop="budget">
              <el-input-number
                v-model="form.budget"
                :min="0"
                :precision="2"
                :step="10000"
                style="width: 100%"
                placeholder="万元"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="负责人" prop="manager">
              <el-input v-model="form.manager" placeholder="请输入负责人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="章节数量" prop="sections">
              <el-input-number v-model="form.sections" :min="0" :max="50" style="width: 200px" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="备注说明" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="4"
            placeholder="其他需要说明的内容"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" size="large" :loading="saving" @click="handleSubmit">
            立即创建
          </el-button>
          <el-button size="large" @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { createBidProject } from '@/api/bidProject.js'
import { useWorkspaceStore } from '@/stores/workspace.js'
import WorkspaceSelector from '@/components/WorkspaceSelector.vue'

const router = useRouter()
const workspaceStore = useWorkspaceStore()
const formRef = ref()
const saving = ref(false)

const form = ref({
  name: '',
  code: '',
  client: '',
  deadline: '',
  type: '',
  budget: 0,
  status: '进行中',
  progress: 0,
  manager: '',
  sections: 0,
  remark: ''
})

const rules = {
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  client: [{ required: true, message: '请输入招标单位', trigger: 'blur' }],
  deadline: [{ required: true, message: '请选择截止日期', trigger: 'change' }],
  type: [{ required: true, message: '请选择项目类型', trigger: 'change' }]
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  if (!workspaceStore.hasWorkspace) {
    ElMessage.warning('请先选择工作区')
    return
  }

  saving.value = true
  try {
    const submitData = {
      name: form.value.name,
      code: form.value.code || '',
      type: form.value.type || '',
      client: form.value.client || '',
      deadline: form.value.deadline || '',
      sections: form.value.sections || 0,
      budget: form.value.budget || 0,
      manager: form.value.manager || '',
      remark: form.value.remark || '',
      status: 'draft',
      progress: 0,
      workspaceId: workspaceStore.currentWorkspaceId,
      templateId: 1
    }

    await createBidProject(submitData)
    ElMessage.success('标书创建成功！')
    router.push('/dashboard')
  } catch (error) {
    console.error('创建标书失败:', error)
    ElMessage.error('创建标书失败：' + (error.message || '请稍后重试'))
  } finally {
    saving.value = false
  }
}

const handleCancel = () => {
  router.back()
}
</script>

<style scoped>
.bid-create-page {
  width: 100%;
}

.page-header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-left h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1d2129;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.form-card {
  border-radius: 12px;
}

.bid-form {
  padding: 20px 0;
}

.bid-form :deep(.el-input__inner),
.bid-form :deep(.el-textarea__inner) {
  border-radius: 8px;
}
</style>