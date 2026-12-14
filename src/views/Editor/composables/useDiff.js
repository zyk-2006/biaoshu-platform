/**
 * 基于 LCS（最长公共子序列）的行级 Diff 算法
 */
export function useDiff() {
  const escapeHtml = (str) => {
    if (!str) return ''
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }

  const computeLineDiff = (oldText, newText) => {
    const oldLines = oldText === '' ? [] : oldText.split('\n')
    const newLines = newText === '' ? [] : newText.split('\n')
    const m = oldLines.length, n = newLines.length
    const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0))

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (oldLines[i - 1] === newLines[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1
        else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
      }
    }

    const result = []
    let i = m, j = n
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
        result.unshift({ type: 'equal', line: oldLines[i - 1], oldIndex: i - 1, newIndex: j - 1 })
        i--; j--
      } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
        result.unshift({ type: 'insert', line: newLines[j - 1], newIndex: j - 1 })
        j--
      } else {
        result.unshift({ type: 'delete', line: oldLines[i - 1], oldIndex: i - 1 })
        i--
      }
    }
    return result
  }

  const renderSideBySide = (diffResult) => {
    const left = [], right = []
    diffResult.forEach(item => {
      if (item.type === 'equal') {
        left.push(`<<div class="diff-line diff-equal">${escapeHtml(item.line)}</div>`)
        right.push(`<<div class="diff-line diff-equal">${escapeHtml(item.line)}</div>`)
      } else if (item.type === 'delete') {
        left.push(`<<div class="diff-line diff-delete">${escapeHtml(item.line)}</div>`)
        right.push(`<<div class="diff-line diff-empty">&nbsp;</div>`)
      } else if (item.type === 'insert') {
        left.push(`<<div class="diff-line diff-empty">&nbsp;</div>`)
        right.push(`<<div class="diff-line diff-insert">${escapeHtml(item.line)}</div>`)
      }
    })
    return { left: left.join(''), right: right.join('') }
  }

  return { computeLineDiff, renderSideBySide }
}