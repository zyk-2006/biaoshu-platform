import request from '@/utils/request.js'

export const richTextApi = {
  // 保存富文本
  save: (data) => request.post('/api/rich-text', data),
  
  // 更新
  update: (id, data) => request.put(`/api/rich-text/${id}`, data),
  
  // 获取内容
  getById: (id) => request.get(`/api/rich-text/${id}`),
  
  // 按项目章节获取
  getByProjectChapter: (projectId, chapterId) => 
    request.get(`/api/rich-text/project/${projectId}/chapter/${chapterId}`),
  
  // 获取历史版本
  getHistory: (projectId, chapterId) => 
    request.get(`/api/rich-text/project/${projectId}/chapter/${chapterId}/history`),
  
  // 获取项目所有内容
  getByProject: (projectId) => request.get(`/api/rich-text/project/${projectId}`),
  
  // 删除
  delete: (id) => request.delete(`/api/rich-text/${id}`)
}