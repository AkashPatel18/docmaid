import { google, docs_v1 } from 'googleapis'
import { prisma } from './prisma'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import type { Root, Content, Table, TableRow, TableCell, PhrasingContent } from 'mdast'
import { createLogger } from './logger'
import { tokenize, getTokenColor, isLanguageSupported } from './syntax-highlight'

const logger = createLogger('google-docs')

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
  logger.info('Starting Google Doc creation', {
    userId,
    title,
    contentLength: content.length,
    mermaidImageCount: mermaidImages.length
  })

  const account = await prisma.account.findFirst({
    where: {
      userId,
      provider: 'google',
    },
  })

  if (!account?.access_token) {
    logger.error('No Google account linked', { userId })
    throw new Error('No Google account linked')
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  )
  oauth2Client.setCredentials({
    access_token: account.access_token,
    refresh_token: account.refresh_token,
  })

  // Persist refreshed access tokens back to the DB so long-lived sessions
  // continue working after the initial token expires (typically 1 hour).
  oauth2Client.on('tokens', async (tokens) => {
    if (tokens.access_token) {
      await prisma.account.update({
        where: { id: account.id },
        data: { access_token: tokens.access_token },
      })
    }
  })

  const docs = google.docs({ version: 'v1', auth: oauth2Client })

  const doc = await docs.documents.create({
    requestBody: { title },
  })

  const docId = doc.data.documentId!
  logger.info('Google Doc created', { docId })

  const requests = convertMarkdownToDocsRequests(content, mermaidImages)
  logger.info('Generated batch update requests', {
    docId,
    requestCount: requests.length
  })

  if (requests.length > 0) {
    // Log detailed request information in debug mode
    logger.debug('Batch update requests', {
      docId,
      requests: JSON.stringify(requests, null, 2)
    })

    try {
      await docs.documents.batchUpdate({
        documentId: docId,
        requestBody: { requests },
      })
      logger.info('Batch update successful', { docId })
    } catch (error: any) {
      logger.error('Batch update failed', {
        docId,
        error: error.message,
        failedRequestIndex: error.errors?.[0]?.message?.match(/requests\[(\d+)\]/)?.[1],
        requestCount: requests.length,
        failedRequest: error.errors?.[0]?.message?.match(/requests\[(\d+)\]/)
          ? requests[parseInt(error.errors[0].message.match(/requests\[(\d+)\]/)[1])]
          : undefined
      })
      throw error
    }
  }

  logger.info('Google Doc conversion complete', {
    docId,
    docUrl: `https://docs.google.com/document/d/${docId}/edit`
  })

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
  strikethrough?: boolean
  imageUrl?: string  // For inline images
  imageAlt?: string  // Alt text for images
}

interface DocBuilder {
  index: number
  requests: docs_v1.Schema$Request[]
}

// Brand colors matching MarkdownPreview.tsx
// Primary purple: #6c13e7 (primary-600)
// Primary light: #ede5ff (primary-50)
// Claude Artifact / GitHub-flavored markdown styling
// Based on: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto
const DOCUMENT_STYLES = {
  lineSpacing: 160, // 1.6 line spacing (matches Claude artifacts)
  paragraphSpacing: {
    afterHeading: { magnitude: 16, unit: 'PT' as const },
    afterParagraph: { magnitude: 16, unit: 'PT' as const },
    afterList: { magnitude: 16, unit: 'PT' as const },
    afterCodeBlock: { magnitude: 16, unit: 'PT' as const },
    afterTable: { magnitude: 16, unit: 'PT' as const },
  },
  fonts: {
    body: 'Arial', // Closest to -apple-system in Google Docs
    code: 'Consolas', // Matches 'SFMono-Regular', Consolas
    bodySize: 11,
    codeSize: 9.35, // 85% of 11pt = 9.35pt
  },
  colors: {
    text: { red: 0.14, green: 0.16, blue: 0.18 },           // #24292e (Claude/GitHub text)
    // Code blocks - GitHub light theme
    codeBackground: { red: 0.965, green: 0.973, blue: 0.980 }, // #f6f8fa (GitHub code bg)
    codeText: { red: 0.14, green: 0.16, blue: 0.18 },       // #24292e (same as body text)
    // Tables - GitHub style
    tableBorder: { red: 0.875, green: 0.886, blue: 0.898 }, // #dfe2e5 (GitHub border)
    tableHeaderBg: { red: 0.965, green: 0.973, blue: 0.980 }, // #f6f8fa (GitHub header)
    // Links - GitHub blue (not purple)
    link: { red: 0.012, green: 0.400, blue: 0.839 },        // #0366d6 (GitHub link blue)
    // Blockquotes - GitHub style
    blockquoteBorder: { red: 0.875, green: 0.886, blue: 0.898 }, // #dfe2e5 (light gray)
    blockquoteText: { red: 0.416, green: 0.451, blue: 0.490 },   // #6a737d (muted gray)
    // Inline code - GitHub style
    inlineCodeBg: { red: 0.965, green: 0.973, blue: 0.980 }, // #f6f8fa (same as code blocks)
    inlineCodeText: { red: 0.14, green: 0.16, blue: 0.18 },  // #24292e (same as body)
    // Headings - GitHub style
    headingText: { red: 0.102, green: 0.102, blue: 0.102 },  // #1a1a1a (darker for headings)
    headingBorder: { red: 0.933, green: 0.933, blue: 0.933 }, // #eee (light border)
  },
  headings: {
    h1: { size: 22, bold: true, borderWidth: 1 },  // 2em of 11pt = 22pt
    h2: { size: 16.5, bold: true, borderWidth: 1 }, // 1.5em of 11pt = 16.5pt
    h3: { size: 13.75, bold: true, borderWidth: 0 }, // 1.25em of 11pt = 13.75pt
    h4: { size: 11, bold: true, borderWidth: 0 },   // 1em of 11pt = 11pt
    h5: { size: 11, bold: true, borderWidth: 0 },
    h6: { size: 11, bold: true, borderWidth: 0 },
  },
}

