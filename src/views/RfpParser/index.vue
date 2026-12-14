<template>
  <div class="rfp-page">
    <div class="page-header-bar">
      <div class="header-left">
        <el-button :icon="ArrowLeft" text @click="handleBack">返回编辑标书</el-button>
          <div>
            <h2>招标解析</h2>
            <p>上传招标文件，AI 智能提取关键信息</p>
          </div>
        </div>
      </div>


    <!-- 上传区域 -->
    <div v-if="!result && !parsing" class="upload-section">
      <el-upload
        ref="uploadRef"
        class="rfp-uploader"
        drag
        action="#"
        :auto-upload="false"
        :on-change="handleFileSelect"
        :before-upload="beforeUpload"
        accept=".pdf,.doc,.docx"
        :limit="1"
        :show-file-list="false"
      >
        <el-icon :size="56" color="#c0c4cc"><Upload /></el-icon>
        <div class="upload-text">
          <h3>拖拽招标文件到此处</h3>
          <p>或 <em>点击选择文件</em></p>
        </div>
        <template #tip>
          <div class="upload-tip">
            <p>支持 PDF、Word 格式，单个文件不超过 50MB</p>
            <p>AI 将自动提取：项目信息、资质要求、评分标准、时间节点等</p>
          </div>
        </template>
      </el-upload>
    </div>

    <!-- 已选文件，待解析 -->
    <div v-if="selectedFile && !result && !parsing" class="file-preview">
      <div class="file-info">
        <el-icon :size="40" color="#165dff"><Document /></el-icon>
        <div class="file-meta">
          <div class="file-name">{{ selectedFile.name }}</div>
          <div class="file-size">{{ formatFileSize(selectedFile.size) }}</div>
        </div>
      </div>
      <div class="file-actions">
        <el-button @click="clearFile">重新选择</el-button>
        <el-button type="primary" @click="startParsing">开始解析</el-button>
      </div>
    </div>

    <!-- 解析中 -->
    <div v-if="parsing" class="parsing-section">
      <div class="parsing-box">
        <el-progress
          :percentage="parseProgress"
          :stroke-width="8"
          status="success"
          class="parse-progress"
        />
        <h3>{{ parseStage }}</h3>
        <p>正在分析文档结构，提取关键信息...</p>
      </div>
    </div>

    <!-- 解析结果 - 双向编辑 -->
    <div v-if="result" class="result-section">
      <!-- 工具栏 -->
      <div class="result-toolbar">
        <el-button :icon="ArrowLeft" @click="resetParse">重新上传</el-button>
        <div class="result-actions">
          <el-button :icon="RefreshLeft" @click="reExtract">重新提取</el-button>
          <el-button type="primary" :icon="Download" @click="exportResult">导出结果</el-button>
        </div>
      </div>

      

        <!-- 右侧：AI 提取结果（可编辑） -->
        <div class="extract-panel">
          <div class="panel-header">
            <el-icon><MagicStick /></el-icon>
            <span>AI 提取结果</span>
            <el-tag size="small" type="success">可编辑</el-tag>
          </div>

          <div class="extract-content">
            <!-- 项目信息 -->
            <div class="extract-section">
              <div class="section-title">
                <el-icon><InfoFilled /></el-icon>
                项目信息
              </div>
              <div class="section-body">
                <div
                  v-for="(item, idx) in editableResult.keyInfo"
                  :key="idx"
                  class="extract-item"
                >
                  <div class="item-label">{{ item.label }}</div>
                  <el-input
                    v-model="item.value"
                    type="textarea"
                    :rows="1"
                    resize="none"
                    class="edit-input"
                  />
                  <!-- 黄条警告：AI 置信度低时显示 -->
                  <div v-if="item.confidence < 0.8" class="warning-bar">
                    <el-icon><Warning /></el-icon>
                    <span>AI 对该项提取置信度较低，请核对修改</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 资质要求 -->
            <div class="extract-section">
              <div class="section-title">
                <el-icon><Checked /></el-icon>
                资质要求
                <el-tag size="small" type="warning">{{ editableResult.qualifications.length }} 项</el-tag>
              </div>
              <div class="section-body">
                <div
                  v-for="(item, idx) in editableResult.qualifications"
                  :key="idx"
                  class="extract-item"
                >
                  <div class="qual-header">
                    <el-tag :type="item.required ? 'danger' : 'info'" size="small">
                      {{ item.required ? '必须' : '加分' }}
                    </el-tag>
                    <el-input v-model="item.name" class="edit-input inline" />
                  </div>
                  <el-input
                    v-model="item.description"
                    type="textarea"
                    :rows="2"
                    placeholder="资质描述"
                    class="edit-input"
                  />
                  <div v-if="item.confidence < 0.7" class="warning-bar">
                    <el-icon><Warning /></el-icon>
                    <span>该资质项可能不完整，建议补充</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 评分标准 -->
            <div class="extract-section">
              <div class="section-title">
                <el-icon><Histogram /></el-icon>
                评分标准
              </div>
              <div class="section-body">
                <div
                  v-for="(item, idx) in editableResult.scoring"
                  :key="idx"
                  class="extract-item scoring-item"
                >
                  <div class="scoring-row">
                    <el-input v-model="item.item" class="edit-input" placeholder="评分项" />
                    <el-input-number
                      v-model="item.weight"
                      :min="0"
                      :max="100"
                      :step="5"
                      class="weight-input"
                    />
                    <span>%</span>
                  </div>
                  <el-input
                    v-model="item.criteria"
                    type="textarea"
                    :rows="2"
                    placeholder="评分细则"
                    class="edit-input"
                  />
                </div>
              </div>
            </div>

            <!-- 时间节点 -->
            <div class="extract-section">
              <div class="section-title">
                <el-icon><Timer /></el-icon>
                关键时间节点
              </div>
              <div class="section-body">
                <div
                  v-for="(item, idx) in editableResult.timeline"
                  :key="idx"
                  class="extract-item timeline-item"
                >
                  <el-date-picker
                    v-model="item.date"
                    type="date"
                    placeholder="选择日期"
                    value-format="YYYY-MM-DD"
                    class="date-input"
                  />
                  <el-input v-model="item.event" placeholder="事件描述" class="edit-input" />
                  <el-checkbox v-model="item.urgent">紧急</el-checkbox>
                </div>
              </div>
            </div>

            <!-- 风险提示 -->
            <div v-if="editableResult.risks.length > 0" class="extract-section">
              <div class="section-title">
                <el-icon><WarningFilled /></el-icon>
                风险提示
              </div>
              <div class="section-body">
                <div
                  v-for="(item, idx) in editableResult.risks"
                  :key="idx"
                  class="extract-item"
                >
                  <el-select v-model="item.level" class="level-select">
                    <el-option label="警告" value="warning" />
                    <el-option label="错误" value="error" />
                    <el-option label="提示" value="info" />
                  </el-select>
                  <el-input v-model="item.title" placeholder="风险标题" class="edit-input" />
                  <el-input
                    v-model="item.description"
                    type="textarea"
                    :rows="2"
                    placeholder="风险描述"
                    class="edit-input"
                  />
                </div>
              </div>
            </div>
          </div>
          <!-- 新增：项目基本信息概览 -->
          <div class="extract-section info-overview">
  <div class="section-title">
    <el-icon><InfoFilled /></el-icon>
    项目基本信息
  </div>
  <div class="section-body info-grid">
    <div class="info-item">
      <div class="info-label">项目名称</div>
      <div class="info-value">{{ editableResult.projectName || '未提取' }}</div>
    </div>
    <div class="info-item">
      <div class="info-label">招标编号</div>
      <div class="info-value">{{ editableResult.tenderNo || '未提取' }}</div>
    </div>
    <div class="info-item">
      <div class="info-label">招标单位</div>
      <div class="info-value">{{ editableResult.tenderOrg || '未提取' }}</div>
    </div>
    <div class="info-item">
      <div class="info-label">预算金额</div>
      <div class="info-value">{{ editableResult.budget ? editableResult.budget + ' 万元' : '未提取' }}</div>
    </div>
    <div class="info-item">
      <div class="info-label">投标截止</div>
      <div class="info-value">{{ editableResult.bidDeadline || '未提取' }}</div>
    </div>
    <div class="info-item">
      <div class="info-label">开标地点</div>
      <div class="info-value">{{ editableResult.bidLocation || '未提取' }}</div>
    </div>
  </div>
          </div>

