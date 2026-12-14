/**
 * 前端生成 PDF（纯浏览器方案，零额外依赖）
 */

/**
 * 方案 A：使用 window.print() 生成 PDF（最简单，推荐）
 */
export function exportToPdfPrint(html, filename = '标书正文') {
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    alert('请允许弹出窗口以导出 PDF')
    return
  }

  const styledHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${filename}</title>
      <style>
        @page { size: A4; margin: 2.5cm 2cm; }
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
        body { 
          font-family: "宋体", SimSun, "Microsoft YaHei", serif; 
          font-size: 12pt; 
          line-height: 1.8; 
          color: #333;
          max-width: 21cm;
          margin: 0 auto;
          padding: 0;
        }
        h1 { 
          font-size: 22pt; 
          text-align: center; 
          font-weight: bold; 
          margin: 24pt 0; 
          color: #1a1a1a;
        }
        h2 { 
          font-size: 16pt; 
          font-weight: bold; 
          margin: 18pt 0 12pt; 
          color: #1a1a1a;
          border-bottom: 1pt solid #409eff;
          padding-bottom: 6pt;
        }
        h3 { 
          font-size: 14pt; 
          font-weight: bold; 
          margin: 14pt 0 8pt; 
          color: #333;
        }
        p { 
          margin: 8pt 0; 
          text-indent: 2em; 
          text-align: justify;
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 12pt 0; 
          font-size: 10.5pt;
        }
        th, td { 
          border: 0.5pt solid #999; 
          padding: 6pt 8pt; 
          text-align: left; 
        }
        th { 
          background: #f5f7fa !important; 
          font-weight: bold; 
          color: #333;
        }
        ul, ol { 
          margin: 8pt 0; 
          padding-left: 2em; 
        }
        li { margin: 4pt 0; }
        .placeholder-tag { 
          background: #e6f2ff !important; 
          color: #409eff !important; 
          border: 0.5pt solid #409eff; 
          padding: 2pt 4pt; 
          border-radius: 3pt;
          font-weight: 500;
        }
        .page-break { page-break-after: always; }
        .header { 
          text-align: center; 
          font-size: 9pt; 
          color: #666; 
          border-bottom: 0.5pt solid #ccc;
          padding-bottom: 6pt;
          margin-bottom: 12pt;
        }
        .footer { 
          text-align: center; 
          font-size: 9pt; 
          color: #666; 
          border-top: 0.5pt solid #ccc;
          padding-top: 6pt;
          margin-top: 12pt;
        }
      </style>
    </head>
    <body>
      <div class="header">${filename} — 机密文件</div>
      ${html}
      <div class="footer">第 <span class="pageNumber"></span> 页</div>
    </body>
    </html>
  `

  printWindow.document.write(styledHtml)
  printWindow.document.close()
  
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print()
    }, 500)
  }
  
  setTimeout(() => {
    printWindow.print()
  }, 1000)
}

/**
 * 纯文本 Markdown 导出（备用）
 */
export function exportToMarkdown(html, filename = '标书正文') {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  
  let md = `# ${filename}\n\n`
  
  const convert = (node) => {
    const tag = node.tagName?.toLowerCase()
    
    switch (tag) {
      case 'h1': return `# ${node.textContent}\n\n`
      case 'h2': return `## ${node.textContent}\n\n`
      case 'h3': return `### ${node.textContent}\n\n`
      case 'p': return `${node.textContent}\n\n`
      case 'strong':
      case 'b': return `**${node.textContent}**`
      case 'em':
      case 'i': return `*${node.textContent}*`
      case 'u': return `<u>${node.textContent}</u>`
      case 'table': {
        let tableMd = '\n'
        const rows = node.querySelectorAll('tr')
        rows.forEach((row, idx) => {
          const cells = row.querySelectorAll('td, th')
          const rowMd = Array.from(cells).map(c => c.textContent).join(' | ')
          tableMd += `| ${rowMd} |\n`
          if (idx === 0) tableMd += `| ${Array(cells.length).fill('---').join(' | ')} |\n`
        })
        return tableMd + '\n'
      }
      case 'ul': {
        let listMd = '\n'
        node.querySelectorAll('li').forEach(li => {
          listMd += `- ${li.textContent}\n`
        })
        return listMd + '\n'
      }
      case 'ol': {
        let listMd = '\n'
        node.querySelectorAll('li').forEach((li, idx) => {
          listMd += `${idx + 1}. ${li.textContent}\n`
        })
        return listMd + '\n'
      }
      default: {
        if (node.childNodes?.length) {
          return Array.from(node.childNodes).map(c => convert(c)).join('')
        }
        return node.textContent || ''
      }
    }
  }
  
  Array.from(doc.body.childNodes).forEach(node => {
    md += convert(node)
  })
  
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.md`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}