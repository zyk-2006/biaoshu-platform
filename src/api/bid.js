import request from '@/utils/request.js'

export const bidApi = {
  // 创建项目
  create: (data) => request.post('/api/bid-project', data),
  
  // 更新项目
  update: (id, data) => request.put(`/api/bid-project/${id}`, data),
  
  // 删除项目
  delete: (id) => request.delete(`/api/bid-project/${id}`),
  
  // 获取详情
  getById: (id) => request.get(`/api/bid-project/${id}`),
  
  // 获取列表
  getList: (params) => request.get('/api/bid-project', { params }),
  
  // 获取统计
  getStatistics: (id) => request.get(`/api/bid-project/${id}/statistics`),
  
  // 保存内容
  saveContent: (id, content) => request.post(`/api/bid-project/${id}/content`, { content }),
  
  // 获取内容
  getContent: (id) => request.get(`/api/bid-project/${id}/content`),

  // 导出Word
  exportWord: (id) => request({
    url: `/bid-project/${id}/export/word`,
    method: 'get',
    responseType: 'blob'
  }),
  
  // 导出PDF
  exportPdf: (id) => request({
    url: `bid-project/${id}/export/pdf`,
    method: 'get',
    responseType: 'blob'
  })
}

