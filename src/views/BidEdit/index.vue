<template>
  <div class="bid-edit">
    <!-- 顶部操作栏 -->
    <div class="page-header">
      <el-button :icon="ArrowLeft" @click="router.back()">返回</el-button>
      <span class="title">编辑标书</span>
      <div class="actions">
        <!-- 状态标签 -->
        <el-tag :type="statusTagType(form.status)" size="small" style="margin-right: 8px">
          {{ statusLabel(form.status) }}
        </el-tag>

        <!-- 提交审批按钮（草稿/进行中状态显示） -->
        <el-button 
          v-if="canSubmit" 
          type="success" 
          :icon="Promotion" 
          :loading="submitting"
          @click="handleSubmit"
        >
          提交审批
        </el-button>

        <el-button type="success" :icon="Check" @click="handleSaveBid">保存标书</el-button>
        <el-button type="primary" :icon="Link" @click="showAssetSelector = true">
          关联资产
        </el-button>
        <el-button type="warning" :icon="EditPen" @click="goToEditor">
          编辑正文
        </el-button>
        <el-button type="primary" :icon="Document" @click="goToTenderAnalysis">
        招标解析
        </el-button>
      </div>
    </div>

    <!-- 标书表单 -->
    <el-card class="form-card" v-loading="loading">
      <el-form :model="form" label-width="120px" :rules="rules" ref="formRef">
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
            <el-form-item label="项目类型" prop="type">
              <el-input v-model="form.type" placeholder="请输入项目类型" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="招标单位" prop="client">
              <el-input v-model="form.client" placeholder="请输入招标单位" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="截止日期" prop="deadline">
              <el-date-picker 
                v-model="form.deadline" 
                type="date" 
                placeholder="选择日期" 
                style="width: 100%" 
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" prop="manager">
              <el-input v-model="form.manager" placeholder="请输入负责人" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="章节数量" prop="sections">
              <el-input-number v-model="form.sections" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预算金额(万)" prop="budget">
              <el-input-number v-model="form.budget" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="当前进度">
          <el-slider v-model="form.progress" :max="100" show-stops />
        </el-form-item>

        <el-form-item label="标书状态">
          <el-tag :type="statusTagType(form.status)" size="large">
            {{ statusLabel(form.status) }}
          </el-tag>
          <span class="status-tip">（状态通过审批流程变更）</span>
        </el-form-item>

        <el-form-item label="备注说明" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注说明"
          />
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 项目统计卡片 -->
    <el-card class="stats-card" v-loading="statsLoading">
      <template #header>
        <div class="card-header">
          <span>项目统计</span>
          <el-tag :type="statusTagType(form.status)" size="small">
            {{ statusLabel(form.status) }}
          </el-tag>
        </div>
      </template>

      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value" style="color: #165dff;">{{ projectStats.totalChapters }}</div>
            <div class="stat-label">总章节</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value" style="color: #00b42a;">{{ projectStats.completedChapters }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value" style="color: #ff7d00;">{{ projectStats.totalWords }}</div>
            <div class="stat-label">总字数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value" style="color: #f53f3f;">{{ projectStats.completionRate }}%</div>
            <div class="stat-label">完成率</div>
          </div>
        </el-col>
      </el-row>

      <!-- AI 统计 -->
      <el-divider v-if="projectStats.aiGeneratedChapters > 0" />
      <el-row v-if="projectStats.aiGeneratedChapters > 0" :gutter="20">
        <el-col :span="8">
          <div class="ai-stat">
            <el-icon><MagicStick /></el-icon>
            <span>AI生成章节: {{ projectStats.aiGeneratedChapters }}</span>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="ai-stat">
            <span>AI生成字数: {{ projectStats.aiGeneratedWords }}</span>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="ai-stat">
            <span>AI使用次数: {{ projectStats.aiUsageCount }}</span>
          </div>
        </el-col>
      </el-row>

      <!-- 时间线 -->
      <el-divider />
      <div class="timeline-info">
        <div class="timeline-item">
          <el-icon><Calendar /></el-icon>
          <span>创建时间: {{ formatDate(projectStats.createdAt) }}</span>
        </div>
        <div class="timeline-item">
          <el-icon><Timer /></el-icon>
          <span>最后修改: {{ formatDate(projectStats.lastModifiedAt) }}</span>
        </div>
        <div class="timeline-item" :class="{ 'urgent': projectStats.daysRemaining <= 3 }">
          <el-icon><AlarmClock /></el-icon>
          <span>距截止: {{ projectStats.daysRemaining > 0 ? `剩 ${projectStats.daysRemaining} 天` : projectStats.daysRemaining === 0 ? '今天截止' : '已逾期' }}</span>
        </div>
      </div>
    </el-card>

    <!-- 章节内容区域 —— 改为纯管理视图 -->
    <el-card class="contents-card" v-loading="contentsLoading">
      <template #header>
        <div class="card-header">
          <span>章节内容 ({{ contentsList.length }})</span>
          <el-button type="primary" size="small" :icon="Plus" @click="handleAddChapter">
            添加章节
          </el-button>
        </div>
      </template>

      <el-empty v-if="contentsList.length === 0" description="暂无章节内容，请点击上方按钮添加" />

      <div v-else class="chapter-list">
        <div
          v-for="(chapter, index) in contentsList"
          :key="chapter.id"
          class="chapter-item"
        >
          <div class="chapter-header">
            <div class="chapter-info">
              <span class="chapter-order">{{ chapter.chapterOrder || index + 1 }}</span>
              <span class="chapter-name">{{ chapter.chapterName || '未命名章节' }}</span>
              <el-tag :type="contentStatusType(chapter.status)" size="small">
                {{ contentStatusLabel(chapter.status) }}
              </el-tag>
            </div>
            <div class="chapter-actions">
              <!-- 去编辑正文 —— 跳转到 Editor 页面 -->
              <el-button
                type="primary"
                link
                size="small"
                :icon="EditPen"
                @click="goToEditorChapter(chapter)"
              >
                去编辑
              </el-button>
              <!-- 删除章节 -->
              <el-button
                type="danger"
                link
                size="small"
                :icon="Delete"
                @click="handleDeleteChapter(chapter)"
              >
                删除
              </el-button>
            </div>
          </div>

          <!-- 简化的内容预览（只显示前100字） -->
          <div class="chapter-preview" v-if="chapter.content">
            <div v-html="chapter.content.slice(0, 200) + (chapter.content.length > 200 ? '...' : '')"></div>
          </div>
          <div class="chapter-preview empty" v-else>
            <el-empty description="暂无内容" :image-size="40" />
          </div>

          <div class="chapter-meta">
            <span class="meta-item">
              <el-icon><Document /></el-icon>
              {{ chapter.wordCount || 0 }} 字
            </span>
            <span class="meta-item">
              <el-icon><Clock /></el-icon>
              {{ chapter.updatedAt || chapter.createdAt || '未保存' }}
            </span>
            <span class="meta-item">
              来源: {{ sourceTypeLabel(chapter.sourceType) }}
            </span>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 添加章节弹窗 -->
    <el-dialog
      v-model="addChapterDialogVisible"
      title="添加章节"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="addChapterForm" label-width="100px">
        <el-form-item label="章节名称" required>
          <el-input v-model="addChapterForm.chapterName" placeholder="请输入章节名称" />
        </el-form-item>
        <el-form-item label="章节顺序">
          <el-input-number v-model="addChapterForm.chapterOrder" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="初始内容">
          <el-input
            v-model="addChapterForm.content"
            type="textarea"
            :rows="4"
            placeholder="可选，留空可在后续编辑"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addChapterDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="addChapterLoading" @click="confirmAddChapter">
          创建
        </el-button>
      </template>
    </el-dialog>
    <el-button 
      v-if="canGenerate" 
      type="success" 
      :icon="DocumentChecked"
      @click="handleGenerate"
    >
      生成标书
    </el-button>
    <!-- 提交审批弹窗 -->
    <el-dialog
      v-model="submitDialogVisible"
      title="提交审批"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="submitForm" label-width="100px">
        <el-form-item label="提交备注">
          <el-input
            v-model="submitForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入提交备注（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="submitDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="confirmSubmit">
          确认提交
        </el-button>
      </template>
    </el-dialog>

    <!-- 已关联资产区域 -->
    <el-card class="assets-card" v-if="form.assets?.length">
      <template #header>
        <div class="card-header">
          <span>已关联资产 ({{ form.assets.length }})</span>
          <el-tag :type="form.requirementsMet ? 'success' : 'warning'" size="small">
            {{ form.requirementsMet ? '资质要求已满足' : '资质要求未满足' }}
          </el-tag>
        </div>
      </template>

      <el-table :data="form.assets" style="width: 100%" border>
        <el-table-column prop="name" label="资产名称" min-width="200">
          <template #default="{ row }">
            <el-icon v-if="row.type === 'qualification'" class="type-icon"><OfficeBuilding /></el-icon>
            <el-icon v-else-if="row.type === 'performance'" class="type-icon"><Trophy /></el-icon>
            <el-icon v-else class="type-icon"><Document /></el-icon>
            {{ row.name }}
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="typeTag(row.type)" size="small">{{ typeLabel(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="level" label="等级" width="120" />
        <el-table-column prop="expireDate" label="到期日" width="130">
          <template #default="{ row }">
            <span :class="dateClass(row)">{{ row.expireDate || '永久' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="danger" link size="small" @click="handleRemoveAsset(row.id)">
              移除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="intercept-summary" v-if="form.interceptStats">
        <el-alert
          :title="`本次关联共拦截 ${form.interceptStats.blocked} 项资产（过期 ${form.interceptStats.expired} / 吊销 ${form.interceptStats.revoked} / 等级不匹配 ${form.interceptStats.levelUnmatch}）`"
          type="info"
          :closable="false"
          show-icon
        />
      </div>
    </el-card>

    <el-empty v-else description="暂无关联资产，请点击右上角「关联资产」按钮添加" :image-size="120" />

    <!-- 资产调度器弹窗 -->
    <AssetSelector
      v-model="showAssetSelector"
      :bid-id="route.params.id"
      :bid-name="form.name"
      :requirements="requirements"
      @save="handleAssetSave"
    />
  </div>
</template>

<script setup>
import { saveBidQualifications, listBidQualifications } from '@/api/qualification.js'
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft, Check, Link, OfficeBuilding, Trophy, Document, EditPen, Plus, Delete,
  MagicStick, Calendar, Timer, AlarmClock, Promotion,DocumentChecked
} from '@element-plus/icons-vue'
import AssetSelector from '@/components/AssetSelector/index.vue'
import { 
  getBidProjectById, 
  updateBidProject,
  getProjectContents,
  saveBidProjectContent,
  createProjectContent,
  getBidProjectStatistics,
  submitProject,
  deleteProjectContent,
  markProjectGenerated,

} from '@/api/bidProject.js'


const route = useRoute()
const router = useRouter()
const formRef = ref(null)
const loading = ref(false)


const goToTenderAnalysis = () => {
  router.push(`/rfp?projectId=${route.params.id}`)
}

// 表单验证规则
const rules = {
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入项目编号', trigger: 'blur' }],
  client: [{ required: true, message: '请输入招标单位', trigger: 'blur' }]
}

const handleGenerate = async () => {
  try {
    await ElMessageBox.confirm(
      `确定生成标书「${form.name}」？生成后状态将变为已完成。`,
      '确认生成标书',
      { confirmButtonText: '确认生成', cancelButtonText: '取消', type: 'success' }
    )
    const res = await markProjectGenerated(route.params.id)
    if (res.code === 200) {
      ElMessage.success('标书生成成功')
      form.status = 'generated'
      await loadProjectStats()
    } else {
      ElMessage.error(res.message || '生成失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    console.error('生成标书失败:', error)
    ElMessage.error(error.response?.data?.message || '生成失败')
  }
}

const canGenerate = computed(() => {
  return form.status === 'approved'
})

const form = reactive({
  id: '',
  name: '',
  code: '',
  type: '',
  client: '',
  deadline: '',
  manager: '',
  sections: 0,
  budget: 0,
  progress: 0,
  status: 'draft',
  remark: '',
  workspaceId: null,
  assets: [],
  assetIds: [],
  requirementsMet: false,
  interceptStats: null
})

// 项目统计
const statsLoading = ref(false)
const projectStats = reactive({
  totalChapters: 0,
  completedChapters: 0,
  completionRate: 0,
  totalWords: 0,
  totalImages: 0,
  totalTables: 0,
  aiGeneratedChapters: 0,
  aiGeneratedWords: 0,
  aiUsageCount: 0,
  createdAt: '',
  lastModifiedAt: '',
  deadline: '',
  daysRemaining: 0,
  submitCount: 0,
  rejectCount: 0,
  lastRejectReason: null
})

// 章节内容相关
const contentsList = ref([])
const contentsLoading = ref(false)

// 添加章节弹窗相关
const addChapterDialogVisible = ref(false)
const addChapterLoading = ref(false)
const addChapterForm = reactive({
  chapterName: '',
  chapterOrder: 1,
  content: '',
  contentType: 'html'
})

// 提交审批相关
const submitDialogVisible = ref(false)
const submitting = ref(false)
const submitForm = reactive({
  remark: ''
})

// 是否可以提交审批
const canSubmit = computed(() => {
  return ['draft', 'filling'].includes(form.status)
})

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 加载项目统计
const loadProjectStats = async () => {
  const id = route.params.id
  if (!id) return

  statsLoading.value = true
  try {
    const res = await getBidProjectStatistics(id)
    if (res.code === 200 && res.data) {
      const data = res.data
      
      // 从嵌套结构中提取数据
      const progress = data.progress || {}
      const contentStats = data.contentStats || {}
      const aiStats = data.aiStats || {}
      const timeline = data.timeline || {}
      const approval = data.approval || {}

      Object.assign(projectStats, {
        totalChapters: progress.totalChapters || 0,
        completedChapters: progress.completedChapters || 0,
        completionRate: progress.completionRate || 0,
        totalWords: contentStats.totalWords || 0,
        totalImages: contentStats.totalImages || 0,
        totalTables: contentStats.totalTables || 0,
        aiGeneratedChapters: aiStats.aiGeneratedChapters || 0,
        aiGeneratedWords: aiStats.aiGeneratedWords || 0,
        aiUsageCount: aiStats.aiUsageCount || 0,
        createdAt: timeline.createdAt || '',
        lastModifiedAt: timeline.lastModifiedAt || '',
        deadline: timeline.deadline || '',
        daysRemaining: timeline.daysRemaining || 0,
        submitCount: approval.submitCount || 0,
        rejectCount: approval.rejectCount || 0,
        lastRejectReason: approval.lastRejectReason || null
      })
    }
  } catch (error) {
    console.error('加载项目统计失败:', error)
  } finally {
    statsLoading.value = false
  }
}

// 加载章节内容
const loadContents = async () => {
  const id = route.params.id
  if (!id) return

  contentsLoading.value = true
  try {
    const res = await getProjectContents(id)
    if (res.code === 200) {
      contentsList.value = res.data || []
    }
  } catch (error) {
    console.error('加载章节内容失败:', error)
    ElMessage.error('加载章节内容失败')
  } finally {
    contentsLoading.value = false
  }
}

// 打开添加章节弹窗
const handleAddChapter = () => {
  const maxOrder = contentsList.value.length > 0 
    ? Math.max(...contentsList.value.map(c => c.chapterOrder || 0))
    : 0
  addChapterForm.chapterOrder = maxOrder + 1
  addChapterForm.chapterName = ''
  addChapterForm.content = ''
  addChapterDialogVisible.value = true
}

// 确认添加章节
const confirmAddChapter = async () => {
  if (!addChapterForm.chapterName.trim()) {
    ElMessage.warning('请输入章节名称')
    return
  }

  addChapterLoading.value = true
  try {
    const res = await createProjectContent(route.params.id, {
      chapterName: addChapterForm.chapterName,
      chapterOrder: addChapterForm.chapterOrder,
      content: addChapterForm.content,
      contentType: addChapterForm.contentType
    })

    if (res.code === 200) {
      ElMessage.success('章节创建成功')
      addChapterDialogVisible.value = false
      await loadContents()
    } else {
      ElMessage.error(res.message || '创建失败')
    }
  } catch (error) {
    console.error('创建章节失败:', error)
    ElMessage.error('创建失败：' + (error.response?.data?.message || error.message))
  } finally {
    addChapterLoading.value = false
  }
}

// 删除章节
const handleDeleteChapter = async (chapter) => {
  try {
    await ElMessageBox.confirm(
      `确定删除章节「${chapter.chapterName || '未命名章节'}」吗？此操作不可恢复。`,
      '确认删除',
      { type: 'warning', confirmButtonText: '确认删除' }
    )
    const res = await deleteProjectContent(route.params.id, chapter.id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      await loadContents()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    ElMessage.error('删除失败：' + (error.response?.data?.message || error.message))
  }
}


// 内容状态标签
const contentStatusLabel = (status) => {
  const map = { 0: '空', 1: '草稿', 2: '完成' }
  return map[status] || '未知'
}

const contentStatusType = (status) => {
  const map = { 0: 'info', 1: 'warning', 2: 'success' }
  return map[status] || 'info'
}

const sourceTypeLabel = (type) => {
  const map = { ai: 'AI生成', manual: '手动录入', material: '素材引用' }
  return map[type] || type || '手动录入'
}

// 加载标书详情
const loadBidData = async () => {
  const id = route.params.id
  if (!id) {
    ElMessage.error('标书ID为空')
    router.push('/dashboard')
    return
  }

  loading.value = true
  try {
    const res = await getBidProjectById(id)
    if (res.code !== 200 || !res.data) {
      ElMessage.error('标书不存在')
      router.push('/dashboard')
      return
    }

    const bid = res.data

    Object.assign(form, {
      id: bid.id,
      name: bid.name || bid.projectName || '',
      code: bid.code || bid.projectCode || '',
      type: bid.type || bid.projectType || '',
      client: bid.client || bid.biddingUnit || '',
      deadline: bid.deadline || bid.bidDeadline || '',
      manager: bid.manager || '',
      sections: bid.sections || bid.chapterCount || 0,
      budget: bid.budget || bid.budgetAmount || 0,
      progress: bid.progress || 0,
      status: bid.status || 'draft',
      remark: bid.remark || '',
      workspaceId: bid.workspaceId,
      assets: bid.assets || [],
      assetIds: bid.assetIds || [],
      requirementsMet: bid.requirementsMet ?? false,
      interceptStats: bid.interceptStats || null
    })

    // 加载章节内容和统计
    await loadContents()
    await loadProjectStats()
  } catch (error) {
    console.error('加载标书失败:', error)
    ElMessage.error('加载标书失败')
    router.push('/dashboard')
  } finally {
    loading.value = false
  }
}

// 保存标书
const handleSaveBid = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  try {
    const updateData = {
      name: form.name,
      code: form.code,
      type: form.type,
      client: form.client,
      deadline: form.deadline,
      manager: form.manager,
      sections: form.sections,
      budget: form.budget,
      progress: form.progress,
      remark: form.remark,
      workspaceId: form.workspaceId
    }

    const res = await updateBidProject(route.params.id, updateData)
    if (res.code === 200) {
      ElMessage.success('标书保存成功')
    } else {
      ElMessage.error(res.message || '保存失败')
    }
  } catch (error) {
    console.error('保存标书失败:', error)
    ElMessage.error('保存失败：' + (error.response?.data?.message || error.message || '请稍后重试'))
  }
}

// 提交审批
const handleSubmit = () => {
  submitForm.remark = ''
  submitDialogVisible.value = true
}

const confirmSubmit = async () => {
  submitting.value = true
  try {
    const res = await submitProject(route.params.id, submitForm.remark)
    if (res.code === 200) {
      ElMessage.success('提交审批成功')
      submitDialogVisible.value = false
      // 更新本地状态
      form.status = 'SUBMITTED'
      await loadProjectStats()
    } else {
      ElMessage.error(res.message || '提交失败')
    }
  } catch (error) {
    console.error('提交审批失败:', error)
    ElMessage.error(error.response?.data?.message || '提交失败，请重试')
  } finally {
    submitting.value = false
  }
}

// 状态标签
const statusLabel = (status) => {
  const map = {
    'draft': '草稿',
    'filling': '填写中',
    'review': '审批中',
    'approved': '已通过',
    'rejected': '已驳回',
    'generated': '已生成',
    'DRAFT': '草稿',
    'IN_PROGRESS': '进行中',
    'SUBMITTED': '待审核',
    'APPROVED': '已通过',
    'REJECTED': '已驳回',
    'GENERATED': '已生成'
  }
  return map[status] || status
}

const statusTagType = (status) => {
  const map = {
    'draft': 'info',
    'filling': 'info',
    'review': 'warning',
    'approved': 'success',
    'rejected': 'danger',
    'generated': 'success',
    'DRAFT': 'info',
    'IN_PROGRESS': 'warning',
    'SUBMITTED': 'primary',
    'APPROVED': 'success',
    'REJECTED': 'danger',
    'GENERATED': 'success'
  }
  return map[status] || 'info'
}

// 资产相关
const requirements = ref([
  { type: 'qualification', name: '建筑工程施工总承包', requiredLevel: '一级', minLevel: 4 }
])

const showAssetSelector = ref(false)

const handleAssetSave = (data) => {
  // 后端已经保存成功了，直接更新前端显示
  form.assets = data.assets || []
  form.assetIds = data.assetIds || []
  form.requirementsMet = data.requirementsMet
  form.interceptStats = data.interceptStats
  ElMessage.success(`成功关联 ${data.assets?.length || 0} 项资产`)
}

const handleRemoveAsset = async (assetId) => {
  try {
    await ElMessageBox.confirm('确认移除该资产关联？', '提示', { type: 'warning' })
    
    // 计算剩余资产
    const remainingAssets = form.assets.filter(a => String(a.id) !== String(assetId))
    
    // 构建后端需要的 payload
    const payload = remainingAssets.map(a => ({
      id: a.id,
      name: a.name,
      type: a.type,
      level: a.level,
      levelValue: a.levelValue,
      expireDate: a.expireDate,
      status: a.status,
      sourceType: a.sourceType
    }))
    
    // 同步到后端
    const res = await saveBidQualifications(route.params.id, payload)
    if (res.code === 200) {
      form.assets = remainingAssets
      form.assetIds = remainingAssets.map(a => String(a.id))
      ElMessage.success('已移除关联')
    } else {
      ElMessage.error(res.message || '移除失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    console.error('移除资产失败:', error)
    ElMessage.error('移除失败：' + (error.response?.data?.message || error.message))
  }
}

// 跳转到编辑正文页面
const goToEditor = () => {
  const id = route.params.id
  if (!id) {
    ElMessage.error('标书ID为空，无法跳转')
    return
  }
  router.push(`/editor/${id}?from=bid`)
}

// 跳转到编辑正文页面并定位到指定章节
const goToEditorChapter = (chapter) => {
  const id = route.params.id
  if (!id) {
    ElMessage.error('标书ID为空，无法跳转')
    return
  }
  router.push(`/editor/${id}?sectionId=${chapter.id}&from=bid`)
}

const typeLabel = (type) => ({ qualification: '资质', performance: '业绩', certificate: '证书' }[type] || type)
const typeTag = (type) => ({ qualification: 'primary', performance: 'success', certificate: 'warning' }[type] || 'info')

const dateClass = (row) => {
  if (!row.expireDate) return ''
  const days = Math.ceil((new Date(row.expireDate) - Date.now()) / 86400000)
  if (days <= 0) return 'text-expired'
  if (days <= 30) return 'text-expiring'
  return ''
}

onMounted(() => {
  loadBidData()
})
</script>

<style scoped lang="scss">
.bid-edit {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;

  .page-header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;

    .title {
      font-size: 20px;
      font-weight: 600;
      flex: 1;
    }

    .actions {
      display: flex;
      gap: 12px;
    }
  }

  .form-card {
    margin-bottom: 24px;
  }

  .status-tip {
    margin-left: 12px;
    color: #909399;
    font-size: 13px;
  }

  // 统计卡片样式
  .stats-card {
    margin-bottom: 24px;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 500;
    }

    .stat-item {
      text-align: center;
      padding: 16px 0;

      .stat-value {
        font-size: 28px;
        font-weight: 700;
        line-height: 1.2;
        margin-bottom: 8px;
      }

      .stat-label {
        font-size: 13px;
        color: #86909c;
      }
    }

    .ai-stat {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 8px;
      color: #722ed1;
      font-size: 13px;

      .el-icon {
        font-size: 16px;
      }
    }

    .timeline-info {
      display: flex;
      gap: 24px;
      flex-wrap: wrap;

      .timeline-item {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        color: #606266;

        .el-icon {
          color: #909399;
        }

        &.urgent {
          color: #f56c6c;
          font-weight: 500;

          .el-icon {
            color: #f56c6c;
          }
        }
      }
    }
  }

  // 章节内容样式 —— 改为纯管理视图
  .contents-card {
    margin-bottom: 24px;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 500;
    }

    .chapter-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .chapter-item {
      border: 1px solid #e4e7ed;
      border-radius: 8px;
      padding: 16px;
      transition: all 0.3s;

      &:hover {
        border-color: #c0c4cc;
        box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
      }
    }

    .chapter-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .chapter-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .chapter-order {
      width: 28px;
      height: 28px;
      background: #f0f2f5;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 600;
      color: #606266;
    }

    .chapter-name {
      font-weight: 500;
      color: #303133;
    }

    .chapter-actions {
      display: flex;
      gap: 8px;
    }

    .chapter-preview {
      min-height: 40px;
      padding: 12px;
      background: #f5f7fa;
      border-radius: 4px;
      font-size: 13px;
      line-height: 1.6;
      color: #606266;
      margin-bottom: 12px;

      &.empty {
        padding: 8px;
      }

      :deep(p) {
        margin: 0 0 4px;
      }
    }

    .chapter-meta {
      display: flex;
      gap: 16px;
      font-size: 12px;
      color: #909399;

      .meta-item {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }
  }

  .assets-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 500;
    }

    .type-icon {
      margin-right: 6px;
      vertical-align: middle;
      color: #409eff;
    }

    .text-expired {
      color: #f56c6c;
      font-weight: bold;
    }

    .text-expiring {
      color: #e6a23c;
      font-weight: bold;
    }

    .intercept-summary {
      margin-top: 16px;
    }
  }
}
</style>