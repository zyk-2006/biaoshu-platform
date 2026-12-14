<template>
  <div class="editor-page">
    <div class="editor-header">
      <div class="header-left">
        <el-button :icon="ArrowLeft" text @click="handleBack">返回</el-button>
        <el-divider direction="vertical" />
        <span class="title">{{ bidName }}</span>
        <el-tag 
          :type="saveStatus === 'saved' ? 'success' : saveStatus === 'error' ? 'danger' : 'info'" 
          size="small" 
          style="margin-left:12px"
        >
          {{ 
            saveStatus === 'idle' ? '未修改' : 
            saveStatus === 'saving' ? '保存中...' : 
            saveStatus === 'saved' ? `已保存 ${lastSaved?.toLocaleTimeString()}` : 
            '保存失败' 
          }}
        </el-tag>
        <el-tag v-if="currentSection" type="primary" size="small" style="margin-left:8px" effect="light">
          <el-icon><Document /></el-icon>
          {{ currentSection.chapterName }}
        </el-tag>
      </div>
      <div class="header-right">
        <el-button :icon="Refresh" :loading="checking" @click="checkConflict">检测冲突</el-button>
        <el-button type="warning" :icon="MagicStick" :loading="generating" @click="handleAIGenerate">
        AI生成全部章节
        </el-button>
        <el-button type="success" :icon="Download" @click="showExport = true">导出文档</el-button>
        <el-button type="primary" :icon="CircleCheck" @click="handleSave">保存正文</el-button>
      </div>
    </div>

    <div v-if="generating" class="generation-progress">
    <el-progress :percentage="generationProgress" :status="generationProgress === 100 ? 'success' : ''" />
    <span class="progress-text">{{ generationMessage }}</span>
    </div>

    <div class="editor-body">
      <div class="sidebar-left">
        <div class="outline-panel" style="height:55%">
          <div class="panel-title">
            <el-icon><Document /></el-icon> 文档大纲
          </div>
          <el-scrollbar class="panel-body">
            <el-empty v-if="outline.length === 0" description="暂无章节" :image-size="60" />
            <div v-else class="outline-list">
              <div
                v-for="item in outline"
                :key="item.id"
                class="outline-item"
                :class="{ 
                  'is-active': activeOutlineId === item.id,
                  'is-section': item.isSection
                }"
                :style="{ paddingLeft: (item.level * 16 + 12) + 'px' }"
                @click="onOutlineClick(item)"
              >
                <span class="outline-text">{{ item.text }}</span>
              </div>
            </div>
          </el-scrollbar>
        </div>

        <el-divider style="margin:0" />

        <div class="placeholder-panel">
          <div class="panel-title"><el-icon><MagicStick /></el-icon> 占位符清单</div>
          <el-scrollbar class="panel-body">
            <el-empty v-if="placeholders.length===0" description="未检测到占位符" :image-size="60" />
            <div v-else class="ph-list">
              <div v-for="p in placeholders" :key="p.key" class="ph-item" @click="jumpPlaceholder(p.key)">
                <span class="dot" :style="{background:p.color}" />
                <div class="ph-meta">
                  <div class="ph-name">{{ p.label }}</div>
                  <div class="ph-ex">{{ p.example }}</div>
                </div>
              </div>
            </div>
          </el-scrollbar>
        </div>

        <div class="sidebar-footer">
          <el-button type="primary" plain size="small" :icon="Plus" @click="handleAddSection">
            <el-icon><Plus /></el-icon> 添加章节
          </el-button>
        </div>
      </div>

      <div class="editor-main">
        <RichEditor ref="editorRef" v-model="content" @outline-change="onChange" />
      </div>
    </div>

    <DiffViewer v-model="showDiff" :local-content="content" :remote-content="conflict.remoteVersion"
      :conflict-info="conflict.conflictInfo" @resolve="onResolve" />

    <ExportPanel
      v-model="showExport"
      :bid-id="route.params.id"
      :bid-name="bidName"
      :html-content="content"
      :word-count="wordCount"
      :placeholders="placeholderList"
      :assets="[]"
      @export="onExport"
    />

    <el-dialog
      v-model="addSectionDialogVisible"
      title="添加章节"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="addSectionForm" label-width="100px">
        <el-form-item label="章节名称" required>
          <el-input v-model="addSectionForm.chapterName" placeholder="请输入章节名称" />
        </el-form-item>
        <el-form-item label="章节顺序">
          <el-input-number v-model="addSectionForm.chapterOrder" :min="1" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addSectionDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="addSectionLoading" @click="confirmAddSection">
          创建
        </el-button>
      </template>
    </el-dialog>
    <!-- AI 生成目录确认弹窗 -->
    <el-dialog
      title="AI 生成目录"
      v-model="outlineDialogVisible"
      width="700px"
      :close-on-click-modal="false"
    >
      <div v-if="outlineLoading" class="outline-loading">
        <el-skeleton :rows="6" animated />
        <p class="loading-text">正在根据招标文件智能生成目录...</p>
      </div>
      
      <div v-else-if="outlineError" class="outline-error">
        <el-alert :title="outlineError" type="error" show-icon />
        <el-button @click="generateOutline" style="margin-top: 16px;">重新生成</el-button>
      </div>
      
      <div v-else class="outline-content">
        <p class="outline-tip">请确认或调整以下目录结构，确认后将按此目录逐个生成章节内容：</p>
        
        <el-table :data="outlineChapters" style="width: 100%" size="small">
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column label="章节名称" min-width="200">
            <template #default="{ row, $index }">
              <el-input v-model="row.name" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="章节说明" min-width="250">
            <template #default="{ row, $index }">
              <el-input v-model="row.description" size="small" type="textarea" :rows="1" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ $index }">
              <el-button type="danger" size="small" text @click="removeChapter($index)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <el-button type="primary" text @click="addChapter" style="margin-top: 12px;">
          <el-icon><Plus /></el-icon> 添加章节
        </el-button>
      </div>
      
      <template #footer>
        <el-button @click="outlineDialogVisible = false">取消</el-button>
        <el-button v-if="!outlineLoading && !outlineError" type="primary" @click="confirmOutline">
          确认生成
        </el-button>
      </template>
    </el-dialog>

    <!-- AI 章节生成进度弹窗 -->
    <el-dialog
      title="AI 生成进度"
      v-model="generateDialogVisible"
      width="500px"
      :close-on-click-modal="false"
      :show-close="!generating"
    >
      <div class="generate-progress">
        <el-progress :percentage="generateProgress" :status="generateStatus" />
        <p class="progress-text">{{ currentChapter }}</p>
        <p class="progress-detail" v-if="generating">正在生成中，请耐心等待...</p>
        <p class="progress-detail success" v-else-if="generateStatus === 'success'">全部章节生成完成！</p>
        <p class="progress-detail error" v-else-if="generateStatus === 'exception'">生成失败，请重试</p>
      </div>
      <template #footer>
        <el-button @click="generateDialogVisible = false" :disabled="generating">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft, CircleCheck, Refresh, MagicStick, Download, Document, Plus
} from '@element-plus/icons-vue'

