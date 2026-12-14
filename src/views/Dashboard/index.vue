<template>
  <div class="dashboard-page">
    <!-- 无工作区提示 — system_admin 可创建，其他角色提示联系管理员 -->
    <el-alert
      v-if="!workspaceStore.hasWorkspace && !workspaceStore.loading"
      title="您还没有工作区"
      description="创建工作区后，即可开始管理标书项目"
      type="warning"
      :closable="false"
      show-icon
      class="no-workspace-alert"
    >
      <template #default>
        <el-button 
          v-auth="['system_admin']"
          type="primary" 
          size="small" 
          @click="createWorkspaceDialogRef?.open()"
        >
          立即创建工作区
        </el-button>
        <span v-auth-disabled="['system_admin']" class="no-permission-text">
          请联系系统管理员创建工作区
        </span>
      </template>
    </el-alert>

    <!-- 顶部统计栏 -->
    <div class="stats-bar">
      <div
        v-for="stat in statsList"
        :key="stat.label"
        class="stat-item"
        :class="{ active: activeFilter === stat.filterValue }"
        @click="toggleFilter(stat.filterValue)"
      >
        <div class="stat-value" :style="{ color: stat.color }">{{ stat.value }}</div>
        <div class="stat-label">{{ stat.label }}</div>
      </div>
    </div>

    <!-- 筛选工具栏 -->
    <div class="filter-bar">
      <div class="filter-left">
        <el-input
          v-model="searchKey"
          placeholder="搜索标书名称、项目编号..."
          class="search-input"
          clearable
          :prefix-icon="Search"
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button :icon="Search" @click="handleSearch" />
          </template>
        </el-input>
        <el-select
          v-model="statusFilter"
          placeholder="全部状态"
          clearable
          class="status-select"
          @change="onStatusChange"
        >
          <el-option label="全部状态" value="" />
          <el-option label="进行中" value="进行中" />
          <el-option label="待审核" value="待审核" />
          <el-option label="待完善" value="待完善" />
          <el-option label="已完成" value="已完成" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="截止日期"
          class="date-picker"
          value-format="YYYY-MM-DD"
        />
      </div>
      <div class="filter-right">
        <WorkspaceMemberList :workspace-id="workspaceStore.currentWorkspaceId" />
        <WorkspaceSelector />
        <!-- 仅 bid_specialist 可见"新建标书" -->
        <el-button 
          v-auth="['bid_specialist']"
          type="primary" 
          :icon="Plus" 
          @click="goCreate"
        >
          新建标书
        </el-button>
      </div>
    </div>

    <!-- 加载中 -->
    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="3" animated />
    </div>

    <!-- 卡片列表 -->
    <div v-else-if="paginatedList.length > 0" class="card-list">
      <div
        v-for="item in paginatedList"
        :key="item.id"
        class="bid-card"
        @click="goEdit(item)"
      >
        <div class="card-top-bar" :class="`status-${statusClass(item.status)}`" />
        <div class="card-header">
          <div class="card-title">{{ item.name }}</div>
          <el-dropdown @command="handleCardCommand($event, item)" @click.stop>
            <el-icon class="card-more"><MoreFilled /></el-icon>
            <template #dropdown>
                <el-dropdown-menu>
    <el-dropdown-item command="edit">
      <el-icon><Edit /></el-icon>编辑
    </el-dropdown-item>
    <!-- 修复：改用 v-if + computed 判断权限，避免 v-auth 指令在 dropdown 中失效 -->
    <el-dropdown-item 
      v-if="canApprove(item) && isWorkspaceAdmin" 
      command="approve"
    >
      <el-icon><CircleCheck /></el-icon>审核通过
    </el-dropdown-item>
    <el-dropdown-item 
      v-if="canApprove(item) && isWorkspaceAdmin" 
      command="reject"
    >
      <el-icon><CircleClose /></el-icon>驳回
    </el-dropdown-item>
    <el-dropdown-item command="copy">
      <el-icon><CopyDocument /></el-icon>复制
    </el-dropdown-item>
    <!-- 修复：改用 v-if + computed 判断权限 -->
    <el-dropdown-item 
      v-if="isBidSpecialist" 
      command="delete" 
      divided
    >
      <el-icon><Delete /></el-icon>删除
    </el-dropdown-item>
  </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <div class="card-body">
          <div class="card-meta-row">
            <el-tag :type="statusType(item.status)" effect="light" round size="small">
              {{ item.status }}
            </el-tag>
            <span class="deadline" :class="{ 'deadline-urgent': isUrgent(item.deadline) }">
              <el-icon><Clock /></el-icon>
              {{ formatDeadline(item.deadline) }}
            </span>
          </div>
          <div class="card-progress" v-if="item.status !== '已完成'">
            <div class="progress-header">
              <span>完成进度</span>
              <span class="progress-text">{{ item.progress }}%</span>
            </div>
            <el-progress
              :percentage="item.progress"
              :status="item.progress === 100 ? 'success' : ''"
              :stroke-width="6"
              :show-text="false"
            />
          </div>
          <div class="card-info">
            <div class="info-item">
              <el-icon><User /></el-icon>
              <span>{{ item.manager || '未分配' }}</span>
            </div>
            <div class="info-item">
              <el-icon><Document /></el-icon>
              <span>{{ item.sections || 0 }} 个章节</span>
            </div>
            <div class="info-item">
              <el-icon><Money /></el-icon>
              <span>¥{{ item.budget || 0 }}万</span>
            </div>
          </div>
        </div>
        <div class="card-footer">
          <el-button size="small" plain @click.stop="goEdit(item)">
            <el-icon><Edit /></el-icon>编辑
          </el-button>
          <el-button type="primary" size="small" @click.stop="openExport(item)">
            <el-icon><Download /></el-icon>导出
          </el-button>
        </div>
      </div>
    </div>

    <!-- 空状态 — 仅 bid_specialist 可见"立即创建" -->
    <div v-else class="empty-state">
      <el-empty description="暂无标书任务">
        <el-button 
          v-auth="['bid_specialist']"
          type="primary" 
          :icon="Plus" 
          @click="goCreate"
        >
          立即创建
        </el-button>
      </el-empty>
    </div>

    <!-- 分页 -->
    <div v-if="total > 0" class="pagination-bar">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[12, 24, 48]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>

    <!-- 创建工作区弹窗 — 仅 system_admin 可触发 -->
    <CreateWorkspaceDialog 
      v-auth="['system_admin']"
      ref="createWorkspaceDialogRef" 
    />
    <BidExportDialog
      v-if="currentBid.id"
      v-model="exportDialogVisible"
      :bid-id="currentBid.id"
      :bid-name="currentBid.name"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search, Plus, MoreFilled, Clock, User, Document,
  Edit, Download, CopyDocument, Delete, Money,
  CircleCheck, CircleClose
} from '@element-plus/icons-vue'
import { useWorkspaceStore } from '@/stores/workspace.js'
import { useUserStore } from '@/stores/user.js'
import WorkspaceSelector from '@/components/WorkspaceSelector.vue'
import CreateWorkspaceDialog from '@/components/CreateWorkspaceDialog.vue'
import { 
  getBidProjectList, 
  deleteBidProject, 
  createBidProject, 
  getWorkspaceSummary,
  approveProject,
  rejectProject
} from '@/api/bidProject.js'
import BidExportDialog from '@/components/BidExportDialog.vue'
import WorkspaceMemberList from '@/components/WorkspaceMemberList.vue'