<!-- 新增：文档摘要 -->
          <div v-if="editableResult.rawSummary" class="extract-section">
  <div class="section-title">
    <el-icon><Document /></el-icon>
    文档摘要
  </div>
  <div class="section-body">
    <el-input
      v-model="editableResult.rawSummary"
      type="textarea"
      :rows="4"
      class="edit-input"
    />
  </div>
          </div>

<!-- 新增：关键时间节点 -->
          <div v-if="editableResult.timeline && editableResult.timeline.length > 0" class="extract-section">
  <div class="section-title">
    <el-icon><Timer /></el-icon>
    关键时间节点
    <el-tag size="small" type="primary">{{ editableResult.timeline.length }} 项</el-tag>
  </div>
  <div class="section-body">
    <div
      v-for="(item, idx) in editableResult.timeline"
      :key="idx"
      class="extract-item timeline-item"
    >
      <el-date-picker
        v-model="item.date"
        type="date"
        placeholder="选择日期"
        value-format="YYYY-MM-DD"
        class="date-input"
      />
      <el-time-picker
        v-model="item.time"
        placeholder="选择时间"
        value-format="HH:mm"
        class="time-input"
      />
      <el-input v-model="item.event" placeholder="事件描述" class="edit-input" />
      <el-input v-model="item.location" placeholder="地点" class="edit-input" />
      <el-checkbox v-model="item.mandatory">必须参加</el-checkbox>
      <el-button type="danger" size="small" text @click="removeTimeline(idx)">删除</el-button>
    </div>
    <el-button type="primary" text @click="addTimeline">
      <el-icon><Plus /></el-icon> 添加节点
    </el-button>
  </div>
          </div>