import RichEditor from './components/RichEditor.vue'
import DiffViewer from './components/DiffViewer.vue'
import ExportPanel from '@/components/ExportPanel/index.vue'
import { useOutline } from './composables/useOutline.js'
import { usePlaceholder } from './composables/usePlaceholder.js'
import { useConflict } from './composables/useConflict.js'
import { useAutoSave } from '@/composables/useAutoSave.js'
import { 
  getProjectContents, 
  createProjectContent,
  saveBidProjectContent
} from '@/api/bidProject.js'
import { 
  generateCatalog, 
  getCatalogResult, 
  generateChaptersByCatalog,
  generateAllChapters, 
  getGenerationStatus 
} from '@/api/aiGeneration.js'
import { Loading } from '@element-plus/icons-vue'

// 获取 token 的辅助函数
const getToken = () => {
  return localStorage.getItem('token') || ''
}

const route = useRoute()
const router = useRouter()
const bidId = route.params.id
const bidName = ref('未命名标书')
const content = ref('')
const checking = ref(false)
const showDiff = ref(false)
const showExport = ref(false)
const generating = ref(false)
const generationTaskId = ref(null)
let generationPollTimer = null
const generationProgress = ref(0)
const generationCurrentChapter = ref('')
const generationMessage = ref('')
// ========== 目录确认相关 ==========
const outlineDialogVisible = ref(false)
const outlineLoading = ref(false)
const outlineError = ref('')
const outlineChapters = ref([])
const outlineTaskId = ref(null)
// ========== 生成进度相关 ==========
const generateDialogVisible = ref(false)
const generateProgress = ref(0)
const generateStatus = ref('')
const currentChapter = ref('')
const generateTaskId = ref(null)