const userStore = useUserStore()


const router = useRouter()
const workspaceStore = useWorkspaceStore()
const exportDialogVisible = ref(false)
const currentBid = ref({})

// ==================== 响应式数据 ====================
const searchKey = ref('')
const statusFilter = ref('')
const dateRange = ref([])
const currentPage = ref(1)
const pageSize = ref(12)
const activeFilter = ref('all')
const loading = ref(false)
const list = ref([])
const total = ref(0)
const createWorkspaceDialogRef = ref()

// 统计相关
const summaryData = ref({
  totalProjects: 0,
  activeProjects: 0,
  completedProjects: 0,
  overdueProjects: 0,
  statusDistribution: [],
  deadlineAlert: { urgent: [], upcoming: [] }
})
const openExport = (bid) => {
  currentBid.value = { ...bid }
  exportDialogVisible.value = true
}

// ==================== 状态映射 ====================
const statusMapDisplay = {
  'draft': '待完善',
  'filling': '进行中',
  'in_progress': '进行中',
  'progress': '进行中',
  'ongoing': '进行中',
  'review': '待审核',
  'approved': '已通过',
  'rejected': '已驳回',
  'completed': '已完成',
  'done': '已完成',
  'finished': '已完成',
  'generated': '已完成',
  'archived': '已归档'
}