<!-- 新增：特殊条款 -->
          <div v-if="editableResult.specialClauses && editableResult.specialClauses.length > 0" class="extract-section">
  <div class="section-title">
    <el-icon><Warning /></el-icon>
    特殊条款
    <el-tag size="small" type="warning">{{ editableResult.specialClauses.length }} 项</el-tag>
  </div>
  <div class="section-body">
    <div
      v-for="(item, idx) in editableResult.specialClauses"
      :key="idx"
      class="extract-item"
    >
      <div class="qual-header">
        <el-select v-model="item.type" placeholder="类型" style="width: 140px">
          <el-option label="联合体" value="联合体" />
          <el-option label="分包限制" value="分包限制" />
          <el-option label="知识产权" value="知识产权" />
          <el-option label="保密要求" value="保密要求" />
          <el-option label="其他" value="其他" />
        </el-select>
        <el-checkbox v-model="item.mandatory">必须遵守</el-checkbox>
        <el-button type="danger" size="small" text @click="removeSpecialClause(idx)">删除</el-button>
      </div>
      <el-input
        v-model="item.content"
        type="textarea"
        :rows="2"
        placeholder="条款内容"
        class="edit-input"
      />
    </div>
    <el-button type="primary" text @click="addSpecialClause">
      <el-icon><Plus /></el-icon> 添加条款
    </el-button>
  </div>
          </div>

<!-- 新增：合同条款 -->
          <div v-if="editableResult.contractTerms" class="extract-section">
  <div class="section-title">
    <el-icon><DocumentChecked /></el-icon>
    合同条款
  </div>
  <div class="section-body">
    <div class="extract-item">
      <div class="item-label">合同类型</div>
      <el-input v-model="editableResult.contractTerms.contractType" class="edit-input" />
    </div>
    <div class="extract-item">
      <div class="item-label">付款计划</div>
      <el-input
        v-model="editableResult.contractTerms.paymentSchedule"
        type="textarea"
        :rows="2"
        class="edit-input"
      />
    </div>
    <div class="extract-item">
      <div class="item-label">违约责任</div>
      <el-input
        v-model="editableResult.contractTerms.liabilityTerms"
        type="textarea"
        :rows="2"
        class="edit-input"
      />
    </div>
    <div class="extract-item">
      <div class="item-label">争议解决</div>
      <el-input v-model="editableResult.contractTerms.disputeResolution" class="edit-input" />
    </div>
  </div>
          </div>