const editorRef = ref(null)
const { outline, parseOutline } = useOutline(content)
const { scan } = usePlaceholder()
const conflict = useConflict(bidId)

const sectionsList = ref([])
const activeOutlineId = ref('')
const currentSection = computed(() => {
  if (!route.query.sectionId) return null
  return sectionsList.value.find(s => String(s.id) === String(route.query.sectionId))
})

const addSectionDialogVisible = ref(false)
const addSectionLoading = ref(false)
const addSectionForm = ref({
  chapterName: '',
  chapterOrder: 1
})

const placeholders = computed(() => scan(content.value))
const wordCount = computed(() => {
  const text = content.value.replace(/<[^>]+>/g, '').replace(/\s/g, '')
  return text.length
})

const placeholderList = computed(() => {
  const registry = scan(content.value)
  return registry.map(p => ({
    key: p.key,
    label: p.label,
    filled: false,
    value: ''
  }))
})

const loadSections = async () => {
  try {
    const res = await getProjectContents(bidId)
    if (res.code === 200) {
      sectionsList.value = res.data || []
      buildOutlineFromSections()
    }
  } catch (error) {
    console.error('加载章节失败:', error)
  }
}

const handleAIGenerate = () => {
  // 打开目录生成弹窗
  outlineDialogVisible.value = true
  outlineLoading.value = true
  outlineError.value = ''
  outlineChapters.value = []
  
  // 调用生成目录接口
  generateOutline()
}

const generateOutline = async () => {
  outlineLoading.value = true
  outlineError.value = ''
  
  try {
    const token = getToken()
    const res = await generateCatalog(bidId, token)
    outlineTaskId.value = res.data.taskId
    
    // 轮询目录生成状态
    pollOutlineStatus(res.data.taskId)
  } catch (error) {
    outlineLoading.value = false
    outlineError.value = error.message || '生成目录失败'
    ElMessage.error('生成目录失败: ' + error.message)
  }
}

const pollOutlineStatus = async (taskId) => {
  const poll = async () => {
    try {
      const res = await getCatalogResult(taskId)
      const task = res.data
      
      if (task.status === 'COMPLETED') {
        outlineLoading.value = false
        // 解析目录
        if (task.catalog) {
          outlineChapters.value = task.catalog.map((item, index) => ({
            name: item.title || item.name || `章节${index + 1}`,
            description: item.description || ''
          }))
        }
        ElMessage.success('目录生成完成，请确认')
        return
      } else if (task.status === 'FAILED') {
        outlineLoading.value = false
        outlineError.value = task.error || '目录生成失败'
        ElMessage.error('目录生成失败: ' + task.error)
        return
      }
      
      // 继续轮询
      setTimeout(() => poll(), 2000)
    } catch (error) {
      outlineLoading.value = false
      outlineError.value = '查询目录状态失败'
      ElMessage.error('查询目录状态失败')
    }
  }
  
  poll()
}

// ========== 目录操作 ==========
const addChapter = () => {
  outlineChapters.value.push({
    name: '',
    description: ''
  })
}

const removeChapter = (index) => {
  outlineChapters.value.splice(index, 1)
}

// ========== 确认目录并开始生成 ==========
const confirmOutline = async () => {
  // 验证
  for (let i = 0; i < outlineChapters.value.length; i++) {
    if (!outlineChapters.value[i].name.trim()) {
      ElMessage.warning(`第 ${i + 1} 个章节名称不能为空`)
      return
    }
  }
  
  outlineDialogVisible.value = false
  generateDialogVisible.value = true
  generating.value = true
  generateProgress.value = 0
  generateStatus.value = ''
  currentChapter.value = '准备生成...'
  
  try {
    const token = getToken()
    const catalog = outlineChapters.value.map(c => c.name.trim())
    const res = await generateChaptersByCatalog(bidId, catalog, token)
    generateTaskId.value = res.data.taskId
    
    // 开始轮询生成进度
    pollGenerationStatus(res.data.taskId)
  } catch (error) {
    generating.value = false
    generateStatus.value = 'exception'
    ElMessage.error('启动生成失败: ' + error.message)
  }
}

