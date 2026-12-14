import request from '@/utils/request'

export const getPerformanceList = () => {
  return request.get('/performance')
}

export const getPerformanceById = (id) => {
  return request.get(`/performance/${id}`)
}

export const createPerformance = (data) => {
  return request.post('/performance', data)
}

export const updatePerformance = (id, data) => {
  return request.put(`/performance/${id}`, data)
}

export const deletePerformance = (id) => {
  return request.delete(`/performance/${id}`)
}

export const uploadPerformanceMaterial = (id, file) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post(`/performance/${id}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}