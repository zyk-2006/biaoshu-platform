/**
 * 创建 SSE 连接
 * @param {string} taskId - 任务ID
 * @param {Object} callbacks - 回调函数 { onProgress, onContent, onComplete, onError }
 */
export function createSSEConnection(taskId, callbacks) {
  const eventSource = new EventSource(`/api/sse/subscribe/${taskId}`)
  
  eventSource.addEventListener('progress', (e) => {
    const data = JSON.parse(e.data)
    callbacks.onProgress?.(data)
  })
  
  eventSource.addEventListener('content', (e) => {
    callbacks.onContent?.(e.data)
  })
  
  eventSource.addEventListener('complete', (e) => {
    callbacks.onComplete?.(e.data)
    eventSource.close()
  })
  
  eventSource.addEventListener('error', (e) => {
    const data = e.data ? JSON.parse(e.data) : { message: '连接错误' }
    callbacks.onError?.(data)
    eventSource.close()
  })
  
  // 返回控制对象
  return {
    close: () => {
      eventSource.close()
      // 可选：调用后端取消订阅
      fetch(`/api/sse/unsubscribe/${taskId}`, { method: 'POST' })
    }
  }
}