<!-- 新增：竞争对手 -->
          <div v-if="editableResult.competitors && editableResult.competitors.length > 0" class="extract-section">
  <div class="section-title">
    <el-icon><User /></el-icon>
    竞争对手信息
  </div>
  <div class="section-body">
    <el-tag
      v-for="(item, idx) in editableResult.competitors"
      :key="idx"
      closable
      @close="removeCompetitor(idx)"
      style="margin-right: 8px; margin-bottom: 8px;"
    >
      {{ item }}
    </el-tag>
    <el-input
      v-if="competitorInputVisible"
      ref="competitorInputRef"
      v-model="competitorInputValue"
      size="small"
      style="width: 120px"
      @keyup.enter="addCompetitor"
      @blur="addCompetitor"
    />
    <el-button v-else type="primary" text size="small" @click="showCompetitorInput">
      <el-icon><Plus /></el-icon> 添加
    </el-button>
  </div>
          </div>

          <!-- 保存按钮 -->
          <div class="extract-footer">
            <el-button @click="resetEdits">重置修改</el-button>
            <el-button type="primary" @click="saveEdits">
              <el-icon><Check /></el-icon>
              保存修改
            </el-button>
          </div>
        </div>
      </div>
    </div>
  
</template>

<script setup>
import { ref, reactive, onMounted,nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Upload,
  Document,
  ArrowLeft,
  RefreshLeft,
  Download,
  MagicStick,
  InfoFilled,
  Checked,
  Histogram,
  Timer,
  Warning,
  WarningFilled,
  Check,
  User, 
  Plus
} from '@element-plus/icons-vue'
import { rfpApi } from '@/api/rfp.js'
import { Clock } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

// 从路由获取 projectId（从 BidEdit 页面跳转时传入）
const projectId = ref(route.query.projectId || '')

const uploadRef = ref()
const selectedFile = ref(null)
const parsing = ref(false)
const parseProgress = ref(0)
const parseStage = ref('')
const result = ref(null)
const tenderDocId = ref(null)
const analysisId = ref(null)

// 可编辑的结果（双向绑定）
const editableResult = reactive({
  projectName: '',
  tenderNo: '',
  tenderOrg: '',
  bidLocation: '',
  budget: null,
  bidDeadline: '',
  keyInfo: [],
  qualifications: [],
  scoring: [],
  timeline: [],
  risks: [],
  rawSummary: '',
  specialClauses: [],
  contractTerms: {
    contractType: '',
    paymentSchedule: '',
    liabilityTerms: '',
    disputeResolution: ''
  },
  competitors: [],
  suggestedStrategy: ''
})
// 新增：竞争对手输入相关
const competitorInputVisible = ref(false)
const competitorInputValue = ref('')
const competitorInputRef = ref(null)

const addTimeline = () => {
  if (!editableResult.timeline) editableResult.timeline = []
  editableResult.timeline.push({
    event: '',
    date: '',
    time: '',
    location: '',
    mandatory: false
  })
}

const removeTimeline = (index) => {
  editableResult.timeline.splice(index, 1)
}

const addSpecialClause = () => {
  if (!editableResult.specialClauses) editableResult.specialClauses = []
  editableResult.specialClauses.push({
    type: '其他',
    content: '',
    mandatory: true
  })
}

const removeSpecialClause = (index) => {
  editableResult.specialClauses.splice(index, 1)
}

const showCompetitorInput = () => {
  competitorInputVisible.value = true
  nextTick(() => {
    competitorInputRef.value?.focus()
  })
}

const addCompetitor = () => {
  if (competitorInputValue.value) {
    if (!editableResult.competitors) editableResult.competitors = []
    editableResult.competitors.push(competitorInputValue.value)
  }
  competitorInputVisible.value = false
  competitorInputValue.value = ''
}

const removeCompetitor = (index) => {
  editableResult.competitors.splice(index, 1)
}



const beforeUpload = (file) => {
  const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  const isValid = validTypes.includes(file.type) || file.name.endsWith('.pdf') || file.name.endsWith('.doc') || file.name.endsWith('.docx')
  if (!isValid) {
    ElMessage.error('只支持 PDF、Word 格式文件')
  }
  const isLt50M = file.size / 1024 / 1024 < 50
  if (!isLt50M) {
    ElMessage.error('文件大小不能超过 50MB')
  }
  return isValid && isLt50M
}