const statusMapBackend = {
  '进行中': 'filling,in_progress',
  '待完善': 'draft',
  '待审核': 'review',
  '已完成': 'generated,approved'
}

const mapStatusToDisplay = (backendStatus) => {
  return statusMapDisplay[backendStatus] || backendStatus || '待完善'
}

const mapStatusToBackend = (displayStatus) => {
  return statusMapBackend[displayStatus] || displayStatus
}

// ==================== 加载工作区汇总统计 ====================
const loadSummary = async () => {
  if (!workspaceStore.currentWorkspaceId) return

  try {
    const res = await getWorkspaceSummary(workspaceStore.currentWorkspaceId)
    if (res.code === 200 && res.data) {
      const data = res.data
      
      const overview = data.overview || {
        totalProjects: data.totalTasks || 0,
        activeProjects: (data.inProgress || 0) + (data.pending || 0) + (data.reviewing || 0),
        completedProjects: data.completed || 0,
        overdueProjects: 0
      }
      
      summaryData.value = {
        totalProjects: overview.totalProjects || 0,
        activeProjects: overview.activeProjects || 0,
        completedProjects: overview.completedProjects || 0,
        overdueProjects: overview.overdueProjects || 0,
        statusDistribution: data.statusDistribution || [],
        deadlineAlert: data.deadlineAlert || { urgent: [], upcoming: [] }
      }
    }
  } catch (error) {
    console.error('加载汇总统计失败:', error)
  }
}

// ==================== 加载标书列表数据 ====================
const loadData = async () => {
  if (!workspaceStore.currentWorkspaceId) return

  loading.value = true
  try {
    const params = {
      page: currentPage.value - 1,
      size: pageSize.value,
      workspaceId: workspaceStore.currentWorkspaceId,
      status: statusFilter.value ? mapStatusToBackend(statusFilter.value) : undefined,
      keyword: searchKey.value || undefined
    }

    const res = await getBidProjectList(params)
    const rawList = res.data?.content || res.data?.list || res.data || []

    list.value = rawList.map(item => ({
      id: item.id,
      name: item.projectName || item.name || '未命名',
      code: item.code || '',
      client: item.client || item.biddingUnit || '',
      status: mapStatusToDisplay(item.status),
      deadline: item.deadline || item.bidDeadline || '',
      progress: item.progress || 0,
      manager: item.manager || '',
      sections: item.sections || item.chapterCount || 0,
      budget: item.budget || item.budgetAmount || 0,
      type: item.type || item.projectType || 'other',
      remark: item.remark || '',
      updateTime: item.updateTime || item.updatedAt || item.createdAt || '',
      _raw: item
    }))

    total.value = res.data?.totalElements || res.data?.total || list.value.length
  } catch (error) {
    console.error('加载标书列表失败:', error)
    ElMessage.error('加载标书列表失败')
  } finally {
    loading.value = false
  }
}

// ==================== 筛选逻辑 ====================
const toggleFilter = (filterValue) => {
  if (activeFilter.value === filterValue) {
    activeFilter.value = 'all'
    statusFilter.value = ''
  } else {
    activeFilter.value = filterValue
    statusFilter.value = filterValue === 'all' ? '' : filterValue
  }
  currentPage.value = 1
  loadData()
}

const onStatusChange = (val) => {
  activeFilter.value = val || 'all'
  currentPage.value = 1
  loadData()
}

const handleSearch = () => {
  currentPage.value = 1
  loadData()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
  loadData()
}

const handlePageChange = (val) => {
  currentPage.value = val
  loadData()
}

// ==================== 计算属性 ====================
const filteredList = computed(() => {
  let result = [...list.value]
  if (dateRange.value && dateRange.value.length === 2) {
    const [start, end] = dateRange.value
    result = result.filter(i => {
      if (!i.deadline) return true
      const d = new Date(i.deadline)
      return d >= new Date(start) && d <= new Date(end)
    })
  }
  return result
})

