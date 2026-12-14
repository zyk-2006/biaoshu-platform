import { ref, onMounted, onUnmounted } from 'vue'

export function useConflict(bidId) {
  const hasConflict = ref(false)
  const remoteVersion = ref('')
  const conflictInfo = ref({ user: '', time: '' })
  let channel = null
  const STORAGE_KEY = `editor_conflict_${bidId}`
  const CONTENT_KEY = `editor_content_${bidId}`

  const handleRemote = (data) => {
    if (!data?.content) return
    hasConflict.value = true
    remoteVersion.value = data.content
    conflictInfo.value = { user: data.user || '其他用户', time: data.time || new Date().toLocaleString() }
  }

  const init = () => {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(`bid-editor-${bidId}`)
      channel.onmessage = (e) => { if (e.data?.type === 'content-update') handleRemote(e.data.data) }
    }
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) {
        try { handleRemote(JSON.parse(e.newValue)) } catch (err) {}
      }
    })
  }

  const broadcast = (content, user = '当前用户') => {
    const payload = { user, time: new Date().toISOString(), content }
    localStorage.setItem(CONTENT_KEY, content)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    if (channel) channel.postMessage({ type: 'content-update', data: payload })
  }

  const checkRemote = () => {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
      if (data && data.content && data.content !== localStorage.getItem(CONTENT_KEY)) {
        handleRemote(data); return true
      }
    } catch (e) {}
    return false
  }

  const resolve = (strategy, merged = '') => {
    if (strategy === 'remote') { /* 外部接收 */ }
    else if (strategy === 'merge') broadcast(merged, '合并')
    hasConflict.value = false; remoteVersion.value = ''
  }

  onMounted(() => { init(); checkRemote() })
  onUnmounted(() => { if (channel) channel.close() })

  return { hasConflict, remoteVersion, conflictInfo, broadcast, checkRemote, resolve }
}