const handleFileSelect = (file) => {
  if (!file) return
  selectedFile.value = file.raw
}

const clearFile = () => {
  selectedFile.value = null
  uploadRef.value?.clearFiles()
}

const startParsing = async () => {
  if (!selectedFile.value) return
  if (!projectId.value) {
    ElMessage.warning('请先选择项目（从编辑标书页面进入）')
    return
  }

  parsing.value = true
  parseProgress.value = 0
  parseStage.value = '正在上传文件...'

  try {
    // 1. 上传文件
    const uploadRes = await rfpApi.upload(projectId.value, selectedFile.value)
    if (uploadRes.code !== 200) {
      throw new Error(uploadRes.message || '上传失败')
    }
    
    tenderDocId.value = uploadRes.data.id
    parseProgress.value = 30
    parseStage.value = '正在解析文档...'

    // 2. 触发解析（异步，立即返回）
    const parseRes = await rfpApi.parse(tenderDocId.value)
    if (parseRes.code !== 200) {
      throw new Error(parseRes.message || '解析失败')
    }
    
    // 3. 轮询状态
    await pollParseStatus(tenderDocId.value)

  } catch (error) {
    console.error('解析失败:', error)
    ElMessage.error(error.message || '解析失败')
    parsing.value = false
  }
}

const pollParseStatus = async (docId) => {
  const maxAttempts = 60  // 最多轮询 60 次
  const interval = 10000  // 每 10 秒查询一次，总共最多 10 分钟
  
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(resolve => setTimeout(resolve, interval))
    
    parseProgress.value = Math.min(30 + Math.floor((i / maxAttempts) * 50), 80)
    parseStage.value = `正在解析文档...（${i + 1}/${maxAttempts}）`
    
    const statusRes = await rfpApi.getStatus(docId)
    if (statusRes.code !== 200) continue
    
    const status = statusRes.data.parseStatus
    
    if (status === 'success' || status === 'SUCCESS') {
      parseProgress.value = 90
      parseStage.value = '正在获取结果...'
      
      const resultRes = await rfpApi.getResult(docId)
      if (resultRes.code === 200) {
        const converted = convertBackendData(resultRes.data)
        result.value = converted
        editableResult.keyInfo = converted.extracted.keyInfo || []
        editableResult.qualifications = converted.extracted.qualifications || []
        editableResult.scoring = converted.extracted.scoring || []
        editableResult.timeline = converted.extracted.timeline || []
        editableResult.risks = converted.extracted.risks || []
        
        await rfpApi.linkProject(projectId.value, docId, resultRes.data.id)
        parseProgress.value = 100
        analysisId.value = resultRes.data.id  // 保存 analysisId
        parseStage.value = '解析完成！'
        parsing.value = false
        ElMessage.success('招标解析完成！请核对 AI 提取结果')
        return
      }
    } else if (status === 'failed' || status === 'FAILED') {
      throw new Error('AI 解析失败，请重试')
    }
    // 状态为 parsing，继续轮询
  }
  
  throw new Error('解析超时，请稍后刷新页面查看结果')
}

