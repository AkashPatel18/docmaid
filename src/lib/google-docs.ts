import { google, docs_v1 } from 'googleapis'
import { prisma } from './prisma'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import type { Root, Content, Table, TableRow, TableCell, PhrasingContent } from 'mdast'

interface ConversionResult {
  docId: string
  docUrl: string
}

export async function createGoogleDoc(
  userId: string,
  title: string,
  content: string,
  mermaidImages: Array<{ placeholder: string; imageUrl: string }>
): Promise<ConversionResult> {
  const account = await prisma.account.findFirst({
    where: {
      userId,
      provider: 'google',
    },
  })

  if (!account?.access_token) {
    throw new Error('No Google account linked')
  }

  console.log('[google-docs] Creating OAuth2 client with credentials')
  console.log('[google-docs] Client ID exists:', !!process.env.GOOGLE_CLIENT_ID)
  console.log('[google-docs] Client Secret exists:', !!process.env.GOOGLE_CLIENT_SECRET)
  console.log('[google-docs] Access token exists:', !!account.access_token)
  console.log('[google-docs] Refresh token exists:', !!account.refresh_token)

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  )
  oauth2Client.setCredentials({
    access_token: account.access_token,
    refresh_token: account.refresh_token,
  })

  const docs = google.docs({ version: 'v1', auth: oauth2Client })

  const doc = await docs.documents.create({
    requestBody: { title },
  })

  const docId = doc.data.documentId!
  const requests = convertMarkdownToDocsRequests(content, mermaidImages)

  if (requests.length > 0) {
    await docs.documents.batchUpdate({
      documentId: docId,
      requestBody: { requests },
    })
  }

  return {
    docId,
    docUrl: `https://docs.google.com/document/d/${docId}/edit`,
  }
}

interface TextRun {
  text: string
  bold?: boolean
  italic?: boolean
  code?: boolean
  link?: string
}

interface DocBuilder {
  index: number
  requests: docs_v1.Schema$Request[]
}

function convertMarkdownToDocsRequests(
  markdown: string,
  mermaidImages: Array<{ placeholder: string; imageUrl: string }>
): docs_v1.Schema$Request[] {
  const tree = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .parse(markdown) as Root

  const builder: DocBuilder = {
    index: 1,
    requests: [],
  }

  processNodes(builder, tree.children, mermaidImages)

  return builder.requests
}

function processNodes(
  builder: DocBuilder,
  nodes: Content[],
  mermaidImages: Array<{ placeholder: string; imageUrl: string }>
): void {
  for (const node of nodes) {
    processNode(builder, node, mermaidImages)
  }
}

function processNode(
  builder: DocBuilder,
  node: Content,
  mermaidImages: Array<{ placeholder: string; imageUrl: string }>
): void {
  switch (node.type) {
    case 'heading':
      processHeading(builder, node)
      break
    case 'paragraph':
      processParagraph(builder, node, mermaidImages)
      break
    case 'list':
      processList(builder, node, mermaidImages)
      break
    case 'blockquote':
      processBlockquote(builder, node, mermaidImages)
      break
    case 'code':
      processCodeBlock(builder, node, mermaidImages)
      break
    case 'table':
      processTable(builder, node)
      break
    case 'thematicBreak':
      insertText(builder, '───────────────────────────────\n\n')
      break
    default:
      break
  }
}

function processHeading(
  builder: DocBuilder,
  node: { type: 'heading'; depth: number; children: PhrasingContent[] }
): void {
  const startIndex = builder.index
  const runs = extractTextRuns(node.children)

  for (const run of runs) {
    insertTextRun(builder, run)
  }
  insertText(builder, '\n')

  const endIndex = builder.index

  const styleMap: Record<number, string> = {
    1: 'HEADING_1',
    2: 'HEADING_2',
    3: 'HEADING_3',
    4: 'HEADING_4',
    5: 'HEADING_5',
    6: 'HEADING_6',
  }

  builder.requests.push({
    updateParagraphStyle: {
      range: { startIndex, endIndex },
      paragraphStyle: { namedStyleType: styleMap[node.depth] || 'HEADING_6' },
      fields: 'namedStyleType',
    },
  })

  insertText(builder, '\n')
}

