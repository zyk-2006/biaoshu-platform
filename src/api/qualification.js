import request from '@/utils/request.js'

const API_BASE = '/qualification'

// ========== 企业资质 ==========

export const createCompanyQualification = (data, file) => {
  const formData = new FormData()
  formData.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }))
  if (file) {
    formData.append('file', file)
  }
  return request({
    url: `${API_BASE}/company`,
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const updateCompanyQualification = (id, data, file) => {
  const formData = new FormData()
  formData.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }))
  if (file) {
    formData.append('file', file)
  }
  return request({
    url: `${API_BASE}/company/${id}`,
    method: 'put',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const deleteCompanyQualification = (id) => {
  return request({
    url: `${API_BASE}/company/${id}`,
    method: 'delete'
  })
}

export const getCompanyQualification = (id) => {
  return request({
    url: `${API_BASE}/company/${id}`,
    method: 'get'
  })
}

export const listCompanyQualifications = () => {
  return request({
    url: `${API_BASE}/company/list`,
    method: 'get'
  })
}

export const listCompanyQualificationsByType = (type) => {
  return request({
    url: `${API_BASE}/company/list-by-type`,
    method: 'get',
    params: { type }
  })
}

export const listCompanyQualificationsByStatus = (status) => {
  return request({
    url: `${API_BASE}/company/list-by-status`,
    method: 'get',
    params: { status }
  })
}

// ========== 人员资质 ==========

export const createPersonnelQualification = (data, file) => {
  const formData = new FormData()
  formData.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }))
  if (file) {
    formData.append('file', file)
  }
  return request({
    url: `${API_BASE}/personnel`,
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const updatePersonnelQualification = (id, data, file) => {
  const formData = new FormData()
  formData.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }))
  if (file) {
    formData.append('file', file)
  }
  return request({
    url: `${API_BASE}/personnel/${id}`,
    method: 'put',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const deletePersonnelQualification = (id) => {
  return request({
    url: `${API_BASE}/personnel/${id}`,
    method: 'delete'
  })
}

export const getPersonnelQualification = (id) => {
  return request({
    url: `${API_BASE}/personnel/${id}`,
    method: 'get'
  })
}

export const listPersonnelQualifications = () => {
  return request({
    url: `${API_BASE}/personnel/list`,
    method: 'get'
  })
}

export const listPersonnelQualificationsByType = (type) => {
  return request({
    url: `${API_BASE}/personnel/list-by-type`,
    method: 'get',
    params: { type }
  })
}

export const listPersonnelQualificationsByStatus = (status) => {
  return request({
    url: `${API_BASE}/personnel/list-by-status`,
    method: 'get',
    params: { status }
  })
}
// ========== 统一资产查询（资产调度器用）==========

export const listAllAssets = () => {
  return request({
    url: `${API_BASE}/all`,
    method: 'get'
  })
}

// ========== 标书-资质关联 ==========

export const saveBidQualifications = (bidId, assets) => {
  return request({
    url: `${API_BASE}/bid/${bidId}`,
    method: 'post',
    data: assets
  })
}

export const listBidQualifications = (bidId) => {
  return request({
    url: `${API_BASE}/bid/${bidId}`,
    method: 'get'
  })
}

export const deleteBidQualifications = (bidId) => {
  return request({
    url: `${API_BASE}/bid/${bidId}`,
    method: 'delete'
  })
}