// 转换后端数据为前端格式
const convertBackendData = (backendData) => {
  return {
    fileName: selectedFile.value?.name || '招标文件.pdf',
    fileSize: formatFileSize(selectedFile.value?.size || 0),
    parseTime: new Date().toLocaleString(),
    extracted: {
      projectName: backendData.projectName || '',
      tenderNo: backendData.tenderNo || '',
      tenderOrg: backendData.tenderOrg || '',
      bidLocation: backendData.bidLocation || '',
      budget: backendData.budget || null,
      bidDeadline: backendData.bidDeadline || '',
      keyInfo: [
        { label: '项目名称', value: backendData.projectName || '', confidence: 0.95 },
        { label: '招标编号', value: backendData.tenderNo || '', confidence: 0.92 },
        { label: '招标单位', value: backendData.tenderOrg || '', confidence: 0.88 },
        { label: '投标地点', value: backendData.bidLocation || '', confidence: 0.82 }
      ],
      qualifications: backendData.qualificationReq?.map(q => ({
        required: q.mandatory,
        name: q.description,
        description: q.evidence,
        confidence: q.confidence || 0.85,
        source: q.source || ''
      })) || [],
      scoring: backendData.scoringCriteria?.map(s => ({
        item: s.itemName,
        weight: s.weight,
        criteria: s.criteria,
        confidence: s.confidence || 0.85,
        source: s.source || ''
      })) || [],
      timeline: backendData.timeline || [],
      risks: backendData.riskItems?.map(r => ({
        level: r.riskLevel,
        title: r.clauseNo,
        description: r.description,
        type: r.type || '一般偏差'
      })) || [],
      rawSummary: backendData.rawSummary || '',
      specialClauses: backendData.specialClauses || [],
      contractTerms: backendData.contractTerms || {
        contractType: '',
        paymentSchedule: '',
        liabilityTerms: '',
        disputeResolution: ''
      },
      competitors: backendData.competitors || [],
      suggestedStrategy: backendData.suggestedStrategy || ''
    }
  }
}




const formatFileSize = (bytes) => {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const resetParse = () => {
  result.value = null
  selectedFile.value = null
  parsing.value = false
  parseProgress.value = 0
  tenderDocId.value = null
  uploadRef.value?.clearFiles()
}

const reExtract = async () => {
  if (!tenderDocId.value) {
    ElMessage.warning('请先上传并解析文件')
    return
  }
  
  ElMessage.info('正在重新提取...')
  try {
    const resultRes = await rfpApi.getResult(tenderDocId.value)
    if (resultRes.code === 200) {
      result.value = convertBackendData(resultRes.data)
      Object.assign(editableResult, JSON.parse(JSON.stringify(result.value.extracted)))
      ElMessage.success('已重新提取')
    }
  } catch (error) {
    ElMessage.error('重新提取失败')
  }
}

const exportResult = () => {
  const data = {
    ...result.value,
    extracted: editableResult
  }
  const dataStr = JSON.stringify(data, null, 2)
  const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr)
  const link = document.createElement('a')
  link.setAttribute('href', dataUri)
  link.setAttribute('download', `招标解析_${Date.now()}.json`)
  link.click()
  ElMessage.success('解析报告已导出')
}

const resetEdits = () => {
  Object.assign(editableResult, JSON.parse(JSON.stringify(result.value.extracted)))
  ElMessage.success('已重置为原始提取结果')
}

const handleBack = () => {
  if (projectId.value) {
    router.push(`/bid/edit/${projectId.value}`)
  } else {
    router.back()
  }
}