function createDocumentStyleRequests(): docs_v1.Schema$Request[] {
  // Document-level style requests can be added here if needed
  // Note: updateDocumentStyle has limited fields available
  return []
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

  // Add document-level style customizations first
  builder.requests.push(...createDocumentStyleRequests())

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
      processCodeBlock(builder, node)
      break
    case 'table':
      processTable(builder, node)
      break
    case 'thematicBreak':
      processHorizontalRule(builder)
      break
    case 'html':
      // HTML blocks - render as code block for visibility
      processHtmlBlock(builder, node as { type: 'html'; value: string })
      break
    case 'definition':
      // Link reference definitions - these are metadata, skip silently
      break
    default:
      // Log unknown node types for debugging and render as plain text
      logger.warn('Unknown block node type in processNode', {
        nodeType: (node as any).type,
        nodePreview: JSON.stringify(node).substring(0, 200)
      })
      // Try to extract and render any text content
      if ('value' in node && typeof (node as any).value === 'string') {
        const startIndex = builder.index
        insertText(builder, (node as any).value + '\n')
        const endIndex = builder.index
        builder.requests.push({
          updateParagraphStyle: {
            range: { startIndex, endIndex },
            paragraphStyle: {
              lineSpacing: DOCUMENT_STYLES.lineSpacing,
              spaceBelow: { magnitude: 11, unit: 'PT' },
            },
            fields: 'lineSpacing,spaceBelow',
          },
        })
      }
      break
  }
}

