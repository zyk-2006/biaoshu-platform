<<template>
  <el-dialog
    v-model="visible"
    title="资产调度器"
    width="900px"
    :close-on-click-modal="false"
    destroy-on-close
    @closed="handleClosed"
  >
    <!-- 智能拦截提示 -->
    <div class="requirement-check" v-if="requirements && requirements.length > 0">
      <el-alert
        :title="`智能拦截：已过滤 ${interceptStats.expired} 项过期资产，${interceptStats.levelUnmatch} 项等级不匹配，${interceptStats.revoked} 项已吊销`"
        type="info"
        :closable="false"
        show-icon
      >
        <template #default>
          <span class="stats">
            <el-tag type="danger" size="small">已拦截 {{ interceptStats.blocked }}</el-tag>
            <el-tag type="warning" size="small">需关注 {{ interceptStats.expiring }}</el-tag>
            <el-tag type="success" size="small">可用 {{ interceptStats.available }}</el-tag>
          </span>
        </template>
      </el-alert>
    </div>

    <!-- 筛选工具栏 -->
    <div class="toolbar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索资产名称/编号"
        clearable
        style="width: 200px"
        :prefix-icon="Search"
      />
      <el-select v-model="typeFilter" placeholder="资产类型" clearable style="width: 140px">
        <el-option label="资质" value="qualification" />
        <el-option label="业绩" value="performance" />
        <el-option label="证书" value="certificate" />
      </el-select>
      <el-select v-model="statusFilter" placeholder="状态筛选" clearable style="width: 140px">
        <el-option label="有效" value="valid" />
        <el-option label="即将过期" value="expiring" />
        <el-option label="已过期" value="expired" />
      </el-select>
      <el-checkbox v-model="showBlocked">显示已拦截</el-checkbox>
      <el-checkbox v-model="hideExpired">隐藏已过期</el-checkbox>
      <el-button :icon="Refresh" text @click="refreshAssets">刷新资产</el-button>
    </div>

    <!-- 双向穿梭区域 -->
    <div class="transfer-area">
      <!-- 左侧：可用资产 -->
      <div class="panel">
        <div class="panel-header">
          <span>可用资产 ({{ filteredAvailable.length }})</span>
          <el-button type="primary" link size="small" @click="selectAllValid">
            全选有效
          </el-button>
        </div>
        <div class="panel-body">
          <div
            v-for="asset in filteredAvailable"
            :key="asset.id"
            class="asset-item"
            :class="{
              'is-expired': asset._status === 'expired',
              'is-expiring': asset._status === 'expiring',
              'is-blocked': asset._blocked,
              'is-selected': selectedIds.has(asset.id)
            }"
            @click="toggleSelect(asset)"
          >
            <el-checkbox :model-value="selectedIds.has(asset.id)" @click.stop />
            <div class="asset-info">
              <div class="asset-name">
                <el-icon v-if="asset.type === 'qualification'"><OfficeBuilding /></el-icon>
                <el-icon v-else-if="asset.type === 'performance'"><Trophy /></el-icon>
                <el-icon v-else><Document /></el-icon>
                {{ asset.name }}
              </div>
              <div class="asset-meta">
                <el-tag :type="typeTag(asset.type)" size="small">{{ typeLabel(asset.type) }}</el-tag>
                <span class="level">{{ asset.level }}</span>
                <span v-if="asset.expireDate" :class="dateClass(asset)">
                  到期：{{ asset.expireDate }}
                </span>
              </div>
            </div>
            <el-button
              v-if="!asset._blocked"
              type="primary"
              link
              size="small"
              @click.stop="addOne(asset)"
            >
              添加
            </el-button>
            <el-tag v-else type="danger" size="small" effect="plain">
              {{ asset._blockReason }}
            </el-tag>
          </div>
          <el-empty v-if="filteredAvailable.length === 0" description="暂无可用资产" :image-size="60" />
        </div>
      </div>

      <!-- 中间操作 -->
      <div class="panel-actions">
        <el-button type="primary" :icon="ArrowRight" circle @click="batchAdd" :disabled="!hasSelectedAvailable" />
        <el-button :icon="ArrowLeft" circle @click="batchRemove" :disabled="selectedRight.length === 0" />
      </div>

      <!-- 右侧：已选资产 -->
      <div class="panel">
        <div class="panel-header">
          <span>已选资产 ({{ selectedAssets.length }})</span>
          <el-tag v-if="alreadyAssociated" type="success" size="small">已关联标书</el-tag>
        </div>
        <div class="panel-body">
          <div
            v-for="asset in selectedAssets"
            :key="asset.id"
            class="asset-item"
            :class="{ 'is-expiring': asset._status === 'expiring' }"
          >
            <div class="asset-info">
              <div class="asset-name">{{ asset.name }}</div>
              <div class="asset-meta">
                <el-tag :type="typeTag(asset.type)" size="small">{{ typeLabel(asset.type) }}</el-tag>
                <span class="level">{{ asset.level }}</span>
              </div>
            </div>
            <el-button type="danger" link size="small" @click="removeOne(asset)">移除</el-button>
          </div>
          <el-empty v-if="selectedAssets.length === 0" description="未选择资产" :image-size="60" />
        </div>
      </div>
    </div>

    <!-- 资质要求检查 -->
    <div class="requirement-check" v-if="requirements.length">
      <el-divider />
      <div class="req-title">
        <el-icon><Link /></el-icon>
        将关联到标书：<strong>{{ bidName || '未命名' }}</strong>
        <el-tag :type="requirementsMet ? 'success' : 'warning'" size="small" style="margin-left: 12px">
          {{ requirementsMet ? '资质要求已满足' : '资质要求未满足' }}
        </el-tag>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :disabled="selectedAssets.length === 0">
          保存关联 ({{ selectedAssets.length }} 项)
        </el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 拦截详情弹窗 -->
  <el-dialog v-model="showInterceptDetail" title="拦截详情" width="400px">
    <p><strong>资产：</strong>{{ interceptDetail.assetName }}</p>
    <p><strong>拦截原因：</strong>{{ interceptDetail.reason }}</p>
    <p><strong>建议操作：</strong>{{ interceptDetail.suggestion }}</p>
    <template #footer>
      <el-button @click="showInterceptDetail = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import {
  ElMessage, ElMessageBox, ElDialog, ElAlert, ElInput, ElSelect, ElOption,
  ElCheckbox, ElButton, ElTag, ElEmpty, ElDivider, ElIcon
} from 'element-plus'
import {
  Search, Refresh, ArrowRight, ArrowLeft, OfficeBuilding, Trophy, Document, Link
} from '@element-plus/icons-vue'
import { listAllAssets, listBidQualifications, saveBidQualifications } from '@/api/qualification.js'