// ========== 轮询生成进度 ==========
const pollGenerationStatus = async (taskId) => {
  const poll = async () => {
    try {
      const res = await getGenerationStatus(taskId)
      const task = res.data
      
      generateProgress.value = task.progress || 0
      currentChapter.value = task.currentChapter || '生成中...'
      
      if (task.status === 'COMPLETED') {
        generating.value = false
        generateStatus.value = 'success'
        generateProgress.value = 100
        ElMessage.success('全部章节生成完成！')
        // 刷新章节列表
        await loadSections()
        buildOutlineFromSections()
        return
      } else if (task.status === 'FAILED') {
        generating.value = false
        generateStatus.value = 'exception'
        ElMessage.error('生成失败: ' + task.errorMessage)
        return
      }
      
      // 继续轮询
      setTimeout(() => poll(), 3000)
    } catch (error) {
      generating.value = false
      generateStatus.value = 'exception'
      ElMessage.error('查询生成状态失败')
    }
  }
  
  poll()
}

const loadProject = async () => {
  try {
    const res = await request.get(`/api/bid-project/${bidId}`)
    project.value = res.data
    
    // 加载章节
    const contentRes = await request.get(`/api/bid-project/${bidId}/contents`)
    chapters.value = contentRes.data || []
    
    // 加载版本历史
    await loadVersions()
  } catch (error) {
    ElMessage.error('加载项目失败')
  }
}

// 轮询生成状态（旧的一键生成方式，保留）
const startGenerationPolling = (taskId) => {
  let pollCount = 0
  const maxPolls = 180

  generationPollTimer = setInterval(async () => {
    pollCount++
    
    if (pollCount > maxPolls) {
      clearInterval(generationPollTimer)
      generating.value = false
      generationMessage.value = '生成任务超时'
      ElMessage.warning('生成任务超时，请稍后手动刷新查看结果')
      return
    }

    try {
      const res = await getGenerationStatus(taskId)
      const task = res.data
      
      const status = task.status?.toUpperCase()
      generationProgress.value = task.progress || 0
      generationCurrentChapter.value = task.currentChapter || ''
      
      if (status === 'COMPLETED') {
        clearInterval(generationPollTimer)
        generating.value = false
        generationProgress.value = 100
        generationMessage.value = '生成完成'
        ElMessage.success('标书全部章节生成完成！')
        await loadSections()
        buildOutlineFromSections()
      } else if (status === 'FAILED') {
        clearInterval(generationPollTimer)
        generating.value = false
        generationMessage.value = '生成失败'
        ElMessage.error('生成失败：' + (task.errorMessage || '未知错误'))
      } else {
        // 生成中
        if (generationCurrentChapter.value) {
          generationMessage.value = `正在生成：${generationCurrentChapter.value}（${generationProgress.value}%）`
        } else {
          generationMessage.value = `正在生成中...（${generationProgress.value}%）`
        }
      }
    } catch (error) {
      console.error('轮询状态失败:', error)
    }
  }, 10000)
}

// 组件卸载时清理定时器
onBeforeUnmount(() => {
  if (generationPollTimer) {
    clearInterval(generationPollTimer)
  }
})



const buildOutlineFromSections = () => {
  const newOutline = []
  sectionsList.value.forEach((section, index) => {
    newOutline.push({
      id: `section-${section.id}`,
      text: section.chapterName || `章节 ${index + 1}`,
      level: 0,
      isSection: true,
      sectionId: section.id
    })

    if (section.content) {
      const parser = new DOMParser()
      const doc = parser.parseFromString(section.content, 'text/html')
      const headings = doc.querySelectorAll('h1, h2, h3')
      headings.forEach(h => {
        const level = parseInt(h.tagName[1]) - 1
        newOutline.push({
          id: `heading-${section.id}-${h.textContent.trim()}`,
          text: h.textContent.trim(),
          level: level + 1,
          isSection: false,
          sectionId: section.id
        })
      })
    }
  })

  if (newOutline.length === 0) {
    content.value = defaultTemplate(bidName.value)
    parseOutline(content.value)
  } else {
    const fullContent = sectionsList.value.map(s => {
      const title = `<h1>${s.chapterName || '未命名章节'}</h1>`
      const body = s.content || '<p>（暂无内容）</p>'
      return title + body
    }).join('\n')
    content.value = fullContent
    parseOutline(content.value)
  }
}

