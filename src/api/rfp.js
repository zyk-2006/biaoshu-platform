import request from '@/utils/request'

const API_BASE = '/tender'

export const rfpApi = {
  // 上传招标文件
  upload: (projectId, file) => {
    const formData = new FormData()
    formData.append('projectId', projectId)
    formData.append('file', file)
    return request({
      url: `${API_BASE}/upload`,
      method: 'post',
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 300000  // 5 分钟
    })
  },

  // 解析招标文件
  parse: (tenderDocId) => {
    return request({
      url: `${API_BASE}/parse/${tenderDocId}`,
      method: 'post',
      timeout: 300000  // 5 分钟
    })
  },

  // 获取解析结果
  getResult: (tenderDocId) => {
    return request({
      url: `${API_BASE}/analysis/${tenderDocId}`,
      method: 'get',
      timeout: 30000
    })
  },

  // 关联项目
  linkProject: (projectId, tenderDocId, analysisId) => {
    return request({
      url: `${API_BASE}/link-project`,
      method: 'post',
      params: { projectId, tenderDocId, analysisId },
      timeout: 30000
    })
  }
  ,
  // 获取状态
  getStatus: (tenderDocId) => {
    return request({
      url: `${API_BASE}/status/${tenderDocId}`,
      method: 'get',
      timeout: 10000
    })
  },
   updateAnalysis: (analysisId, data) => {
    return request({
      url: `${API_BASE}/analysis/${analysisId}`,
      method: 'put',
      data,
      timeout: 30000
    })
  }
}