const paginatedList = computed(() => filteredList.value)

// ==================== 统计卡片计算属性 ====================
const statsList = computed(() => {
  const distribution = summaryData.value.statusDistribution || []
  
  const getCount = (status) => {
    const item = distribution.find(d => d.status === status)
    return item?.count || 0
  }

  return [
    {
      label: '总任务',
      value: summaryData.value.totalProjects || total.value,
      color: '#165dff',
      filterValue: 'all'
    },
    {
      label: '待完善',
      value: getCount('DRAFT'),
      color: '#f53f3f',
      filterValue: '待完善'
    },
    {
      label: '待审核',
      value: getCount('SUBMITTED'),
      color: '#722ed1',
      filterValue: '待审核'
    },
    {
      label: '已完成',
      value: getCount('APPROVED') + getCount('GENERATED'),
      color: '#00b42a',
      filterValue: '已完成'
    }
  ]
})

// ==================== 辅助方法 ====================
const statusType = (s) => {
  const map = { 
    '已完成': 'success', 
    '进行中': 'warning', 
    '待完善': 'danger',
    '待审核': 'primary',
    '已通过': 'success',
    '已驳回': 'danger'
  }
  return map[s] || 'info'
}

const statusClass = (s) => {
  const map = { 
    '已完成': 'success', 
    '进行中': 'warning', 
    '待完善': 'danger',
    '待审核': 'primary',
    '已通过': 'success',
    '已驳回': 'danger'
  }
  return map[s] || 'default'
}

const isUrgent = (deadline) => {
  if (!deadline) return false
  const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24))
  return days <= 3 && days >= 0
}
const isWorkspaceAdmin = computed(() => userStore.role === 'workspace_admin')
const isBidSpecialist = computed(() => userStore.role === 'bid_specialist')
const isSystemAdmin = computed(() => userStore.role === 'system_admin')

const formatDeadline = (deadline) => {
  if (!deadline) return '无截止日期'
  const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24))
  if (days < 0) return `已逾期 ${Math.abs(days)} 天`
  if (days === 0) return '今天截止'
  if (days <= 3) return `剩 ${days} 天`
  return deadline
}

// ==================== 卡片操作 ====================
const handleCardCommand = (command, item) => {
  switch (command) {
    case 'edit':
      goEdit(item)
      break
    case 'approve':
      handleApprove(item)
      break
    case 'reject':
      handleReject(item)
      break
    case 'copy':
      copyItem(item)
      break
    case 'delete':
      deleteItem(item)
      break
  }
}