onMounted(() => {
  const bids = JSON.parse(localStorage.getItem('bidList') || '[]')
  const bid = bids.find(b => String(b.id) === String(bidId))
  if (bid) bidName.value = bid.name || '未命名标书'

  loadSections().then(() => {
    const sectionId = route.query.sectionId
    if (sectionId) {
      nextTick(() => {
        const section = sectionsList.value.find(s => String(s.id) === String(sectionId))
        if (section) {
          activeOutlineId.value = `section-${sectionId}`
          scrollToSection(sectionId)
        }
      })
    }
  })
})

const scrollToSection = (sectionId) => {
  const editor = editorRef.value?.$el?.querySelector('.content')
  if (!editor) return
  const section = sectionsList.value.find(s => String(s.id) === String(sectionId))
  if (!section) return
  const headings = editor.querySelectorAll('h1')
  for (const h of headings) {
    if (h.textContent.trim() === section.chapterName) {
      h.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
  }
}

const defaultTemplate = (name) => `
<h1>一、投标函</h1>
<p>致：<strong>{{company_name}}</strong></p>
<p>我方已仔细研究了 <strong>{{project_name}}</strong> 招标文件，愿意以人民币 <strong>{{bid_amount}}</strong> 元承包该项目。</p>
<h1>二、法定代表人身份证明</h1>
<p>单位名称：{{company_name}}</p>
<p>姓名：{{legal_representative}}  职务：____  电话：{{contact_phone}}</p>
<h1>三、施工组织设计</h1>
<h2>3.1 工程概况</h2>
<p>本工程为 {{project_name}}，计划工期 {{project_duration}}。</p>
<h2>3.2 质量目标</h2>
<p>质量目标：{{quality_standard}}。</p>
<h1>四、资格审查资料</h1>
<p>（关联资质、业绩、证书等资产）</p>
`.trim()

const onChange = (html) => {
  parseOutline(html)
}

const onOutlineClick = (item) => {
  activeOutlineId.value = item.id
  if (item.isSection) {
    scrollToSection(item.sectionId)
  } else {
    const editor = editorRef.value?.$el?.querySelector('.content')
    if (!editor) return
    const headings = editor.querySelectorAll('h1,h2,h3')
    for (const h of headings) {
      if (h.textContent.trim() === item.text) {
        h.scrollIntoView({ behavior: 'smooth', block: 'center' })
        return
      }
    }
  }
}

const jumpPlaceholder = (key) => {
  const editor = editorRef.value?.$el?.querySelector('.content')
  if (!editor) return
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, null, false)
  let node
  while ((node = walker.nextNode())) {
    const idx = node.textContent.indexOf(`{{${key}}}`)
    if (idx !== -1) {
      const r = document.createRange()
      r.setStart(node, idx)
      r.setEnd(node, idx + `{{${key}}}`.length)
      const s = window.getSelection()
      s.removeAllRanges()
      s.addRange(r)
      editor.focus()
      const rect = r.getBoundingClientRect()
      editor.scrollTop += rect.top - editor.getBoundingClientRect().top - 80
      break
    }
  }
}

const handleBack = () => {
  if (route.query.from === 'bid') {
    router.push(`/bid/edit/${bidId}`)
  } else {
    router.back()
  }
}

const handleAddSection = () => {
  const maxOrder = sectionsList.value.length > 0 
    ? Math.max(...sectionsList.value.map(c => c.chapterOrder || 0))
    : 0
  addSectionForm.value = {
    chapterName: '',
    chapterOrder: maxOrder + 1
  }
  addSectionDialogVisible.value = true
}

const confirmAddSection = async () => {
  if (!addSectionForm.value.chapterName.trim()) {
    ElMessage.warning('请输入章节名称')
    return
  }

  addSectionLoading.value = true
  try {
    const res = await createProjectContent(bidId, {
      chapterName: addSectionForm.value.chapterName,
      chapterOrder: addSectionForm.value.chapterOrder,
      content: '',
      contentType: 'html'
    })

    if (res.code === 200) {
      ElMessage.success('章节创建成功')
      addSectionDialogVisible.value = false
      await loadSections()
      buildOutlineFromSections()
    } else {
      ElMessage.error(res.message || '创建失败')
    }
  } catch (error) {
    console.error('创建章节失败:', error)
    ElMessage.error('创建失败：' + (error.response?.data?.message || error.message))
  } finally {
    addSectionLoading.value = false
  }
}