function processHtmlBlock(
  builder: DocBuilder,
  node: { type: 'html'; value: string }
): void {
  // Render HTML blocks as preformatted text so users can see what was in the markdown
  const startIndex = builder.index
  insertText(builder, node.value + '\n')
  const endIndex = builder.index

  // Style as code block with light background
  builder.requests.push({
    updateTextStyle: {
      range: { startIndex, endIndex },
      textStyle: {
        weightedFontFamily: { fontFamily: DOCUMENT_STYLES.fonts.code },
        fontSize: { magnitude: DOCUMENT_STYLES.fonts.codeSize, unit: 'PT' },
        foregroundColor: { color: { rgbColor: DOCUMENT_STYLES.colors.codeText } },
      },
      fields: 'weightedFontFamily,fontSize,foregroundColor',
    },
  })

  builder.requests.push({
    updateParagraphStyle: {
      range: { startIndex, endIndex },
      paragraphStyle: {
        indentStart: { magnitude: 12, unit: 'PT' },
        indentEnd: { magnitude: 12, unit: 'PT' },
        spaceBelow: { magnitude: 11, unit: 'PT' },
        shading: {
          backgroundColor: { color: { rgbColor: DOCUMENT_STYLES.colors.codeBackground } },
        },
      },
      fields: 'indentStart,indentEnd,spaceBelow,shading',
    },
  })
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

  // Get heading style config
  const headingKey = `h${node.depth}` as keyof typeof DOCUMENT_STYLES.headings
  const headingStyle = DOCUMENT_STYLES.headings[headingKey] || DOCUMENT_STYLES.headings.h6

  // Build paragraph style with optional border
  const paragraphStyle: docs_v1.Schema$ParagraphStyle = {
    lineSpacing: DOCUMENT_STYLES.lineSpacing,
    spaceAbove: node.depth <= 2
      ? { magnitude: 18, unit: 'PT' }
      : { magnitude: 14, unit: 'PT' },
    spaceBelow: { magnitude: 8, unit: 'PT' },
  }

  let fields = 'lineSpacing,spaceAbove,spaceBelow'

  // Add bottom border for H1 and H2 (matching preview's border-b)
  if (headingStyle.borderWidth > 0) {
    paragraphStyle.borderBottom = {
      color: { color: { rgbColor: DOCUMENT_STYLES.colors.headingBorder } },
      width: { magnitude: headingStyle.borderWidth, unit: 'PT' },
      dashStyle: 'SOLID',
      padding: { magnitude: 6, unit: 'PT' },
    }
    fields += ',borderBottom'
  }

  // Apply paragraph style
  builder.requests.push({
    updateParagraphStyle: {
      range: { startIndex, endIndex },
      paragraphStyle,
      fields,
    },
  })

  // Apply text style (font size, bold, color)
  builder.requests.push({
    updateTextStyle: {
      range: { startIndex, endIndex: endIndex - 1 }, // Exclude newline
      textStyle: {
        bold: headingStyle.bold,
        fontSize: { magnitude: headingStyle.size, unit: 'PT' },
        foregroundColor: { color: { rgbColor: DOCUMENT_STYLES.colors.headingText } },
        weightedFontFamily: { fontFamily: DOCUMENT_STYLES.fonts.body, weight: 700 },
      },
      fields: 'bold,fontSize,foregroundColor,weightedFontFamily',
    },
  })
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
              width: { magnitude: 468, unit: 'PT' }, // 6.5 inches (professional doc width)
              height: { magnitude: 351, unit: 'PT' }, // 4:3 aspect ratio
            },
          },
        })
        builder.index += 1

        // Add paragraph spacing after image
        const imgParaStart = builder.index
        insertText(builder, '\n')
        const imgParaEnd = builder.index

        builder.requests.push({
          updateParagraphStyle: {
            range: { startIndex: imgParaStart, endIndex: imgParaEnd },
            paragraphStyle: {
              spaceBelow: { magnitude: 11, unit: 'PT' },
            },
            fields: 'spaceBelow',
          },
        })
        return
      }
    }
  }

  const startIndex = builder.index
  const runs = extractTextRuns(node.children)

  for (const run of runs) {
    insertTextRun(builder, run)
  }
  insertText(builder, '\n')

  const endIndex = builder.index

  // Apply professional paragraph styling
  builder.requests.push({
    updateParagraphStyle: {
      range: { startIndex, endIndex },
      paragraphStyle: {
        lineSpacing: DOCUMENT_STYLES.lineSpacing,
        spaceBelow: { magnitude: 11, unit: 'PT' },
      },
      fields: 'lineSpacing,spaceBelow',
    },
  })
}

function processList(
  builder: DocBuilder,
  node: { type: 'list'; ordered?: boolean | null; children: Content[] },
  mermaidImages: Array<{ placeholder: string; imageUrl: string }>
): void {
  const bulletPreset = node.ordered === true
    ? 'NUMBERED_DECIMAL_NESTED'
    : 'BULLET_DISC_CIRCLE_SQUARE'

  const listStartIndex = builder.index

  // Track which items are task items (shouldn't get bullet formatting)
  const taskItemRanges: Array<{ start: number; end: number }> = []
  const regularItemRanges: Array<{ start: number; end: number }> = []

  for (const item of node.children) {
    if (item.type === 'listItem') {
      const itemStartIndex = builder.index

      // Check if this is a task item (has checked property)
      const listItem = item as { type: 'listItem'; checked?: boolean | null; children: Content[] }
      const isTaskItem = listItem.checked !== null && listItem.checked !== undefined

      // Add checkbox for task items
      if (isTaskItem) {
        const checkbox = listItem.checked ? '☑ ' : '☐ '
        insertText(builder, checkbox)
      }

      for (const child of item.children) {
        if (child.type === 'paragraph') {
          const runs = extractTextRuns(child.children)
          for (const run of runs) {
            insertTextRun(builder, run)
          }
        } else if (child.type === 'list') {
          // Nested list - process recursively
          processList(builder, child, mermaidImages)
        }
      }
      insertText(builder, '\n')

      const itemEndIndex = builder.index

      if (isTaskItem) {
        taskItemRanges.push({ start: itemStartIndex, end: itemEndIndex })
      } else {
        regularItemRanges.push({ start: itemStartIndex, end: itemEndIndex })
      }
    }
  }

  // Apply bullet/numbering to ALL list items (including task items)
  // Task items will have checkbox prefix but same bullet structure
  const allItemRanges = [...regularItemRanges, ...taskItemRanges]
  for (const range of allItemRanges) {
    builder.requests.push({
      createParagraphBullets: {
        range: { startIndex: range.start, endIndex: range.end },
        bulletPreset,
      },
    })
  }

  const listEndIndex = builder.index

  // Add spacing after entire list
  builder.requests.push({
    updateParagraphStyle: {
      range: { startIndex: listStartIndex, endIndex: listEndIndex },
      paragraphStyle: {
        lineSpacing: DOCUMENT_STYLES.lineSpacing,
        spaceBelow: { magnitude: 11, unit: 'PT' },
      },
      fields: 'lineSpacing,spaceBelow',
    },
  })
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

  // GitHub-style blockquote:
  // - Gray left border (4px)
  // - No background (clean look)
  // - Proper padding with indents
  builder.requests.push({
    updateParagraphStyle: {
      range: { startIndex, endIndex },
      paragraphStyle: {
        indentStart: { magnitude: 16, unit: 'PT' },  // 16px padding in CSS
        indentEnd: { magnitude: 16, unit: 'PT' },
        lineSpacing: DOCUMENT_STYLES.lineSpacing,
        spaceAbove: { magnitude: 0, unit: 'PT' },
        spaceBelow: { magnitude: 0, unit: 'PT' },
        borderLeft: {
          color: { color: { rgbColor: DOCUMENT_STYLES.colors.blockquoteBorder } },
          width: { magnitude: 4, unit: 'PT' },
          dashStyle: 'SOLID',
          padding: { magnitude: 0, unit: 'PT' },
        },
      },
      fields: 'indentStart,indentEnd,lineSpacing,spaceAbove,spaceBelow,borderLeft',
    },
  })

  // Blockquote text style - gray color only (GitHub style, no italic)
  builder.requests.push({
    updateTextStyle: {
      range: { startIndex, endIndex },
      textStyle: {
        foregroundColor: {
          color: { rgbColor: DOCUMENT_STYLES.colors.blockquoteText },
        },
      },
      fields: 'foregroundColor',
    },
  })
}