function processParagraph(
  builder: DocBuilder,
  node: { type: 'paragraph'; children: PhrasingContent[] },
  mermaidImages: Array<{ placeholder: string; imageUrl: string }>
): void {
  // Check for mermaid placeholder
  if (node.children.length === 1 && node.children[0].type === 'text') {
    const text = node.children[0].value
    const mermaidMatch = text.match(/\{\{MERMAID_DIAGRAM_(\d+)\}\}/)
    if (mermaidMatch) {
      const imageIndex = parseInt(mermaidMatch[1])
      const image = mermaidImages[imageIndex]
      if (image) {
        builder.requests.push({
          insertInlineImage: {
            location: { index: builder.index },
            uri: image.imageUrl,
            objectSize: {
              width: { magnitude: 400, unit: 'PT' },
              height: { magnitude: 300, unit: 'PT' },
            },
          },
        })
        builder.index += 1
        insertText(builder, '\n\n')
        return
      }
    }
  }

  const runs = extractTextRuns(node.children)
  for (const run of runs) {
    insertTextRun(builder, run)
  }
  insertText(builder, '\n\n')
}

function processList(
  builder: DocBuilder,
  node: { type: 'list'; ordered?: boolean | null; children: Content[] },
  mermaidImages: Array<{ placeholder: string; imageUrl: string }>
): void {
  const bulletPreset = node.ordered === true
    ? 'NUMBERED_DECIMAL_NESTED'
    : 'BULLET_DISC_CIRCLE_SQUARE'

  for (const item of node.children) {
    if (item.type === 'listItem') {
      const startIndex = builder.index

      for (const child of item.children) {
        if (child.type === 'paragraph') {
          const runs = extractTextRuns(child.children)
          for (const run of runs) {
            insertTextRun(builder, run)
          }
        }
      }
      insertText(builder, '\n')

      const endIndex = builder.index

      builder.requests.push({
        createParagraphBullets: {
          range: { startIndex, endIndex },
          bulletPreset,
        },
      })
    }
  }

  insertText(builder, '\n')
}

function processBlockquote(
  builder: DocBuilder,
  node: { type: 'blockquote'; children: Content[] },
  mermaidImages: Array<{ placeholder: string; imageUrl: string }>
): void {
  const startIndex = builder.index

  for (const child of node.children) {
    if (child.type === 'paragraph') {
      const runs = extractTextRuns(child.children)
      for (const run of runs) {
        insertTextRun(builder, run)
      }
      insertText(builder, '\n')
    }
  }

  const endIndex = builder.index

  // Apply indentation for blockquote effect
  builder.requests.push({
    updateParagraphStyle: {
      range: { startIndex, endIndex },
      paragraphStyle: {
        indentFirstLine: { magnitude: 18, unit: 'PT' },
        indentStart: { magnitude: 18, unit: 'PT' },
      },
      fields: 'indentFirstLine,indentStart',
    },
  })

  // Style blockquote with blue color and italic (matching preview's blue theme)
  builder.requests.push({
    updateTextStyle: {
      range: { startIndex, endIndex },
      textStyle: {
        italic: true,
        foregroundColor: { color: { rgbColor: { red: 0.1, green: 0.3, blue: 0.6 } } },
        backgroundColor: { color: { rgbColor: { red: 0.94, green: 0.96, blue: 1.0 } } },
      },
      fields: 'italic,foregroundColor,backgroundColor',
    },
  })

  insertText(builder, '\n')
}

function processCodeBlock(
  builder: DocBuilder,
  node: { type: 'code'; lang?: string | null; value: string },
  mermaidImages: Array<{ placeholder: string; imageUrl: string }>
): void {
  // Check if it's a mermaid block (should be replaced by placeholder)
  if (node.lang === 'mermaid') {
    return
  }

  const startIndex = builder.index
  const codeText = node.value + '\n'
  insertText(builder, codeText)
  const endIndex = builder.index

  // Style as monospace with dark background (matching preview)
  builder.requests.push({
    updateTextStyle: {
      range: { startIndex, endIndex },
      textStyle: {
        weightedFontFamily: { fontFamily: 'Roboto Mono' },
        fontSize: { magnitude: 9, unit: 'PT' },
        backgroundColor: { color: { rgbColor: { red: 0.12, green: 0.12, blue: 0.14 } } },
        foregroundColor: { color: { rgbColor: { red: 0.9, green: 0.9, blue: 0.9 } } },
      },
      fields: 'weightedFontFamily,fontSize,backgroundColor,foregroundColor',
    },
  })

  insertText(builder, '\n')
}