const props = defineProps({
  modelValue: { type: Boolean, required: true },
  bidId: { type: [String, Number], default: '' },
  bidName: { type: String, default: '' },
  requirements: { type: Array, default: () => [] }
})

const emit = defineEmits(['update:modelValue', 'save'])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

// ==================== 数据状态 ====================
const rawAssets = ref([])
const selectedAssets = ref([])
const selectedIds = computed(() => new Set(selectedAssets.value.map(a => a.id)))
const searchKeyword = ref('')
const typeFilter = ref('')
const statusFilter = ref('')
const showBlocked = ref(false)
const hideExpired = ref(true)
const alreadyAssociated = ref(false)
const loading = ref(false)
const selectedRight = ref([])
const assetKey = (asset) => `${asset.id}-${asset.sourceType}`



const showInterceptDetail = ref(false)
const interceptDetail = ref({ assetName: '', reason: '', suggestion: '' })

// ==================== 资产加载 ====================
const loadAssets = async () => {
  loading.value = true
  try {
    // 1. 加载所有可用资产
    const res = await listAllAssets()
    if (res.code !== 200) {
      ElMessage.error('加载资产失败')
      return
    }
    console.log('=== listAllAssets 返回 ===', res.data)
    const today = new Date()
    rawAssets.value = (res.data || []).map(asset => {
      const expireDate = asset.expireDate ? new Date(asset.expireDate) : null
      const daysToExpire = expireDate ? Math.ceil((expireDate - today) / 86400000) : Infinity

      let status = asset.status || 'valid'
      if (status === 'revoked' || status === 'frozen') status = 'revoked'
      else if (daysToExpire <= 0) status = 'expired'
      else if (daysToExpire <= 30) status = 'expiring'

      let blocked = false
      let blockReason = ''

      if (status === 'expired') {
        blocked = true
        blockReason = '已过期'
      } else if (status === 'revoked') {
        blocked = true
        blockReason = '已吊销/冻结'
      } else if (props.requirements?.length && asset.type === 'qualification') {
        const req = props.requirements.find(r => asset.name?.includes(r.name))
        if (req && asset.levelValue !== undefined && req.minLevel !== undefined) {
          if (asset.levelValue < req.minLevel) {
            blocked = true
            blockReason = `等级不匹配(需≥${req.requiredLevel})`
          }
        }
      }

      return {
        ...asset,
        _status: status,
        _daysToExpire: daysToExpire,
        _blocked: blocked,
        _blockReason: blockReason
      }
    })
    console.log('=== rawAssets ===', rawAssets.value)
    console.log('=== rawAssets 数量 ===', rawAssets.value.length)
    // 2. 加载当前标书已关联资产
     if (props.bidId) {
      const bidRes = await listBidQualifications(props.bidId)
      console.log('=== listBidQualifications 返回 ===', bidRes.data)
      console.log('=== listBidQualifications 数量 ===', bidRes.data?.length)
      
      if (bidRes.code === 200 && bidRes.data?.length) {
        const associatedKeys = new Set(bidRes.data.map(a => `${a.id}-${a.sourceType}`))
        console.log('=== associatedKeys ===', [...associatedKeys])
        
        selectedAssets.value = rawAssets.value.filter(a => 
          associatedKeys.has(`${a.id}-${a.sourceType}`)
        )
        
        console.log('=== selectedAssets ===', selectedAssets.value)
        console.log('=== selectedAssets 数量 ===', selectedAssets.value.length)
        alreadyAssociated.value = true
      }
    }
  } catch (error) {
    console.error('加载资产失败:', error)
    ElMessage.error('加载资产失败')
  } finally {
    loading.value = false
  }
}

