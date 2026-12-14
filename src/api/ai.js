import request from '@/utils/request.js'

export const aiApi = {
  // 创建生成任务
  createTask: (data) => request.post('/api/ai/generate', data),
  
  // 执行生成
  execute: (taskId) => request.post(`/api/ai/generate/${taskId}`),
  
  // 获取结果
  getResult: (taskId) => request.get(`/api/ai/result/${taskId}`),
  
  // 提交反馈
  feedback: (data) => request.post('/api/ai/feedback', data),
  
  // 保存生成内容到标书
  saveToBid: (data) => request.post('/api/ai/save', data)
}