const saveEdits = async () => {
  if (!analysisId.value) {
    ElMessage.error('解析结果ID不存在，请重新解析')
    return
  }

  // 将前端 editableResult 转换为后端 DTO 格式
  const keyInfoMap = {}
  editableResult.keyInfo.forEach(item => {
    if (item.label === '项目名称') keyInfoMap.projectName = item.value
    if (item.label === '招标编号') keyInfoMap.tenderNo = item.value
    if (item.label === '招标单位') keyInfoMap.tenderOrg = item.value
    if (item.label === '投标地点') keyInfoMap.bidLocation = item.value
  })

  const dto = {
    projectName: editableResult.projectName || '',
    tenderNo: editableResult.tenderNo || '',
    tenderOrg: editableResult.tenderOrg || '',
    bidLocation: editableResult.bidLocation || '',
    budget: editableResult.budget,
    bidDeadline: editableResult.bidDeadline,
    qualificationReq: editableResult.qualifications.map(q => ({
      type: q.required ? '必须' : '加分',
      description: q.name,
      mandatory: q.required,
      evidence: q.description
    })),
    scoringCriteria: editableResult.scoring.map(s => ({
      category: '评分项',
      itemName: s.item,
      weight: s.weight,
      criteria: s.criteria,
      evidence: ''
    })),
    riskItems: editableResult.risks.map(r => ({
      clauseNo: r.title,
      description: r.description,
      riskLevel: r.level
    })),
    timeline: editableResult.timeline,
    specialClauses: editableResult.specialClauses,
    contractTerms: editableResult.contractTerms,
    competitors: editableResult.competitors,
    rawSummary: editableResult.rawSummary,
    keyPoints: editableResult.keyInfo.map(k => `${k.label}: ${k.value}`),
    suggestedStrategy: editableResult.suggestedStrategy
  }


  try {
    const res = await rfpApi.updateAnalysis(analysisId.value, dto)
    if (res.code === 200) {
      ElMessage.success('修改已保存')
    } else {
      throw new Error(res.message || '保存失败')
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error(error.message || '保存失败')
  }
}

onMounted(() => {
  if (!projectId.value) {
    ElMessage.info('请从编辑标书页面进入招标解析')
  }
})

const finishParsing = async () => {
  parseProgress.value = 100
  parseStage.value = '解析完成！'

  try {
    // 3. 获取解析结果
    const resultRes = await rfpApi.getResult(tenderDocId.value)
    if (resultRes.code !== 200) {
      throw new Error(resultRes.message || '获取结果失败')
    }

    parsing.value = false

    // 4. 显示结果
    const converted = convertBackendData(resultRes.data)
    result.value = converted
  
    // 初始化可编辑数据
    editableResult.projectName = converted.extracted.projectName
    editableResult.tenderNo = converted.extracted.tenderNo
    editableResult.tenderOrg = converted.extracted.tenderOrg
    editableResult.bidLocation = converted.extracted.bidLocation
    editableResult.budget = converted.extracted.budget
    editableResult.bidDeadline = converted.extracted.bidDeadline
    editableResult.keyInfo = converted.extracted.keyInfo || []
    editableResult.qualifications = converted.extracted.qualifications || []
    editableResult.scoring = converted.extracted.scoring || []
    editableResult.timeline = converted.extracted.timeline || []
    editableResult.risks = converted.extracted.risks || []
    editableResult.rawSummary = converted.extracted.rawSummary || ''
    editableResult.specialClauses = converted.extracted.specialClauses || []
    editableResult.contractTerms = converted.extracted.contractTerms || {
      contractType: '',
      paymentSchedule: '',
      liabilityTerms: '',
      disputeResolution: ''
    }
    editableResult.competitors = converted.extracted.competitors || []
    editableResult.suggestedStrategy = converted.extracted.suggestedStrategy || ''
    
    // 6. 关联项目
    await rfpApi.linkProject(projectId.value, tenderDocId.value, resultRes.data.id)

    ElMessage.success('招标解析完成！请核对 AI 提取结果')
  } catch (error) {
    console.error('解析失败:', error)
    ElMessage.error(error.message || '解析失败')
    parsing.value = false
  }
}

</script>

<style scoped>
.rfp-page {
  width: 100%;
}

.page-header-bar {
  margin-bottom: 24px;
}

.page-header-bar h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1d2129;
  margin: 0 0 8px;
}

/* 项目基本信息网格 */
.info-overview {
  background: linear-gradient(135deg, #f0f7ff 0%, #e8f3ff 100%);
  border-radius: 12px;
  padding: 20px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.info-item {
  background: #fff;
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px solid #e5e6eb;
}

.info-label {
  font-size: 12px;
  color: #86909c;
  margin-bottom: 4px;
}

.info-value {
  font-size: 14px;
  color: #1d2129;
  font-weight: 500;
  word-break: break-all;
}

/* 时间线样式 */
.timeline-item {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding: 16px;
}

.timeline-item .date-input {
  width: 150px;
}

.timeline-item .time-input {
  width: 120px;
}

/* 响应式 */
@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}


.page-header-bar p {
  font-size: 14px;
  color: #86909c;
  margin: 0;
}

/* ========== 上传区域 ========== */
.upload-section {
  background: #fff;
  border-radius: 12px;
  padding: 60px 40px;
}

.rfp-uploader {
  width: 100%;
}

.rfp-uploader :deep(.el-upload) {
  width: 100%;
}

.rfp-uploader :deep(.el-upload-dragger) {
  width: 100%;
  height: 280px;
  border: 2px dashed #d9d9d9;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  background: #fafbfc;
}

.rfp-uploader :deep(.el-upload-dragger:hover) {
  border-color: #165dff;
  background: #f0f7ff;
}

.upload-text {
  text-align: center;
  margin-top: 16px;
}

.upload-text h3 {
  font-size: 18px;
  color: #1d2129;
  margin: 0 0 8px;
}

.upload-text p {
  font-size: 14px;
  color: #86909c;
  margin: 0;
}

.upload-text em {
  color: #165dff;
  font-style: normal;
  font-weight: 500;
}

.upload-tip {
  text-align: center;
  margin-top: 16px;
}

.upload-tip p {
  font-size: 13px;
  color: #86909c;
  margin: 4px 0;
}

/* ========== 文件预览 ========== */
.file-preview {
  background: #fff;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
}

.file-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-bottom: 30px;
}

