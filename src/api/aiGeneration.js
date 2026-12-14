import request from '@/utils/request.js'

const API_BASE = '/ai-generation'

// ========== 原有接口 ==========

/**
 * 一键生成标书全部章节
 */
export function generateAllChapters(projectId, model) {
  return request({
    url: `${API_BASE}/generate-all`,
    method: 'post',
    params: { projectId, model }
  })
}

/**
 * 查询生成任务状态
 */
export function getGenerationStatus(taskId) {
  return request({
    url: `${API_BASE}/status/${taskId}`,
    method: 'get'
  })
}

export function getGeneratedContents(taskId) {
  return request({
    url: `${API_BASE}/contents/${taskId}`,
    method: 'get'
  })
}

export function saveGeneratedContent(taskId) {
  return request({
    url: `${API_BASE}/save/${taskId}`,
    method: 'post'
  })
}

// ========== 新增：目录生成相关接口 ==========

/**
 * 步骤1：生成标书目录
 */
export function generateCatalog(projectId, token) {
  return request({
    url: `${API_BASE}/generate-catalog/${projectId}`,
    method: 'post',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
}

/**
 * 步骤2：确认目录并开始逐个生成章节
 */
export function generateChaptersByCatalog(projectId, catalog, token) {
  return request({
    url: `${API_BASE}/generate-chapters/${projectId}`,
    method: 'post',
    data: { catalog },
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
}

/**
 * 查询目录生成结果（轮询用）
 */
export function getCatalogResult(taskId) {
  return request({
    url: `${API_BASE}/catalog-result/${taskId}`,
    method: 'get'
  })
}