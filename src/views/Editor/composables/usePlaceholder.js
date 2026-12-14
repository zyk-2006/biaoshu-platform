import { ref } from 'vue'

const REGISTRY = [
  { key: 'company_name', label: '公司名称', color: '#409eff', example: 'XX建设集团有限公司' },
  { key: 'project_name', label: '项目名称', color: '#67c23a', example: 'XX市轨道交通工程' },
  { key: 'bid_amount', label: '投标金额', color: '#e6a23c', example: '¥12,580,000.00' },
  { key: 'bid_date', label: '投标日期', color: '#f56c6c', example: '2026年06月15日' },
  { key: 'legal_representative', label: '法定代表人', color: '#909399', example: '张三' },
  { key: 'contact_phone', label: '联系电话', color: '#909399', example: '138-0000-0000' },
  { key: 'project_duration', label: '工期', color: '#e6a23c', example: '180日历天' },
  { key: 'quality_standard', label: '质量标准', color: '#67c23a', example: '符合国家现行验收规范合格标准' }
]

export function usePlaceholder() {
  const registry = ref(REGISTRY)

  const scan = (html) => {
    const found = new Set()
    const regex = /\{\{(\w+)\}\}/g
    let m
    while ((m = regex.exec(html)) !== null) found.add(m[1])
    return Array.from(found).map(k => registry.value.find(p => p.key === k) || { key: k, label: k, color: '#909399', example: '' })
  }

  const highlight = (html) => {
    let res = html
    registry.value.forEach(p => {
      const regex = new RegExp(`\\{\\{${p.key}\\}\\}`, 'g')
      res = res.replace(regex, `<span class="placeholder-tag" data-key="${p.key}" style="background:${p.color}15;color:${p.color};border:1px solid ${p.color}40;padding:0 4px;border-radius:4px;cursor:pointer;font-weight:500;" contenteditable="false">{{${p.label}}}</span>`)
    })
    return res
  }

  const strip = (html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    doc.querySelectorAll('span.placeholder-tag').forEach(span => {
      const k = span.getAttribute('data-key')
      span.replaceWith(document.createTextNode(`{{${k}}}`))
    })
    return doc.body.innerHTML
  }

  const replaceAll = (html, key, value) => {
    return html.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value || `[${key}]`)
  }

  return { registry, scan, highlight, strip, replaceAll }
}