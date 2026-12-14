<template>
  <div class="performance-page">
    <div class="page-header">
      <h2>业绩管理</h2>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增业绩</el-button>
    </div>

    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-input
        v-model="searchKey"
        placeholder="搜索业绩名称、客户名称..."
        clearable
        style="width: 300px"
        :prefix-icon="Search"
      />
      <el-select v-model="typeFilter" placeholder="项目类型" clearable style="width: 140px">
        <el-option label="全部类型" value="" />
        <el-option label="特大型" value="特大型" />
        <el-option label="大型" value="大型" />
        <el-option label="中型" value="中型" />
      </el-select>
    </div>

    <!-- 业绩列表 -->
    <el-table :data="filteredList" style="width: 100%" v-loading="loading">
      <el-table-column type="index" width="50" />
      <el-table-column prop="projectName" label="业绩名称" min-width="200">
        <template #default="{ row }">
          <el-icon><Trophy /></el-icon>
          {{ row.projectName }}
        </template>
      </el-table-column>
      <el-table-column prop="projectType" label="项目类型" width="120" />
      <el-table-column prop="clientName" label="客户名称" width="150" />
      <el-table-column prop="contractAmount" label="合同金额" width="140">
        <template #default="{ row }">
          ¥{{ row.contractAmount }}万
        </template>
      </el-table-column>
      <el-table-column prop="projectStartDate" label="开始日期" width="120" />
      <el-table-column prop="projectEndDate" label="结束日期" width="120" />
      <el-table-column label="证明材料" width="100">
        <template #default="{ row }">
          <el-button v-if="row.materialUrl" type="primary" link size="small" @click="previewMaterial(row.materialUrl)">
            查看
          </el-button>
          <span v-else>无</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" v-auth-disabled="'performance:update'" @click="handleEdit(row)">编辑</el-button>
          <el-button type="primary" link size="small" @click="handleUpload(row)">上传</el-button>
          <el-button type="danger" size="small" v-auth="'performance:delete'" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="filteredList.length === 0" description="暂无业绩记录" />

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="form" label-width="100px" :rules="rules" ref="formRef">
        <el-form-item label="业绩名称" prop="projectName">
          <el-input v-model="form.projectName" placeholder="请输入项目名称" />
        </el-form-item>
        <el-form-item label="客户名称">
          <el-input v-model="form.clientName" placeholder="请输入客户名称" />
        </el-form-item>
        <el-form-item label="项目类型">
          <el-select v-model="form.projectType" placeholder="请选择" style="width: 100%">
            <el-option label="特大型" value="特大型" />
            <el-option label="大型" value="大型" />
            <el-option label="中型" value="中型" />
          </el-select>
        </el-form-item>
        <el-form-item label="合同金额(万)">
          <el-input-number v-model="form.contractAmount" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker v-model="form.projectStartDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker v-model="form.projectEndDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="项目内容">
          <el-input v-model="form.projectContent" type="textarea" :rows="3" placeholder="项目内容描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>

    <!-- 上传证明材料弹窗 -->
    <el-dialog title="上传证明材料" v-model="uploadDialogVisible" width="400px">
      <el-upload
        ref="uploadRef"
        :auto-upload="false"
        :limit="1"
        :on-change="handleFileChange"
        accept=".pdf,.jpg,.png"
      >
        <el-button type="primary">选择文件</el-button>
        <template #tip>
          <div class="el-upload__tip">支持 PDF、JPG、PNG 格式</div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="uploadLoading" @click="confirmUpload">上传</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Trophy } from '@element-plus/icons-vue'
import {
  getPerformanceList,
  createPerformance,
  updatePerformance,
  deletePerformance,
  uploadPerformanceMaterial
} from '@/api/performance.js'

const loading = ref(false)
const searchKey = ref('')
const typeFilter = ref('')
const list = ref([])

const dialogVisible = ref(false)
const dialogTitle = ref('新增业绩')
const submitLoading = ref(false)
const formRef = ref(null)
const form = ref({
  id: null,
  projectName: '',
  clientName: '',
  projectType: '',
  contractAmount: 0,
  projectStartDate: '',
  projectEndDate: '',
  projectContent: ''
})

const rules = {
  projectName: [{ required: true, message: '请输入业绩名称', trigger: 'blur' }]
}

const uploadDialogVisible = ref(false)
const uploadLoading = ref(false)
const uploadRef = ref(null)
const currentRow = ref(null)
const selectedFile = ref(null)

onMounted(() => {
  loadData()
})

const loadData = async () => {
  loading.value = true
  try {
    const res = await getPerformanceList()
    if (res.code === 200) {
      list.value = res.data || []
    }
  } catch (error) {
    ElMessage.error('加载失败：' + error.message)
  } finally {
    loading.value = false
  }
}

const filteredList = computed(() => {
  let result = [...list.value]
  if (searchKey.value) {
    const kw = searchKey.value.toLowerCase()
    result = result.filter(i => 
      (i.projectName && i.projectName.toLowerCase().includes(kw)) ||
      (i.clientName && i.clientName.toLowerCase().includes(kw))
    )
  }
  if (typeFilter.value) {
    result = result.filter(i => i.projectType === typeFilter.value)
  }
  return result
})

const handleAdd = () => {
  dialogTitle.value = '新增业绩'
  form.value = {
    id: null,
    projectName: '',
    clientName: '',
    projectType: '',
    contractAmount: 0,
    projectStartDate: '',
    projectEndDate: '',
    projectContent: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑业绩'
  form.value = { ...row }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (form.value.id) {
      await updatePerformance(form.value.id, form.value)
      ElMessage.success('更新成功')
    } else {
      await createPerformance(form.value)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    await loadData()
  } catch (error) {
    ElMessage.error('保存失败：' + error.message)
  } finally {
    submitLoading.value = false
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除业绩「${row.projectName}」？`, '警告', {
    type: 'warning',
    confirmButtonText: '删除',
    cancelButtonText: '取消'
  }).then(async () => {
    try {
      await deletePerformance(row.id)
      ElMessage.success('删除成功')
      await loadData()
    } catch (error) {
      ElMessage.error('删除失败：' + error.message)
    }
  })
}

const handleUpload = (row) => {
  currentRow.value = row
  selectedFile.value = null
  uploadDialogVisible.value = true
}

const handleFileChange = (file) => {
  selectedFile.value = file.raw
}

const confirmUpload = async () => {
  if (!selectedFile.value) {
    ElMessage.warning('请选择文件')
    return
  }
  uploadLoading.value = true
  try {
    await uploadPerformanceMaterial(currentRow.value.id, selectedFile.value)
    ElMessage.success('上传成功')
    uploadDialogVisible.value = false
    await loadData()
  } catch (error) {
    ElMessage.error('上传失败：' + error.message)
  } finally {
    uploadLoading.value = false
  }
}

const previewMaterial = (url) => {
  window.open(url, '_blank')
}
</script>

<style scoped lang="scss">
.performance-page {
  padding: 20px;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
    }
  }

  .search-bar {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;
    flex-wrap: wrap;
  }
}
</style>