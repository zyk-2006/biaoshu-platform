/**
 * 前端生成 .docx 文件（使用 HTML 转 Blob 方案）
 * 无需后端，浏览器直接下载
 */

/**
 * 将富文本 HTML 转换为 Word 可用的 XML 片段
 */
function htmlToWordXml(html) {
  // 基础样式映射
  const styleMap = {
    'h1': { style: 'Heading1', size: '36', bold: true },
    'h2': { style: 'Heading2', size: '28', bold: true },
    'h3': { style: 'Heading3', size: '24', bold: true },
    'p': { style: 'Normal', size: '21', bold: false },
    'strong': { bold: true },
    'b': { bold: true },
    'em': { italic: true },
    'i': { italic: true },
    'u': { underline: true },
    'table': { isTable: true }
  }

  const parser = new DOMParser()
  const doc = parser.parseFromString(`<<div>${html}</div>`, 'text/html')
  
  let xmlBody = ''

  const processNode = (node, inheritedStyle = {}) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      if (!text.trim()) return ''
      const bold = inheritedStyle.bold ? '<w:b/><w:bCs/>' : ''
      const italic = inheritedStyle.italic ? '<w:i/><w:iCs/>' : ''
      const underline = inheritedStyle.underline ? '<w:u w:val="single"/>' : ''
      const size = inheritedStyle.size ? `<w:sz w:val="${inheritedStyle.size}"/><w:szCs w:val="${inheritedStyle.size}"/>` : ''
      return `<w:r>${bold}${italic}${underline}${size}<w:t xml:space="preserve">${text}</w:t></w:r>`
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return ''

    const tag = node.tagName.toLowerCase()
    const style = { ...inheritedStyle, ...styleMap[tag] }

    // 处理表格
    if (tag === 'table') {
      let tableXml = '<w:tbl>'
      const rows = node.querySelectorAll('tr')
      rows.forEach((row, rowIdx) => {
        tableXml += '<w:tr>'
        const cells = row.querySelectorAll('td, th')
        cells.forEach(cell => {
          const isHeader = cell.tagName.toLowerCase() === 'th'
          const cellStyle = isHeader ? '<w:b/><w:bCs/>' : ''
          const bgColor = isHeader ? '<w:shd w:val="clear" w:color="auto" w:fill="F5F7FA"/>' : ''
          let cellContent = ''
          Array.from(cell.childNodes).forEach(child => {
            cellContent += processNode(child, { ...style, size: '21' })
          })
          tableXml += `<w:tc><w:p><w:pPr><w:jc w:val="left"/></w:pPr>${cellContent || '<w:r><w:t></w:t></w:r>'}</w:p>${bgColor}</w:tc>`
        })
        tableXml += '</w:tr>'
      })
      tableXml += '</w:tbl>'
      return tableXml
    }

    // 处理列表
    if (tag === 'ul' || tag === 'ol') {
      let listXml = ''
      const items = node.querySelectorAll('li')
      items.forEach((li, idx) => {
        const num = tag === 'ol' ? `${idx + 1}. ` : '• '
        let liContent = ''
        Array.from(li.childNodes).forEach(child => {
          liContent += processNode(child, style)
        })
        listXml += `<w:p><w:pPr><w:pStyle w:val="ListParagraph"/></w:pPr><w:r><w:t>${num}</w:t></w:r>${liContent}</w:p>`
      })
      return listXml
    }

    // 普通块级元素
    if (['h1', 'h2', 'h3', 'p', 'div'].includes(tag)) {
      const pStyle = style.style ? `<w:pStyle w:val="${style.style}"/>` : ''
      const jc = tag === 'h1' ? '<w:jc w:val="center"/>' : ''
      let content = ''
      Array.from(node.childNodes).forEach(child => {
        content += processNode(child, style)
      })
      return `<w:p><w:pPr>${pStyle}${jc}</w:pPr>${content || '<w:r><w:t></w:t></w:r>'}</w:p>`
    }

    // 行内元素递归处理
    let inline = ''
    Array.from(node.childNodes).forEach(child => {
      inline += processNode(child, style)
    })
    return inline
  }

  Array.from(doc.body.childNodes).forEach(node => {
    xmlBody += processNode(node)
  })

  return xmlBody
}

/**
 * 生成完整 Word 文档并下载
 */
export function exportToDocx(html, filename = '标书正文') {
  const bodyXml = htmlToWordXml(html)
  
  const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<?mso-application progid="Word.Document"?>
<<w:wordDocument xmlns:w="http://schemas.microsoft.com/office/word/2003/wordml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:wx="http://schemas.microsoft.com/office/word/2003/auxHint">
  <w:body>
    ${bodyXml}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1800" w:bottom="1440" w:left="1800" w:header="720" w:footer="720"/>
    </w:sectPr>
  </w:body>
</w:wordDocument>`

  const blob = new Blob([docXml], { type: 'application/msword' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.doc`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * 更现代的方案：使用 html-docx-js 风格（通过 Blob + iframe 打印）
 */
export function exportToDocxModern(html, filename = '标书正文') {
  const styledHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${filename}</title>
      <style>
        body { font-family: "宋体", SimSun, serif; font-size: 12pt; line-height: 1.8; }
        h1 { font-size: 22pt; text-align: center; font-weight: bold; margin: 24pt 0; }
        h2 { font-size: 16pt; font-weight: bold; margin: 18pt 0 12pt; border-left: 4pt solid #409eff; padding-left: 8pt; }
        h3 { font-size: 14pt; font-weight: bold; margin: 14pt 0 8pt; }
        p { margin: 8pt 0; text-indent: 2em; }
        table { width: 100%; border-collapse: collapse; margin: 12pt 0; }
        th, td { border: 1pt solid #ccc; padding: 8pt; text-align: left; }
        th { background: #f5f7fa; font-weight: bold; }
        ul, ol { margin: 8pt 0; padding-left: 2em; }
        .placeholder-tag { background: #e6f2ff; color: #409eff; border: 1pt solid #409eff; padding: 2pt 4pt; border-radius: 3pt; }
      </style>
    </head>
    <body>
      ${html}
    </body>
    </html>
  `
  
  const blob = new Blob([styledHtml], { type: 'application/msword' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.doc`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}