.file-meta {
  text-align: left;
}

.file-name {
  font-size: 18px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 4px;
}

.file-size {
  font-size: 14px;
  color: #86909c;
}

.file-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
}

/* ========== 解析中 ========== */
.parsing-section {
  background: #fff;
  border-radius: 12px;
  padding: 80px 40px;
  text-align: center;
}

.parsing-box {
  max-width: 500px;
  margin: 0 auto;
}

.parsing-box h3 {
  font-size: 18px;
  color: #1d2129;
  margin: 24px 0 8px;
}

.parsing-box p {
  font-size: 14px;
  color: #86909c;
}

.parse-progress {
  margin-bottom: 16px;
}

/* ========== 解析结果 - 双向编辑布局 ========== */
.result-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.result-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  padding: 16px 24px;
  border-radius: 12px;
}

.result-actions {
  display: flex;
  gap: 12px;
}

/* 左右分栏 */
.result-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  min-height: 600px;
}

/* 面板通用样式 */
.extract-panel {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px;
  border-bottom: 1px solid #f2f3f5;
  font-size: 16px;
  font-weight: 600;
  color: #1d2129;
}

.panel-header :deep(.el-icon) {
  font-size: 20px;
  color: #165dff;
}


.page-header-bar {
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.page-header-bar .header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}




.page-num {
  font-size: 12px;
  color: #86909c;
  margin-bottom: 8px;
  font-weight: 500;
}

.page-text {
  font-size: 14px;
  line-height: 1.8;
  color: #4e5969;
  white-space: pre-wrap;
}

/* 提取结果内容 */
.extract-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  max-height: 700px;
}

.extract-section {
  margin-bottom: 24px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f2f3f5;
}

.section-title :deep(.el-icon) {
  color: #165dff;
}

/* 提取项 */
.extract-item {
  margin-bottom: 16px;
  padding: 12px;
  background: #fafbfc;
  border-radius: 8px;
}

.item-label {
  font-size: 13px;
  color: #86909c;
  margin-bottom: 6px;
}

/* 编辑输入框 */
.edit-input {
  width: 100%;
}

.edit-input :deep(.el-textarea__inner),
.edit-input :deep(.el-input__inner) {
  background: #fff;
  border-color: #e5e6eb;
}

.edit-input :deep(.el-textarea__inner:focus),
.edit-input :deep(.el-input__inner:focus) {
  border-color: #165dff;
}

/* 黄条警告 */
.warning-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  padding: 8px 12px;
  background: linear-gradient(90deg, #fff7e8, #fff);
  border-left: 3px solid #ff7d00;
  border-radius: 0 6px 6px 0;
  font-size: 12px;
  color: #ff7d00;
}

.warning-bar :deep(.el-icon) {
  font-size: 14px;
}

/* 资质项 */
.qual-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.qual-header .edit-input {
  flex: 1;
}

/* 评分项 */
.scoring-item {
  padding: 16px;
}

.scoring-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.scoring-row .edit-input {
  flex: 1;
}

.weight-input {
  width: 100px;
}

/* 时间线 */
.timeline-item {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.timeline-item .date-input {
  width: 160px;
}

.timeline-item .edit-input {
  flex: 1;
  min-width: 200px;
}

/* 风险等级 */
.level-select {
  width: 100px;
  margin-bottom: 8px;
}

/* 底部保存 */
.extract-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #f2f3f5;
  background: #fafbfc;
}

/* 响应式 */
@media (max-width: 1024px) {
  .result-layout {
    grid-template-columns: 1fr;
  }
  
  .source-panel {
    max-height: 300px;
  }
}
</style>