const splitContentByH1 = (html) => {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  const body = doc.body
  const sections = []
  let currentSection = null

  const processNode = (node) => {
    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'H1') {
      if (currentSection) {
        sections.push(currentSection)
      }
      currentSection = {
        title: node.textContent.trim(),
        content: '',
        order: sections.length + 1
      }
    } else if (currentSection) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        currentSection.content += node.outerHTML
      } else if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        currentSection.content += node.textContent
      }
    }
  }

  body.childNodes.forEach(processNode)
  if (currentSection) {
    sections.push(currentSection)
  }

  return sections
}

const saveSectionsToBackend = async (htmlContent) => {
  if (!sectionsList.value || sectionsList.value.length === 0) {
    throw new Error('章节列表为空，无法保存')
  }

  const sections = splitContentByH1(htmlContent)
  if (sections.length === 0) {
    throw new Error('未检测到 H1 章节标题，无法保存')
  }

  if (sections.length !== sectionsList.value.length) {
    console.warn(`章节数量不匹配：编辑器 ${sections.length} 个，后端 ${sectionsList.value.length} 个`)
  }

  const savePromises = sections.map(async (section, index) => {
    const existingSection = sectionsList.value[index]
    
    if (!existingSection) {
      console.warn(`第 ${index + 1} 个章节在后端不存在，跳过保存`)
      return null
    }

    return saveBidProjectContent(bidId, existingSection.id, {
      content: section.content,
      contentType: 'html',
      sourceType: 'manual',
      placeholderId: existingSection.placeholderId || null,
      placeholderKey: existingSection.placeholderKey || null
    })
  })

  const results = await Promise.allSettled(savePromises)
  
  const failures = results.filter(r => r.status === 'rejected')
  if (failures.length > 0) {
    console.error('部分章节保存失败:', failures)
    throw new Error(`${failures.length}/${sections.length} 个章节保存失败`)
  }

  return results
}

const { status: saveStatus, lastSaved, saveNow, restoreDraft } = useAutoSave(
  content,
  async (data) => {
    localStorage.setItem(`editor_content_${bidId}`, data)

    const bids = JSON.parse(localStorage.getItem('bidList') || '[]')
    const idx = bids.findIndex(b => String(b.id) === String(bidId))
    if (idx > -1) {
      bids[idx].contentPreview = data.replace(/<<[^>]+>/g, '').slice(0, 120)
      bids[idx].updateTime = new Date().toISOString()
      localStorage.setItem('bidList', JSON.stringify(bids))
    }

    conflict.broadcast(data, '当前用户')
    
    try {
      await saveSectionsToBackend(data)
    } catch (error) {
      console.error('自动保存到后端失败:', error)
      throw error
    }
  },
  {
    interval: 30000,
    debounce: 2000,
    key: `autosave_draft_${bidId}`
  }
)

onMounted(() => {
  const draft = restoreDraft()
  if (draft && !localStorage.getItem(`editor_content_${bidId}`)) {
    ElMessageBox.confirm(
      `检测到 ${draft.timestamp.toLocaleString()} 的自动保存草稿，是否恢复？`,
      '恢复草稿',
      {
        confirmButtonText: '恢复草稿',
        cancelButtonText: '使用已保存版本',
        type: 'warning'
      }
    ).then(() => {
      content.value = draft.data
      editorRef.value?.setHtml(draft.data)
      ElMessage.success('草稿已恢复')
    }).catch(() => {
      localStorage.removeItem(`autosave_draft_${bidId}`)
    })
  }
})

const handleSave = async () => {
  try {
    await saveNow()
    ElMessage.success('正文保存成功')
  } catch (error) {
    ElMessage.error('保存失败：' + (error.message || '请稍后重试'))
    console.error('保存失败:', error)
  }
}

const checkConflict = () => {
  checking.value = true
  setTimeout(() => {
    if (conflict.checkRemote()) {
      showDiff.value = true
      ElMessage.warning('检测到冲突，请处理')
    } else {
      ElMessage.success('当前版本最新，无冲突')
    }
    checking.value = false
  }, 500)
}

