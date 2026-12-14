import request from '@/utils/request.js'

const API_BASE = '/project'

export const createBidProject = (data) => {
  return request({
    url: API_BASE,
    method: 'post',
    data
  })
}

export const getBidProjectList = (params = {}) => {
  return request({
    url: API_BASE,
    method: 'get',
    params: {
      page: params.page || 0,
      size: params.size || 10,
      workspaceId: params.workspaceId,
      status: params.status,
      keyword: params.keyword,
      ...params
    }
  })
}

export const getBidProjectById = (id) => {
  return request({
    url: `${API_BASE}/${id}`,
    method: 'get'
  })
}

export const updateBidProject = (id, data) => {
  return request({
    url: `${API_BASE}/${id}`,
    method: 'put',
    data
  })
}

export const deleteBidProject = (id) => {
  return request({
    url: `${API_BASE}/${id}`,
    method: 'delete'
  })
}

export const getBidProjectStatistics = (id) => {
  return request({
    url: `${API_BASE}/${id}/stats`,
    method: 'get'
  })
}

export const saveBidProjectContent = (projectId, contentId, data) => {
  return request({
    url: `${API_BASE}/${projectId}/content/${contentId}`,
    method: 'post',
    data
  })
}

export const getProjectContents = (id) => {
  return request({
    url: `${API_BASE}/${id}/contents`,
    method: 'get'
  })
}

export const submitProject = (id, remark = '') => {
  return request({
    url: `${API_BASE}/${id}/submit`,
    method: 'post',
    data: { remark }
  })
}

export const approveProject = (id) => {
  return request({
    url: `${API_BASE}/${id}/approve`,
    method: 'post'
  })
}

export const rejectProject = (id, rejectReason = '') => {
  return request({
    url: `${API_BASE}/${id}/reject`,
    method: 'post',
    data: { rejectReason }
  })
}

export const markProjectGenerated = (id) => {
  return request({
    url: `${API_BASE}/${id}/mark-generated`,
    method: 'post'
  })
}

export const createProjectContent = (projectId, data) => {
  return request({
    url: `${API_BASE}/${projectId}/contents`,
    method: 'post',
    data
  })
}

export const deleteProjectContent = (projectId, contentId) => {
  return request({
    url: `${API_BASE}/${projectId}/content/${contentId}`,
    method: 'delete'
  })
}

export const getWorkspaceSummary = (workspaceId) => {
  return request({
    url: `${API_BASE}/stats/summary`,
    method: 'get',
    params: { workspaceId }
  })
}