function processTable(builder: DocBuilder, node: Table): void {
  const rows = node.children.length
  const cols = node.children[0]?.children.length || 0

  if (rows === 0 || cols === 0) return

  // Calculate column widths
  const colWidths: number[] = new Array(cols).fill(0)
  for (const row of node.children) {
    const tableRow = row as TableRow
    for (let i = 0; i < tableRow.children.length; i++) {
      const cell = tableRow.children[i] as TableCell
      const text = extractPlainText(cell.children)
      colWidths[i] = Math.max(colWidths[i], text.length)
    }
  }

  const tableStartIndex = builder.index

  // Render table as formatted text (without pipes for cleaner look)
  for (let rowIdx = 0; rowIdx < rows; rowIdx++) {
    const row = node.children[rowIdx] as TableRow
    const rowStartIndex = builder.index

    // Build row text with tab-separated columns
    const cells: string[] = []
    for (let colIdx = 0; colIdx < cols; colIdx++) {
      const cell = row.children[colIdx] as TableCell
      const text = extractPlainText(cell.children)
      cells.push(text.padEnd(colWidths[colIdx] + 2))
    }
    const rowText = cells.join('') + '\n'

    insertText(builder, rowText)

    // Style header row with bold and gray background
    if (rowIdx === 0) {
      builder.requests.push({
        updateTextStyle: {
          range: { startIndex: rowStartIndex, endIndex: builder.index },
          textStyle: {
            bold: true,
            backgroundColor: { color: { rgbColor: { red: 0.95, green: 0.95, blue: 0.95 } } },
          },
          fields: 'bold,backgroundColor',
        },
      })
    }
  }

  // Apply monospace font to entire table for alignment
  builder.requests.push({
    updateTextStyle: {
      range: { startIndex: tableStartIndex, endIndex: builder.index },
      textStyle: {
        weightedFontFamily: { fontFamily: 'Roboto Mono' },
        fontSize: { magnitude: 10, unit: 'PT' },
      },
      fields: 'weightedFontFamily,fontSize',
    },
  })

  insertText(builder, '\n')
}

function extractTextRuns(nodes: PhrasingContent[]): TextRun[] {
  const runs: TextRun[] = []

  for (const node of nodes) {
    switch (node.type) {
      case 'text':
        runs.push({ text: node.value })
        break
      case 'strong':
        for (const child of node.children) {
          if (child.type === 'text') {
            runs.push({ text: child.value, bold: true })
          } else {
            const nested = extractTextRuns([child])
            for (const r of nested) {
              runs.push({ ...r, bold: true })
            }
          }
        }
        break
      case 'emphasis':
        for (const child of node.children) {
          if (child.type === 'text') {
            runs.push({ text: child.value, italic: true })
          } else {
            const nested = extractTextRuns([child])
            for (const r of nested) {
              runs.push({ ...r, italic: true })
            }
          }
        }
        break
      case 'inlineCode':
        runs.push({ text: node.value, code: true })
        break
      case 'link':
        const linkText = extractPlainText(node.children)
        runs.push({ text: linkText, link: node.url })
        break
      default:
        break
    }
  }

  return runs
}

function extractPlainText(nodes: PhrasingContent[]): string {
  let text = ''
  for (const node of nodes) {
    if (node.type === 'text') {
      text += node.value
    } else if ('children' in node) {
      text += extractPlainText(node.children as PhrasingContent[])
    } else if (node.type === 'inlineCode') {
      text += node.value
    }
  }
  return text
}

function insertText(builder: DocBuilder, text: string): void {
  if (!text) return

  builder.requests.push({
    insertText: {
      location: { index: builder.index },
      text,
    },
  })
  builder.index += text.length
}

function insertTextRun(builder: DocBuilder, run: TextRun): void {
  if (!run.text) return

  const startIndex = builder.index
  insertText(builder, run.text)
  const endIndex = builder.index

  if (run.bold || run.italic || run.code || run.link) {
    const textStyle: docs_v1.Schema$TextStyle = {}
    const fields: string[] = []

    if (run.bold) {
      textStyle.bold = true
      fields.push('bold')
    }
    if (run.italic) {
      textStyle.italic = true
      fields.push('italic')
    }
    if (run.code) {
      textStyle.weightedFontFamily = { fontFamily: 'Roboto Mono' }
      textStyle.backgroundColor = {
        color: { rgbColor: { red: 0.93, green: 0.93, blue: 0.93 } },
      }
      textStyle.foregroundColor = {
        color: { rgbColor: { red: 0.2, green: 0.2, blue: 0.2 } },
      }
      fields.push('weightedFontFamily', 'backgroundColor', 'foregroundColor')
    }
    if (run.link) {
      textStyle.link = { url: run.link }
      textStyle.foregroundColor = {
        color: { rgbColor: { red: 0.0, green: 0.4, blue: 0.8 } },
      }
      textStyle.underline = true
      fields.push('link', 'foregroundColor', 'underline')
    }

    builder.requests.push({
      updateTextStyle: {
        range: { startIndex, endIndex },
        textStyle,
        fields: fields.join(','),
      },
    })
  }
}