watch(() => props.modelValue, (val) => {
  if (val) {
    nextTick(() => loadAssets())
  }
})

const refreshAssets = () => {
  loadAssets()
  ElMessage.success('资产已刷新')
}



// ==================== 筛选与计算 ====================
const filteredAvailable = computed(() => {
  const selectedKeys = new Set(selectedAssets.value.map(a => assetKey(a)))
  let list = rawAssets.value.filter(a => !selectedKeys.has(assetKey(a)))

  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    list = list.filter(a => a.name?.toLowerCase().includes(kw) || String(a.id).includes(kw))
  }
  if (typeFilter.value) {
    list = list.filter(a => a.type === typeFilter.value)
  }
  if (statusFilter.value) {
    list = list.filter(a => a._status === statusFilter.value)
  }
  if (hideExpired.value) {
    list = list.filter(a => a._status !== 'expired')
  }
  if (!showBlocked.value) {
    list = list.filter(a => !a._blocked)
  }

  return list
})

const interceptStats = computed(() => {
  if (!rawAssets.value || rawAssets.value.length === 0) {
    return { total: 0, expired: 0, revoked: 0, levelUnmatch: 0, expiring: 0, blocked: 0, available: 0 }
  }
  const total = rawAssets.value.length
  const expired = rawAssets.value.filter(a => a._status === 'expired').length
  const revoked = rawAssets.value.filter(a => a._status === 'revoked').length
  const levelUnmatch = rawAssets.value.filter(a => a._blockReason?.includes('等级不匹配')).length
  const expiring = rawAssets.value.filter(a => a._status === 'expiring').length
  const blocked = expired + revoked + levelUnmatch
  const available = total - blocked
  return { total, expired, revoked, levelUnmatch, expiring, blocked, available }
})

const requirementsMet = computed(() => {
  if (!props.requirements?.length) return true
  return props.requirements.every(req => {
    const matched = selectedAssets.value.find(a =>
      a.type === req.type && a.name?.includes(req.name)
    )
    if (!matched) return false
    if (req.minLevel !== undefined && matched.levelValue !== undefined) {
      return matched.levelValue >= req.minLevel
    }
    return true
  })
})




// ==================== 操作方法 ====================
const hasSelectedAvailable = computed(() => {
  const selectedKeys = new Set(selectedAssets.value.map(a => assetKey(a)))
  return filteredAvailable.value.some(a => selectedKeys.has(assetKey(a)))
})

const toggleSelect = (asset) => {
  if (asset._blocked) {
    interceptDetail.value = {
      assetName: asset.name,
      reason: asset._blockReason,
      suggestion: asset._status === 'expired' ? '请重新办理或更新该资质' :
        asset._status === 'revoked' ? '请联系管理部门恢复资质' : '请升级资质等级'
    }
    showInterceptDetail.value = true
    return
  }

  const idx = selectedAssets.value.findIndex(a => a.id === asset.id && a.sourceType === asset.sourceType)
  if (idx > -1) {
    selectedAssets.value.splice(idx, 1)
  } else {
    selectedAssets.value.push(asset)
  }
}

const addOne = (asset) => {
  if (asset._blocked) return
  if (!selectedAssets.value.some(a => a.id === asset.id && a.sourceType === asset.sourceType)) {
    selectedAssets.value.push(asset)
  }
}

const removeOne = (asset) => {
  const idx = selectedAssets.value.findIndex(a => a.id === asset.id && a.sourceType === asset.sourceType)
  if (idx > -1) selectedAssets.value.splice(idx, 1)
}

