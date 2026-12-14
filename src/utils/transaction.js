/**
 * 前端本地存储事务管理器
 * 模拟 ACID：原子性、一致性、隔离性（单标签页）、持久性
 */
class StorageTransaction {
  constructor() {
    this.backup = new Map()
    this.committed = false
  }

  get(key) {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  }

  set(key, value) {
    if (!this.backup.has(key)) {
      this.backup.set(key, localStorage.getItem(key))
    }
    localStorage.setItem(key, JSON.stringify(value))
  }

  commit() {
    this.committed = true
    this.backup.clear()
  }

  rollback() {
    if (this.committed) return
    this.backup.forEach((value, key) => {
      if (value === null) localStorage.removeItem(key)
      else localStorage.setItem(key, value)
    })
    this.backup.clear()
  }
}

/**
 * 标书-资产双向关联事务
 * @param {string} bidId 标书ID
 * @param {string[]} assetIds 选中的资产ID列表
 * @param {string} bidName 标书名称（冗余存储到资产侧）
 * @param {Object} interceptStats 拦截统计
 * @param {boolean} requirementsMet 资质要求是否满足
 * @returns {{success: boolean, bidList: Array, assetList: Array}}
 */
export function associateAssetsTransaction(bidId, assetIds, bidName, interceptStats, requirementsMet) {
  const tx = new StorageTransaction()

  try {
    // 读取当前数据快照
    const bidList = tx.get('bidList') || []
    const assetList = tx.get('assetList') || []

    const bidIndex = bidList.findIndex(b => String(b.id) === String(bidId))
    if (bidIndex === -1) throw new Error('标书不存在或已被删除')

    const bid = bidList[bidIndex]
    const oldAssetIds = (bid.assetIds || []).map(String)

    const now = new Date().toISOString()

    // 1. 更新标书：替换资产关联
    const selectedAssets = assetList.filter(a => assetIds.includes(String(a.id)))
    bidList[bidIndex] = {
      ...bid,
      assetIds: [...assetIds],
      assets: selectedAssets,
      assetCount: selectedAssets.length,
      interceptStats: interceptStats || null,
      requirementsMet: !!requirementsMet,
      updateTime: now
    }

    // 2. 更新资产：双向关联（清理旧关联 + 建立新关联）
    assetList.forEach(asset => {
      const assetId = String(asset.id)
      const wasRelated = oldAssetIds.includes(assetId)
      const isRelated = assetIds.includes(assetId)

      if (!asset.relatedBids) asset.relatedBids = []

      // 解除旧关联
      if (wasRelated && !isRelated) {
        asset.relatedBids = asset.relatedBids.filter(id => String(id) !== String(bidId))
        if (asset.relatedBids.length === 0) {
          delete asset.relatedBidName
        }
      }

      // 建立新关联
      if (isRelated) {
        if (!asset.relatedBids.includes(bidId)) {
          asset.relatedBids.push(bidId)
        }
        asset.relatedBidName = bidName || bid.name || '未命名标书'
      }
    })

    // 3. 持久化（原子写入）
    tx.set('bidList', bidList)
    tx.set('assetList', assetList)

    // 4. 提交事务
    tx.commit()

    return {
      success: true,
      bidList,
      assetList,
      associatedCount: assetIds.length
    }
  } catch (error) {
    tx.rollback()
    console.error('[Transaction] 关联事务回滚:', error)
    throw error
  }
}

export function associateAssetsTransaction(bidId, assetIds, bidName, interceptStats, requirementsMet) {
  // 不再检查 localStorage，直接返回成功
  // 后端已经保存成功了
  return {
    success: true,
    bidList: [],
    assetList: [],
    associatedCount: assetIds.length
  }
}

/**
 * 移除标书资产关联事务
 */
export function dissociateAssetTransaction(bidId, assetId) {
  const tx = new StorageTransaction()

  try {
    const bidList = tx.get('bidList') || []
    const assetList = tx.get('assetList') || []

    const bidIndex = bidList.findIndex(b => String(b.id) === String(bidId))
    if (bidIndex === -1) throw new Error('标书不存在')

    const bid = bidList[bidIndex]
    const newAssetIds = (bid.assetIds || []).filter(id => String(id) !== String(assetId))
    const newAssets = (bid.assets || []).filter(a => String(a.id) !== String(assetId))

    bidList[bidIndex] = {
      ...bid,
      assetIds: newAssetIds,
      assets: newAssets,
      assetCount: newAssetIds.length,
      updateTime: new Date().toISOString()
    }

    const asset = assetList.find(a => String(a.id) === String(assetId))
    if (asset && asset.relatedBids) {
      asset.relatedBids = asset.relatedBids.filter(id => String(id) !== String(bidId))
      if (asset.relatedBids.length === 0) delete asset.relatedBidName
    }

    tx.set('bidList', bidList)
    tx.set('assetList', assetList)
    tx.commit()

    return { success: true, bidList, assetList }
  } catch (error) {
    tx.rollback()
    throw error
  }
}