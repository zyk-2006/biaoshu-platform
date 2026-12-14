import { ref, watch, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'

/**
 * 自动保存组合式函数
 * @param {Ref} dataRef - 要监视的数据
 * @param {Function} saveFn - 保存函数，返回 Promise
 * @param {Object} options - 配置
 */
export function useAutoSave(dataRef, saveFn, options = {}) {
  const {
    interval = 30000,        // 自动保存间隔（毫秒）
    debounce = 2000,         // 输入防抖（毫秒）
    maxRetries = 3,          // 失败重试次数
    key = 'autosave_draft'   // localStorage 草稿键名
  } = options

  const status = ref('idle') // idle | saving | saved | error
  const lastSaved = ref(null)
  const error = ref(null)
  const retryCount = ref(0)
  
  let autoTimer = null
  let debounceTimer = null
  let isDirty = false

  // 防抖保存（用户输入时触发）
  const debouncedSave = () => {
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      if (isDirty) performSave()
    }, debounce)
  }

  // 执行保存
  const performSave = async (isManual = false) => {
    if (status.value === 'saving') return
    
    status.value = 'saving'
    error.value = null

    try {
      const data = typeof dataRef.value === 'string' 
        ? dataRef.value 
        : JSON.parse(JSON.stringify(dataRef.value))
      
      await saveFn(data)
      
      // 保存成功
      status.value = 'saved'
      lastSaved.value = new Date()
      isDirty = false
      retryCount.value = 0
      
      // 清除草稿
      localStorage.removeItem(key)
      
      if (isManual) {
        ElMessage.success('保存成功')
      }
    } catch (err) {
      console.error('[AutoSave] 保存失败:', err)
      error.value = err.message
      status.value = 'error'
      
      // 保存草稿到 localStorage
      localStorage.setItem(key, JSON.stringify({
        data: dataRef.value,
        timestamp: Date.now()
      }))
      
      // 自动重试
      if (retryCount.value < maxRetries) {
        retryCount.value++
        setTimeout(() => performSave(), 5000 * retryCount.value)
      } else if (isManual) {
        ElMessage.error(`保存失败: ${err.message}`)
      }
    }
  }

  // 手动保存
  const saveNow = () => performSave(true)

  // 恢复草稿
  const restoreDraft = () => {
    try {
      const draft = localStorage.getItem(key)
      if (draft) {
        const { data, timestamp } = JSON.parse(draft)
        const hoursAgo = (Date.now() - timestamp) / 3600000
        
        if (hoursAgo < 24) { // 24小时内的草稿
          return { data, timestamp: new Date(timestamp) }
        }
      }
    } catch (e) {
      console.error('[AutoSave] 恢复草稿失败:', e)
    }
    return null
  }

  // 监听数据变化
  const stopWatch = watch(dataRef, () => {
    isDirty = true
    debouncedSave()
  }, { deep: true })

  // 定时自动保存
  onMounted(() => {
    autoTimer = setInterval(() => {
      if (isDirty && status.value !== 'saving') {
        performSave()
      }
    }, interval)
  })

  onUnmounted(() => {
    clearInterval(autoTimer)
    clearTimeout(debounceTimer)
    stopWatch()
    
    // 页面关闭前尝试保存
    if (isDirty) {
      localStorage.setItem(key, JSON.stringify({
        data: dataRef.value,
        timestamp: Date.now()
      }))
    }
  })

  return {
    status,
    lastSaved,
    error,
    saveNow,
    restoreDraft
  }
}