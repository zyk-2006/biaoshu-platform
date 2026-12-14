/**
 * SSE 流式连接管理器
 * 支持：自动重连、心跳检测、多事件类型、中断取消
 */
export class SSEConnection {
  constructor(url, options = {}) {
    this.url = url
    this.options = {
      headers: {},
      body: null,
      method: 'POST',
      maxRetries: 3,
      retryDelay: 2000,
      heartbeatInterval: 30000,
      ...options
    }
    
    this.eventSource = null
    this.retryCount = 0
    this.heartbeatTimer = null
    this.listeners = new Map()
    this.isConnected = false
    this.isCancelled = false
    this.abortController = new AbortController()
  }

  /**
   * 建立 SSE 连接（使用 fetch + ReadableStream 兼容更多场景）
   */
  connect() {
    if (this.isCancelled) return Promise.reject(new Error('连接已取消'))

    return new Promise((resolve, reject) => {
      const fetchOptions = {
        method: this.options.method,
        headers: {
          'Accept': 'text/event-stream',
          'Cache-Control': 'no-cache',
          ...this.options.headers
        },
        body: this.options.body ? JSON.stringify(this.options.body) : null,
        signal: this.abortController.signal
      }

      fetch(this.url, fetchOptions)
        .then(response => {
          if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`)
          if (!response.headers.get('content-type')?.includes('text/event-stream')) {
            throw new Error('响应不是 SSE 流')
          }

          this.isConnected = true
          this.retryCount = 0
          this.emit('connected', { timestamp: Date.now() })
          this.startHeartbeat()

          const reader = response.body.getReader()
          const decoder = new TextDecoder()
          let buffer = ''

          const read = () => {
            if (this.isCancelled) { reader.cancel(); return }
            
            reader.read().then(({ done, value }) => {
              if (done) {
                this.emit('end', { timestamp: Date.now() })
                this.cleanup()
                return
              }

              buffer += decoder.decode(value, { stream: true })
              const lines = buffer.split('\n')
              buffer = lines.pop() || ''

              lines.forEach(line => this.parseLine(line.trim()))
              read()
            }).catch(err => {
              if (this.isCancelled) return
              this.handleError(err)
            })
          }

          read()
          resolve()
        })
        .catch(err => {
          if (this.isCancelled) return
          this.handleError(err)
          reject(err)
        })
    })
  }

  parseLine(line) {
    if (!line || line.startsWith(':')) return // 心跳注释行

    if (line.startsWith('event:')) {
      this.currentEvent = line.slice(6).trim()
      return
    }
    if (line.startsWith('data:')) {
      const data = line.slice(5).trim()
      const eventType = this.currentEvent || 'message'
      
      try {
        const parsed = JSON.parse(data)
        this.emit(eventType, parsed)
      } catch {
        this.emit(eventType, { raw: data })
      }
      this.currentEvent = null
    }
  }

  handleError(error) {
    console.error('[SSE] 连接错误:', error)
    this.emit('error', { message: error.message, timestamp: Date.now() })

    if (this.retryCount < this.options.maxRetries && !this.isCancelled) {
      this.retryCount++
      this.emit('reconnecting', { attempt: this.retryCount, delay: this.options.retryDelay })
      setTimeout(() => this.connect(), this.options.retryDelay)
    } else {
      this.emit('failed', { message: '重连次数耗尽', timestamp: Date.now() })
      this.cleanup()
    }
  }

  startHeartbeat() {
    this.heartbeatTimer = setInterval(() => {
      if (!this.isConnected) this.cleanup()
    }, this.options.heartbeatInterval)
  }

  on(event, handler) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set())
    this.listeners.get(event).add(handler)
    return () => this.off(event, handler)
  }

  off(event, handler) {
    this.listeners.get(event)?.delete(handler)
  }

  emit(event, data) {
    this.listeners.get(event)?.forEach(handler => {
      try { handler(data) } catch (err) { console.error(err) }
    })
  }

  cancel() {
    this.isCancelled = true
    this.abortController.abort()
    this.cleanup()
    this.emit('cancelled', { timestamp: Date.now() })
  }

  cleanup() {
    this.isConnected = false
    if (this.heartbeatTimer) { clearInterval(this.heartbeatTimer); this.heartbeatTimer = null }
    this.listeners.clear()
  }
}

/**
 * 便捷函数：创建 SSE 连接并自动管理思考节点状态
 */
export function createAIStream(url, body, onStatusChange) {
  const conn = new SSEConnection(url, {
    headers: { 'Content-Type': 'application/json' },
    body
  })

  // 内置思考节点状态机
  const thinkingNodes = [
    { id: 'retrieve', text: '检索项目库中', icon: 'Search', duration: 2000 },
    { id: 'analyze', text: '分析招标文件结构', icon: 'DocumentChecked', duration: 3000 },
    { id: 'outline', text: '生成标书大纲', icon: 'List', duration: 2500 },
    { id: 'write', text: '撰写技术方案正文', icon: 'EditPen', duration: 8000 },
    { id: 'optimize', text: '优化排版与格式', icon: 'MagicStick', duration: 2000 },
    { id: 'verify', text: '校验资质匹配度', icon: 'CircleCheck', duration: 1500 }
  ]

  let currentNodeIndex = -1
  let progress = 0

  conn.on('thinking', (data) => {
    const node = thinkingNodes.find(n => n.id === data.nodeId)
    if (node) {
      currentNodeIndex = thinkingNodes.indexOf(node)
      progress = Math.min(95, ((currentNodeIndex + 1) / thinkingNodes.length) * 100)
      onStatusChange?.({
        type: 'thinking',
        node: { ...node, detail: data.detail },
        progress,
        nodes: thinkingNodes.map((n, i) => ({
          ...n,
          status: i < currentNodeIndex ? 'completed' : i === currentNodeIndex ? 'active' : 'pending'
        }))
      })
    }
  })

  conn.on('content', (data) => {
    onStatusChange?.({
      type: 'content',
      chunk: data.chunk,
      progress: Math.min(99, progress + 1)
    })
  })

  conn.on('complete', (data) => {
    onStatusChange?.({
      type: 'complete',
      result: data,
      progress: 100,
      nodes: thinkingNodes.map(n => ({ ...n, status: 'completed' }))
    })
  })

  conn.on('error', (data) => {
    onStatusChange?.({ type: 'error', message: data.message, progress })
  })

  conn.on('failed', (data) => {
    onStatusChange?.({ type: 'failed', message: data.message, progress })
  })

  return conn
}