const selectAllValid = () => {
  const valid = filteredAvailable.value.filter(a => !a._blocked)
  valid.forEach(asset => {
    if (!selectedAssets.value.some(a => a.id === asset.id && a.sourceType === asset.sourceType)) {
      selectedAssets.value.push(asset)
    }
  })
}

const batchAdd = () => {
  const toAdd = filteredAvailable.value.filter(a => {
    // 这里需要判断左侧选中的资产
    // 但 hasSelectedAvailable 的逻辑需要重新考虑
    // 暂时保持原逻辑，但用 id + sourceType 去重
    return !a._blocked && !selectedAssets.value.some(sa => sa.id === a.id && sa.sourceType === a.sourceType)
  })
  toAdd.forEach(asset => {
    selectedAssets.value.push(asset)
  })
}

const batchRemove = () => {
  selectedAssets.value = []
}

// ==================== 保存 ====================
const handleSave = async () => {
  if (selectedAssets.value.length === 0) {
    ElMessage.warning('请至少选择一项资产')
    return
  }

  let payload = null
  try {
    const expiringAssets = selectedAssets.value.filter(a => a._status === 'expiring')
    if (expiringAssets.length > 0) {
      await ElMessageBox.confirm(
        `有 ${expiringAssets.length} 项资产即将过期（30天内），确认关联到标书吗？`,
        '即将过期资产确认',
        {
          confirmButtonText: '确认关联',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
    }

    payload = {
      bidId: props.bidId,
      bidName: props.bidName,
      assets: selectedAssets.value.map(a => ({
        id: a.id,
        name: a.name,
        type: a.type,
        level: a.level,
        levelValue: a.levelValue,
        expireDate: a.expireDate,
        status: a.status,
        sourceType: a.sourceType
      })),
      assetIds: selectedAssets.value.map(a => String(a.id)),
      requirementsMet: requirementsMet.value,
      interceptStats: interceptStats.value
    }
  } catch (error) {
    if (error === 'cancel' || String(error).includes('cancel')) return
    ElMessage.error('数据准备失败：' + error.message)
    return
  }

  // 调用后端保存
  try {
    const saveRes = await saveBidQualifications(props.bidId, payload.assets)
    if (saveRes.code === 200) {
      ElMessage.success(`成功关联 ${selectedAssets.value.length} 项资产`)
      emit('save', payload)
      visible.value = false
    } else {
      ElMessage.error('保存关联失败')
    }
  } catch (error) {
    console.error('保存关联失败:', error)
    ElMessage.error('保存关联失败')
  }
}

const handleClosed = () => {
  selectedAssets.value = []
  searchKeyword.value = ''
  typeFilter.value = ''
  statusFilter.value = ''
  alreadyAssociated.value = false
}

// ==================== 辅助函数 ====================
const typeLabel = (type) => ({ qualification: '资质', performance: '业绩', certificate: '证书' }[type] || type)
const typeTag = (type) => ({ qualification: 'primary', performance: 'success', certificate: 'warning' }[type] || 'info')

const dateClass = (asset) => {
  if (asset._status === 'expired') return 'date-expired'
  if (asset._status === 'expiring') return 'date-expiring'
  return ''
}
</script>

<style scoped lang="scss">
.intercept-bar {
  margin-bottom: 16px;
  .stats {
    margin-left: 16px;
    .el-tag + .el-tag {
      margin-left: 8px;
    }
  }
}

.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.transfer-area {
  display: flex;
  gap: 12px;
  height: 400px;

  .panel {
    flex: 1;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .panel-header {
      padding: 10px 16px;
      background: #f5f7fa;
      border-bottom: 1px solid #ebeef5;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 500;
      font-size: 14px;
    }

    .panel-body {
      flex: 1;
      overflow-y: auto;
      padding: 8px;
    }
  }

  .panel-actions {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 12px;
  }
}

.asset-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 6px;
  cursor: pointer;
  transition: background 0.2s;
  border: 1px solid transparent;

  &:hover {
    background: #f5f7fa;
  }

  &.is-selected {
    border-color: #409eff;
    background: #ecf5ff;
  }

  &.is-expired {
    opacity: 0.6;
    background: #fef0f0;
  }

  &.is-expiring {
    background: #fdf6ec;
  }

  &.is-blocked {
    cursor: not-allowed;
    opacity: 0.7;
  }

  .asset-info {
    flex: 1;
    min-width: 0;

    .asset-name {
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .asset-meta {
      display: flex;
      gap: 8px;
      align-items: center;
      font-size: 12px;
      color: #606266;

      .level {
        color: #303133;
        font-weight: 500;
      }

      .date-expired {
        color: #f56c6c;
        font-weight: bold;
      }

      .date-expiring {
        color: #e6a23c;
        font-weight: bold;
      }
    }
  }
}

.requirement-check {
  .req-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    color: #606266;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>