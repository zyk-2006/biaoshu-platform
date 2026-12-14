import { defineStore } from 'pinia'
import { getMyWorkspaces, createWorkspace, deleteWorkspace } from '@/api/workspace.js'
import { useUserStore } from '@/stores/user'

export const useWorkspaceStore = defineStore('workspace', {
  state: () => ({
    currentWorkspace: JSON.parse(localStorage.getItem('currentWorkspace') || 'null'),
    workspaceList: [],
    loading: false,
    hasWorkspace: false,
    cachedUserId: localStorage.getItem('workspaceCachedUserId') || null  // 缓存关联的用户ID
  }),

  getters: {
    currentWorkspaceId: (state) => state.currentWorkspace?.id || null
  },

  actions: {
    // 检查用户是否变化，变化则清除缓存
    checkUserChanged() {
      const userStore = useUserStore()
      const currentUserId = userStore.userInfo?.id?.toString()

      if (currentUserId && this.cachedUserId !== currentUserId) {
        // 用户变化，清除旧缓存
        this.currentWorkspace = null
        this.workspaceList = []
        this.hasWorkspace = false
        this.cachedUserId = currentUserId
        localStorage.removeItem('currentWorkspace')
        localStorage.setItem('workspaceCachedUserId', currentUserId)
        return true
      }
      return false
    },

    setCurrentWorkspace(workspace) {
      this.currentWorkspace = workspace
      this.hasWorkspace = !!workspace
      if (workspace) {
        localStorage.setItem('currentWorkspace', JSON.stringify(workspace))
      } else {
        localStorage.removeItem('currentWorkspace')
      }
    },

    setWorkspace(workspace) {
      this.setCurrentWorkspace(workspace)
    },

    restoreWorkspace() {
      // 恢复前先检查用户是否变化
      this.checkUserChanged()

      const saved = localStorage.getItem('currentWorkspace')
      if (saved) {
        try {
          this.currentWorkspace = JSON.parse(saved)
          this.hasWorkspace = true
        } catch (e) {
          this.currentWorkspace = null
          this.hasWorkspace = false
        }
      }
    },

    async loadWorkspaces() {
      // 加载前先检查用户是否变化
      const userChanged = this.checkUserChanged()

      this.loading = true
      try {
        const res = await getMyWorkspaces()
        if (res.code === 200) {
          this.workspaceList = res.data || []
          this.hasWorkspace = this.workspaceList.length > 0

          // 如果用户变了或当前工作区不在列表中，自动切换到第一个
          const currentId = this.currentWorkspace?.id
          const exists = this.workspaceList.find(ws => ws.id === currentId)
          if (userChanged || (!exists && this.workspaceList.length > 0)) {
            this.setCurrentWorkspace(this.workspaceList[0])
          }
        }
      } catch (error) {
        console.error('加载工作区失败:', error)
      } finally {
        this.loading = false
      }
    },

    async addWorkspace(data) {
      const res = await createWorkspace(data)
      if (res.code === 200) {
        await this.loadWorkspaces()
        if (this.workspaceList.length === 1) {
          this.setCurrentWorkspace(this.workspaceList[0])
        }
        return res
      }
      throw new Error(res.message || '创建失败')
    },

    async removeWorkspace(id) {
      const res = await deleteWorkspace(id)
      if (res.code === 200) {
        if (this.currentWorkspace?.id === id) {
          const remaining = this.workspaceList.filter(ws => ws.id !== id)
          this.setCurrentWorkspace(remaining[0] || null)
        }
        await this.loadWorkspaces()
        return res
      }
      throw new Error(res.message || '删除失败')
    }
  }
})