const handleApprove = async (item) => {
  try {
    await ElMessageBox.confirm(
      `确定审核通过「${item.name}」？`,
      '确认审核通过',
      { confirmButtonText: '确认通过', cancelButtonText: '取消', type: 'success' }
    )
    const res = await approveProject(item.id)
    if (res.code === 200) {
      ElMessage.success('审核通过成功')
      loadData()
    } else {
      ElMessage.error(res.message || '操作失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    console.error('审核通过失败:', error)
    ElMessage.error(error.response?.data?.message || '审核通过失败')
  }
}

const handleReject = async (item) => {
  try {
    const { value } = await ElMessageBox.prompt(
      `请输入驳回「${item.name}」的理由：`,
      '确认驳回',
      {
        confirmButtonText: '确认驳回',
        cancelButtonText: '取消',
        type: 'warning',
        inputPlaceholder: '请输入驳回理由（可选）',
        inputValidator: (val) => true
      }
    )
    // 修复：传递驳回理由
    const res = await rejectProject(item.id, value || '')
    if (res.code === 200) {
      ElMessage.success('驳回成功')
      loadData()
    } else {
      ElMessage.error(res.message || '操作失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    console.error('驳回失败:', error)
    ElMessage.error(error.response?.data?.message || '驳回失败')
  }
}

const canApprove = (item) => {
    // 状态可能是 'review'、'SUBMITTED'、'待审核' 等
    const status = item._raw?.status || item.status
    return status === 'review' || status === 'SUBMITTED' || status === '待审核'
}

const copyItem = async (item) => {
  try {
    const copyData = {
      ...item,
      name: `${item.name} (副本)`,
      status: '待完善',
      progress: 0,
      code: `${item.code}-COPY`
    }
    delete copyData.id
    await createBidProject(copyData)
    ElMessage.success('复制成功')
    loadData()
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

const deleteItem = async (item) => {
  try {
    await ElMessageBox.confirm(`确定删除「${item.name}」？删除后不可恢复！`, '警告', {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const res = await deleteBidProject(item.id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      loadData()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    console.error('删除标书失败:', error)
    ElMessage.error(error.response?.data?.message || '删除失败，请检查后端服务')
  }
}

// ==================== 路由跳转 ====================
const goEdit = (item) => {
  router.push(`/bid/edit/${item.id}`)
}

const goCreate = () => {
  router.push('/bid/create')
}

const goExport = (item) => {
  ElMessage.success(`「${item.name}」导出成功！`)
}

// ==================== 监听工作区变化 ====================
watch(() => workspaceStore.currentWorkspaceId, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    currentPage.value = 1
    loadData()
    loadSummary()
  }
}, { immediate: true })

// ==================== 初始化 ====================
onMounted(() => {
  workspaceStore.restoreWorkspace()
  workspaceStore.loadWorkspaces().then(() => {
    if (!workspaceStore.currentWorkspaceId) {
      loadData()
      loadSummary()
    }
  })
})
</script>

<style scoped>
.dashboard-page {
  width: 100%;
  padding: 20px;
}

.no-workspace-alert {
  margin-bottom: 20px;
}

.no-workspace-alert :deep(.el-alert__content) {
  display: flex;
  align-items: center;
  gap: 16px;
}

.no-permission-text {
  color: #86909c;
  font-size: 14px;
}

.loading-state {
  padding: 40px;
  background: #fff;
  border-radius: 12px;
}

/* ========== 统计卡片 ========== */
.stats-bar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-item {
  background: #fff;
  border-radius: 12px;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  cursor: pointer;
  border: 2px solid transparent;
  user-select: none;
}

.stat-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.stat-item.active {
  border-color: #165dff;
  background: #f0f5ff;
  box-shadow: 0 4px 16px rgba(22, 93, 255, 0.12);
}

.stat-item.active .stat-value {
  transform: scale(1.05);
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 4px;
  transition: transform 0.3s ease;
  font-variant-numeric: tabular-nums;
}

.stat-label {
  font-size: 14px;
  color: #86909c;
}

/* ========== 筛选工具栏 ========== */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-left {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.filter-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  width: 320px;
}

.status-select {
  width: 140px;
}

.date-picker {
  width: 260px;
}

/* ========== 卡片列表 ========== */
.card-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.bid-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
}

.bid-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(22, 93, 255, 0.12);
}

.card-top-bar {
  height: 4px;
  width: 100%;
}

.card-top-bar.status-success {
  background: linear-gradient(90deg, #00b42a, #4cd7a7);
}

.card-top-bar.status-warning {
  background: linear-gradient(90deg, #ff7d00, #ffc72c);
}

.card-top-bar.status-danger {
  background: linear-gradient(90deg, #f53f3f, #ff8d8d);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px 20px 0;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1d2129;
  line-height: 1.5;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-more {
  font-size: 16px;
  color: #86909c;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.card-more:hover {
  background: #f2f3f5;
  color: #165dff;
}

.card-body {
  padding: 12px 20px;
}

.card-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.deadline {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #86909c;
}

.deadline-urgent {
  color: #f53f3f;
  font-weight: 500;
}

.card-progress {
  margin-bottom: 16px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 13px;
  color: #4e5969;
}

.progress-text {
  font-weight: 600;
  color: #165dff;
}

.card-info {
  display: flex;
  gap: 16px;
  margin-bottom: 4px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #86909c;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px 16px;
  border-top: 1px solid #f2f3f5;
}

.empty-state {
  background: #fff;
  border-radius: 12px;
  padding: 80px 20px;
}

.pagination-bar {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0;
}

/* ========== 响应式 ========== */
@media (max-width: 768px) {
  .stats-bar {
    grid-template-columns: repeat(2, 1fr);
  }

  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-left,
  .filter-right {
    width: 100%;
  }

  .search-input,
  .status-select,
  .date-picker {
    width: 100%;
  }

  .card-list {
    grid-template-columns: 1fr;
  }
}
</style>
