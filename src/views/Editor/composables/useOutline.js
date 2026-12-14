import { ref, watch } from 'vue'

export function useOutline(contentRef) {
  const outline = ref([])

  const parseOutline = (html) => {
    if (!html) { outline.value = []; return }
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    const headings = doc.querySelectorAll('h1, h2, h3')

    const tree = []
    let lastH1 = null, lastH2 = null

    headings.forEach((h, idx) => {
      const level = parseInt(h.tagName[1])
      const id = `heading-${idx}`
      const node = { id, level, text: h.textContent.trim() || '(无标题)', children: [] }

      if (level === 1) {
        tree.push(node)
        lastH1 = node; lastH2 = null
      } else if (level === 2) {
        if (!lastH1) tree.push({ id: 'root', level: 1, text: '正文', children: [node] })
        else { lastH1.children.push(node); lastH2 = node }
      } else if (level === 3) {
        if (!lastH1) tree.push({ id: 'root', level: 1, text: '正文', children: [{ id: 'h2-root', level: 2, text: '章节', children: [node] }] })
        else if (lastH2) lastH2.children.push(node)
        else {
          const h2 = { id: `auto-h2-${idx}`, level: 2, text: '章节', children: [node] }
          lastH1.children.push(h2)
          lastH2 = h2
        }
      }
    })
    outline.value = tree
  }

  if (contentRef && contentRef.value !== undefined) {
    watch(contentRef, (v) => parseOutline(v), { immediate: true })
  }

  return { outline, parseOutline }
}