function processCodeBlock(
  builder: DocBuilder,
  node: { type: 'code'; lang?: string | null; value: string }
): void {
  // Skip mermaid blocks (converted to images)
  if (node.lang === 'mermaid') {
    return
  }

  const blockStartIndex = builder.index

  // Add language badge if language is specified (matching preview)
  if (node.lang) {
    const langBadgeStart = builder.index
    insertText(builder, node.lang.toUpperCase() + '\n')
    const langBadgeEnd = builder.index

    // Style the language badge - small, subtle gray (GitHub style)
    builder.requests.push({
      updateTextStyle: {
        range: { startIndex: langBadgeStart, endIndex: langBadgeEnd - 1 },
        textStyle: {
          weightedFontFamily: { fontFamily: DOCUMENT_STYLES.fonts.code },
          fontSize: { magnitude: 8, unit: 'PT' },
          foregroundColor: { color: { rgbColor: DOCUMENT_STYLES.colors.blockquoteText } },
          bold: false,
        },
        fields: 'weightedFontFamily,fontSize,foregroundColor,bold',
      },
    })

    // Right-align the badge and apply light background to badge line
    builder.requests.push({
      updateParagraphStyle: {
        range: { startIndex: langBadgeStart, endIndex: langBadgeEnd },
        paragraphStyle: {
          alignment: 'END',
          spaceBelow: { magnitude: 0, unit: 'PT' },
          indentStart: { magnitude: 12, unit: 'PT' },
          indentEnd: { magnitude: 12, unit: 'PT' },
          shading: {
            backgroundColor: { color: { rgbColor: DOCUMENT_STYLES.colors.codeBackground } },
          },
        },
        fields: 'alignment,spaceBelow,indentStart,indentEnd,shading',
      },
    })
  }

  // Insert the code content with syntax highlighting
  const codeStartIndex = builder.index

  // Check if syntax highlighting is supported for this language
  const shouldHighlight = node.lang && isLanguageSupported(node.lang)
  let highlightingApplied = false

  if (shouldHighlight && node.lang) {
    try {
      // Tokenize the code for syntax highlighting
      const tokens = tokenize(node.value, node.lang)

      // Track token positions for applying colors later
      // We'll batch consecutive tokens with the same color
      const tokenRanges: Array<{ start: number; end: number; colorKey: string; color: { red: number; green: number; blue: number } }> = []

      // First pass: Insert all text and track positions
      for (const token of tokens) {
        const tokenStart = builder.index
        insertText(builder, token.text)
        const tokenEnd = builder.index

        // Only track non-plain tokens for color application
        if (token.type !== 'plain') {
          const tokenColor = getTokenColor(token.type)
          const colorKey = `${tokenColor.red}-${tokenColor.green}-${tokenColor.blue}`
          tokenRanges.push({ start: tokenStart, end: tokenEnd, colorKey, color: tokenColor })
        }
      }

      // Add trailing newline
      insertText(builder, '\n')
      const codeEndIndex = builder.index

      // Apply base styling to entire code block FIRST
      builder.requests.push({
        updateTextStyle: {
          range: { startIndex: codeStartIndex, endIndex: codeEndIndex },
          textStyle: {
            weightedFontFamily: { fontFamily: DOCUMENT_STYLES.fonts.code },
            fontSize: { magnitude: DOCUMENT_STYLES.fonts.codeSize, unit: 'PT' },
            foregroundColor: { color: { rgbColor: DOCUMENT_STYLES.colors.codeText } },
          },
          fields: 'weightedFontFamily,fontSize,foregroundColor',
        },
      })

      // Batch consecutive tokens with the same color to reduce API requests
      // Group by color and merge adjacent ranges
      const batchedRanges: Array<{ start: number; end: number; color: { red: number; green: number; blue: number } }> = []

      for (const range of tokenRanges) {
        const lastBatch = batchedRanges[batchedRanges.length - 1]

        // Merge if same color and adjacent (or within 1 char gap for punctuation)
        if (lastBatch &&
            lastBatch.color.red === range.color.red &&
            lastBatch.color.green === range.color.green &&
            lastBatch.color.blue === range.color.blue &&
            range.start <= lastBatch.end + 1) {
          lastBatch.end = range.end
        } else {
          batchedRanges.push({ ...range })
        }
      }

      // Apply batched syntax highlighting colors
      for (const range of batchedRanges) {
        builder.requests.push({
          updateTextStyle: {
            range: { startIndex: range.start, endIndex: range.end },
            textStyle: {
              foregroundColor: { color: { rgbColor: range.color } },
            },
            fields: 'foregroundColor',
          },
        })
      }

      highlightingApplied = true
      logger.debug('Syntax highlighting applied', {
        language: node.lang,
        tokenCount: tokens.length,
        batchedRequestCount: batchedRanges.length,
        reductionPercent: tokenRanges.length > 0
          ? Math.round((1 - batchedRanges.length / tokenRanges.length) * 100)
          : 0
      })
    } catch (error) {
      // Graceful degradation: if syntax highlighting fails, fall back to plain text
      logger.warn('Syntax highlighting failed, falling back to plain text', {
        language: node.lang,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
      highlightingApplied = false
    }
  }

  // If highlighting wasn't applied (not supported, failed, or not requested), insert as plain text
  if (!highlightingApplied) {
    if (builder.index === codeStartIndex) {
      // Only insert if we haven't already (in case highlighting partially failed)
      // Prevent Google Docs Smart Chip auto-detection by inserting zero-width spaces
      // after certain patterns (hashes, UUIDs, structured data)
      const sanitizedCode = preventSmartChipDetection(node.value)
      insertText(builder, sanitizedCode + '\n')
    }
  }

  const codeEndIndex = builder.index

  // Apply base code styling for non-highlighted code
  if (!highlightingApplied) {
    builder.requests.push({
      updateTextStyle: {
        range: { startIndex: codeStartIndex, endIndex: codeEndIndex },
        textStyle: {
          weightedFontFamily: { fontFamily: DOCUMENT_STYLES.fonts.code },
          fontSize: { magnitude: DOCUMENT_STYLES.fonts.codeSize, unit: 'PT' },
          foregroundColor: { color: { rgbColor: DOCUMENT_STYLES.colors.codeText } },
        },
        fields: 'weightedFontFamily,fontSize,foregroundColor',
      },
    })
  }

  // Add paragraph styling with shading for proper code block background
  builder.requests.push({
    updateParagraphStyle: {
      range: { startIndex: codeStartIndex, endIndex: codeEndIndex },
      paragraphStyle: {
        indentStart: { magnitude: 12, unit: 'PT' },
        indentEnd: { magnitude: 12, unit: 'PT' },
        spaceAbove: { magnitude: 8, unit: 'PT' },
        spaceBelow: { magnitude: 14, unit: 'PT' },
        lineSpacing: 120,
        // Use paragraph shading for block-level background (not text backgroundColor)
        shading: {
          backgroundColor: { color: { rgbColor: DOCUMENT_STYLES.colors.codeBackground } },
        },
      },
      fields: 'indentStart,indentEnd,spaceAbove,spaceBelow,lineSpacing,shading',
    },
  })
}

function processTable(builder: DocBuilder, node: Table): void {
  const numRows = node.children.length
  const numCols = node.children[0]?.children.length || 0

  logger.debug('Processing table', {
    numRows,
    numCols,
    currentIndex: builder.index
  })

  if (numRows === 0 || numCols === 0) {
    logger.warn('Empty table encountered')
    return
  }

  // Extract all cell contents first
  const cellContents: string[][] = []
  for (const row of node.children) {
    const tableRow = row as TableRow
    const rowContents: string[] = []
    for (let c = 0; c < numCols; c++) {
      const cell = tableRow.children[c] as TableCell | undefined
      rowContents.push(cell ? extractPlainText(cell.children) : '')
    }
    cellContents.push(rowContents)
  }

  const tableStartIndex = builder.index

  logger.debug('Inserting table', {
    tableStartIndex,
    numRows,
    numCols
  })

  // First, insert a newline that will end up AFTER the table
  // This creates a paragraph for subsequent content to be inserted into
  // When we insert the table at the same index, this newline gets pushed after the table
  builder.requests.push({
    insertText: {
      location: { index: tableStartIndex },
      text: '\n',
    },
  })

  // Insert the table at the same index (pushes the newline after the table)
  // Following the pattern from: https://gist.github.com/tanaikech/3b5ac06747c8771f70afd3496278b04b
  builder.requests.push({
    insertTable: {
      rows: numRows,
      columns: numCols,
      location: { index: tableStartIndex },
    },
  })

  logger.debug('Table structure created', {
    tableAt: tableStartIndex
  })

  // After insertTable, each cell contains an empty paragraph.
  // Structure: TABLE -> ROW -> CELL -> PARAGRAPH (empty)
  //
  // Google Docs table structure (from tanaikech's research):
  // https://gist.github.com/tanaikech/3b5ac06747c8771f70afd3496278b04b
  // - TABLE element at tableStartIndex
  // - First cell paragraph is at offset +4 from table start
  // - Each ROW adds (1 + 2*numCols) indices
  // - Each CELL adds 2 indices
  //
  // For a table at index T with C columns:
  // - Cell (r, c) content position = T + 4 + r * (1 + 2*C) + c * 2
  //
  // We insert text at the paragraph position in each cell.

  // Track total content length added to adjust indices
  let totalContentAdded = 0

  logger.debug('Inserting table cell content', {
    tableStartIndex,
    numRows,
    numCols,
    cellContentsPreview: cellContents.map(row => row.map(cell => cell.substring(0, 20)))
  })

  for (let r = 0; r < numRows; r++) {
    for (let c = 0; c < numCols; c++) {
      const content = cellContents[r][c]
      if (content) {
        // Calculate cell content position
        // Based on Google Docs table structure: T + 4 + r * (2*C + 1) + c * 2
        // See: https://gist.github.com/tanaikech/3b5ac06747c8771f70afd3496278b04b
        const cellIndex = tableStartIndex + 4 + r * (1 + 2 * numCols) + 2 * c + totalContentAdded

        logger.debug('Inserting cell content', {
          row: r,
          col: c,
          cellIndex,
          contentLength: content.length,
          totalContentAddedBefore: totalContentAdded,
          content: content.substring(0, 50)
        })

        builder.requests.push({
          insertText: {
            location: { index: cellIndex },
            text: content,
          },
        })

        totalContentAdded += content.length
      }
    }
  }

  // Calculate the end of the table for builder.index
  // Structure: 1 (auto-inserted newline) + 1 (table) + numRows * (1 (row) + numCols * 2 (cell + para))
  // Based on the gist pattern, each row adds (1 + 2*numCols) indices
  const emptyTableSize = 2 + numRows * (1 + numCols * 2)

  // The table end is at: tableStartIndex + emptyTableSize + totalContentAdded
  const tableEndIndex = tableStartIndex + emptyTableSize + totalContentAdded

  logger.debug('Table end index calculated', {
    tableStartIndex,
    emptyTableSize,
    totalContentAdded,
    tableEndIndex
  })

  // Style header row cells (first row) with bold and background
  for (let c = 0; c < numCols; c++) {
    const headerContent = cellContents[0][c]
    const headerCellStart = tableStartIndex + 4 + 2 * c
    // Adjust for content added in previous cells of header row
    let contentBeforeThisCell = 0
    for (let prevC = 0; prevC < c; prevC++) {
      contentBeforeThisCell += cellContents[0][prevC].length
    }
    const adjustedStart = headerCellStart + contentBeforeThisCell
    const adjustedEnd = adjustedStart + headerContent.length

    if (headerContent) {
      builder.requests.push({
        updateTextStyle: {
          range: { startIndex: adjustedStart, endIndex: adjustedEnd },
          textStyle: {
            bold: true,
          },
          fields: 'bold',
        },
      })
    }
  }

  // Style the entire table with borders using updateTableCellStyle
  // Apply to all cells
  // Note: Google Docs auto-inserts a newline before the table, so actual table start is at tableStartIndex + 1
  // See: https://developers.google.com/workspace/docs/api/how-tos/tables
  builder.requests.push({
    updateTableCellStyle: {
      tableStartLocation: { index: tableStartIndex + 1 },
      tableCellStyle: {
        borderTop: {
          color: { color: { rgbColor: DOCUMENT_STYLES.colors.tableBorder } },
          width: { magnitude: 1, unit: 'PT' },
          dashStyle: 'SOLID',
        },
        borderBottom: {
          color: { color: { rgbColor: DOCUMENT_STYLES.colors.tableBorder } },
          width: { magnitude: 1, unit: 'PT' },
          dashStyle: 'SOLID',
        },
        borderLeft: {
          color: { color: { rgbColor: DOCUMENT_STYLES.colors.tableBorder } },
          width: { magnitude: 1, unit: 'PT' },
          dashStyle: 'SOLID',
        },
        borderRight: {
          color: { color: { rgbColor: DOCUMENT_STYLES.colors.tableBorder } },
          width: { magnitude: 1, unit: 'PT' },
          dashStyle: 'SOLID',
        },
        paddingTop: { magnitude: 4.5, unit: 'PT' },    // 6px in CSS
        paddingBottom: { magnitude: 4.5, unit: 'PT' },
        paddingLeft: { magnitude: 9.75, unit: 'PT' },  // 13px in CSS
        paddingRight: { magnitude: 9.75, unit: 'PT' },
      },
      fields: 'borderTop,borderBottom,borderLeft,borderRight,paddingTop,paddingBottom,paddingLeft,paddingRight',
    },
  })

  // Style header row background
  builder.requests.push({
    updateTableCellStyle: {
      tableRange: {
        tableCellLocation: {
          tableStartLocation: { index: tableStartIndex + 1 },
          rowIndex: 0,
          columnIndex: 0,
        },
        rowSpan: 1,
        columnSpan: numCols,
      },
      tableCellStyle: {
        backgroundColor: { color: { rgbColor: DOCUMENT_STYLES.colors.tableHeaderBg } },
      },
      fields: 'backgroundColor',
    },
  })

  // Set builder.index to after the table AND our trailing newline
  // The '\n' we inserted at the start is now at tableEndIndex, so next content goes at tableEndIndex + 1
  builder.index = tableEndIndex + 1

  logger.debug('Table processing complete', {
    newBuilderIndex: builder.index,
    totalRequestsNow: builder.requests.length
  })
}

function processHorizontalRule(builder: DocBuilder): void {
  const startIndex = builder.index
  insertText(builder, '\n')
  const endIndex = builder.index

  // Horizontal rule as bottom border on empty paragraph
  builder.requests.push({
    updateParagraphStyle: {
      range: { startIndex, endIndex },
      paragraphStyle: {
        borderBottom: {
          color: { color: { rgbColor: DOCUMENT_STYLES.colors.tableBorder } },
          width: { magnitude: 1, unit: 'PT' },
          padding: { magnitude: 4, unit: 'PT' },
          dashStyle: 'SOLID',
        },
        spaceBelow: { magnitude: 11, unit: 'PT' },
      },
      fields: 'borderBottom,spaceBelow',
    },
  })
}

// URL regex for auto-linking bare URLs
const URL_REGEX = /\b(https?:\/\/[^\s<>\[\]()]+(?:\([^\s<>\[\]()]*\))?[^\s<>\[\]().,;:!?'"]*)/g

/**
 * Prevents Google Docs Smart Chip auto-detection in code blocks by inserting
 * zero-width spaces (U+200B) after patterns that trigger Smart Chips.
 *
 * Smart Chips are automatically created for:
 * - Long hex strings (hashes, checksums)
 * - UUIDs
 * - Structured data with labels (KEY : VALUE format)
 * - Date/time stamps
 *
 * Zero-width spaces are invisible but break pattern matching.
 */
function preventSmartChipDetection(text: string): string {
  const ZWSP = '\u200B' // Zero-width space

  // Pattern 1: After colons in structured data (KEY : VALUE)
  // This prevents "REPORT ID : ..." from being detected
  text = text.replace(/(\w+\s*):(\s+)/g, `$1:${ZWSP}$2`)

  // Pattern 2: Within long hex strings (every 16 chars to break pattern)
  // This prevents hash detection while keeping readability
  text = text.replace(/\b([0-9a-f]{16})([0-9a-f]{16,})\b/gi, `$1${ZWSP}$2`)

  // Pattern 3: Within UUIDs (after each segment)
  // Format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
  text = text.replace(/\b([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\b/gi,
    `$1-${ZWSP}$2-${ZWSP}$3-${ZWSP}$4-${ZWSP}$5`)

  // Pattern 4: After "seq=" to prevent sequence number detection
  text = text.replace(/\bseq=(\d+)/g, `seq=${ZWSP}$1`)

  logger.debug('Applied Smart Chip prevention', {
    originalLength: text.length,
    zwspCount: (text.match(/\u200B/g) || []).length
  })

  return text
}

function extractTextRuns(nodes: PhrasingContent[]): TextRun[] {
  const runs: TextRun[] = []

  for (const node of nodes) {
    switch (node.type) {
      case 'text':
        // Auto-link bare URLs in text
        const text = node.value
        const urlMatches: Array<{ index: number; length: number; url: string }> = []
        let match: RegExpExecArray | null

        URL_REGEX.lastIndex = 0 // Reset regex state
        while ((match = URL_REGEX.exec(text)) !== null) {
          urlMatches.push({ index: match.index, length: match[0].length, url: match[1] })
        }

        if (urlMatches.length === 0) {
          // No URLs found, just add the text normally
          runs.push({ text: node.value })
        } else {
          // Split text around URLs
          let lastIndex = 0
          for (const urlMatch of urlMatches) {
            // Add text before the URL
            if (urlMatch.index > lastIndex) {
              runs.push({ text: text.slice(lastIndex, urlMatch.index) })
            }
            // Add the URL as a link
            runs.push({ text: urlMatch.url, link: urlMatch.url })
            lastIndex = urlMatch.index + urlMatch.length
          }
          // Add remaining text after last URL
          if (lastIndex < text.length) {
            runs.push({ text: text.slice(lastIndex) })
          }
        }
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
      case 'image':
        // Handle inline images - we'll insert the image, using alt text as fallback
        const imgNode = node as { type: 'image'; url: string; alt?: string; title?: string }
        runs.push({
          text: imgNode.alt || 'Image',
          imageUrl: imgNode.url,
          imageAlt: imgNode.alt,
        })
        break
      case 'delete':
        // Strikethrough (GFM extension)
        for (const child of node.children) {
          if (child.type === 'text') {
            runs.push({ text: child.value, strikethrough: true })
          } else {
            const nested = extractTextRuns([child])
            for (const r of nested) {
              runs.push({ ...r, strikethrough: true })
            }
          }
        }
        break
      case 'break':
        // Hard line break (from `\` at end of line or two trailing spaces)
        // Insert a line break without creating a new paragraph
        runs.push({ text: '\n' })
        break
      default:
        // Log unknown node types for debugging
        logger.warn('Unknown inline node type in extractTextRuns', { nodeType: (node as any).type })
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
  // Handle images separately
  if (run.imageUrl) {
    builder.requests.push({
      insertInlineImage: {
        location: { index: builder.index },
        uri: run.imageUrl,
        objectSize: {
          // Default size - Google Docs will scale proportionally
          width: { magnitude: 400, unit: 'PT' },
        },
      },
    })
    // Image takes 1 index
    builder.index += 1
    return
  }

  if (!run.text) return

  const startIndex = builder.index
  insertText(builder, run.text)
  const endIndex = builder.index

  // ALWAYS apply text style to prevent inheriting previous styles
  const textStyle: docs_v1.Schema$TextStyle = {}
  const fields: string[] = []

  // Explicitly set bold/italic/underline to prevent inheritance from previous text
  textStyle.bold = run.bold || false
  fields.push('bold')

  textStyle.italic = run.italic || false
  fields.push('italic')

  // CRITICAL: Explicitly set underline to prevent inheritance from previous links
  textStyle.underline = run.link ? true : false
  fields.push('underline')

  if (run.strikethrough) {
    textStyle.strikethrough = true
    fields.push('strikethrough')
  }

  if (run.code) {
    // Inline code styling - light gray bg with same color as body text
    textStyle.weightedFontFamily = { fontFamily: DOCUMENT_STYLES.fonts.code }
    textStyle.fontSize = { magnitude: DOCUMENT_STYLES.fonts.codeSize, unit: 'PT' }
    textStyle.backgroundColor = {
      color: { rgbColor: DOCUMENT_STYLES.colors.inlineCodeBg },
    }
    textStyle.foregroundColor = {
      color: { rgbColor: DOCUMENT_STYLES.colors.inlineCodeText },
    }
    fields.push('weightedFontFamily', 'fontSize', 'backgroundColor', 'foregroundColor')
  }

  if (run.link) {
    textStyle.link = { url: run.link }
    textStyle.foregroundColor = {
      color: { rgbColor: DOCUMENT_STYLES.colors.link },
    }
    // underline already set to true above
    fields.push('link', 'foregroundColor')
  }

  // Always apply style update to prevent inheriting previous formatting
  builder.requests.push({
    updateTextStyle: {
      range: { startIndex, endIndex },
      textStyle,
      fields: fields.join(','),
    },
  })
}