const onResolve = (strategy, merged) => {
  if (strategy === 'remote') {
    content.value = conflict.remoteVersion.value
    editorRef.value?.setHtml(content.value)
    ElMessage.success('已接受远程版本')
  } else if (strategy === 'merge') {
    content.value = merged
    editorRef.value?.setHtml(merged)
    handleSave()
    ElMessage.success('已合并并保存')
  } else {
    handleSave()
    ElMessage.success('已保留本地并覆盖')
  }
}

const onExport = ({ format, filename }) => {
  console.log('已导出:', format, filename)
}
</script>

<style scoped lang="scss">
.editor-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f0f2f5;

  .editor-header {
    height: 56px;
    background: #fff;
    border-bottom: 1px solid #e4e7ed;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    flex-shrink: 0;

    .title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
    }

    .header-right {
      display: flex;
      gap: 12px;
    }
  }

  .editor-body {
    flex: 1;
    display: flex;
    overflow: hidden;

    .sidebar-left {
      width: 260px;
      background: #fff;
      border-right: 1px solid #e4e7ed;
      display: flex;
      flex-direction: column;
      flex-shrink: 0;

      .outline-panel {
        display: flex;
        flex-direction: column;
        overflow: hidden;

        .panel-title {
          padding: 12px 16px;
          font-weight: 600;
          font-size: 14px;
          border-bottom: 1px solid #e4e7ed;
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f5f7fa;
        }

        .panel-body {
          flex: 1;
          padding: 8px;

          .outline-list {
            .outline-item {
              padding: 8px 12px;
              border-radius: 4px;
              cursor: pointer;
              font-size: 13px;
              color: #606266;
              transition: all 0.2s;
              margin-bottom: 2px;

              &:hover {
                background: #f5f7fa;
                color: #409eff;
              }

              &.is-active {
                background: #ecf5ff;
                color: #409eff;
                font-weight: 500;
              }

              &.is-section {
                font-weight: 600;
                color: #303133;
              }
            }
          }
        }
      }

      .placeholder-panel {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow: hidden;

        .panel-title {
          padding: 12px 16px;
          font-weight: 600;
          font-size: 14px;
          border-bottom: 1px solid #e4e7ed;
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f5f7fa;
        }

        .panel-body {
          flex: 1;
          padding: 8px;

          .ph-list {
            .ph-item {
              display: flex;
              align-items: center;
              gap: 8px;
              padding: 10px;
              border-radius: 6px;
              cursor: pointer;
              margin-bottom: 6px;
              transition: all .2s;
              border: 1px solid transparent;

              &:hover {
                background: #f5f7fa;
                border-color: #e4e7ed;
              }

              .dot {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                flex-shrink: 0;
              }

              .ph-meta {
                flex: 1;
                min-width: 0;

                .ph-name {
                  font-size: 13px;
                  font-weight: 500;
                  color: #303133;
                }

                .ph-ex {
                  font-size: 11px;
                  color: #909399;
                  margin-top: 2px;
                }
              }
            }
          }
        }
      }

      .sidebar-footer {
        padding: 12px 16px;
        border-top: 1px solid #e4e7ed;
        background: #f5f7fa;

        .el-button {
          width: 100%;
        }
      }
    }

    .editor-main {
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
  }
}
.generation-progress {
  position: fixed;
  top: 60px;
  left: 50%;
  transform: translateX(-50%);
  width: 400px;
  background: #fff;
  padding: 16px 20px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  z-index: 2000;
  
  .progress-text {
    display: block;
    margin-top: 8px;
    font-size: 13px;
    color: #606266;
    text-align: center;
  }
}
.outline-loading {
  padding: 20px;
  text-align: center;
}

.outline-loading .loading-text {
  margin-top: 16px;
  color: #606266;
}

.outline-error {
  padding: 20px;
  text-align: center;
}

.outline-tip {
  margin-bottom: 16px;
  color: #606266;
  font-size: 14px;
}

.generate-progress {
  padding: 20px;
  text-align: center;
}

.progress-text {
  margin-top: 16px;
  font-size: 16px;
  font-weight: 500;
}

.progress-detail {
  margin-top: 8px;
  color: #909399;
  font-size: 13px;
}

.progress-detail.success {
  color: #67C23A;
}

.progress-detail.error {
  color: #F56C6C;
}

</style>
