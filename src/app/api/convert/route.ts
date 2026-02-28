import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { extractMermaidBlocks, renderMermaidToPng } from '@/lib/mermaid'
import { createGoogleDoc } from '@/lib/google-docs'
import { uploadImageToDrive } from '@/lib/storage'
import { randomUUID } from 'crypto'
import { createLogger } from '@/lib/logger'

const logger = createLogger('convert-api')

// Helper to count markdown elements
function countMarkdownElements(markdown: string) {
  const codeBlockCount = (markdown.match(/```[\s\S]*?```/g) || []).length
  const tableCount = (markdown.match(/^\|.+\|$/gm) || []).filter((_, i, arr) =>
    i === 0 || !arr[i-1]?.includes('|')
  ).length / 2 // Rough estimate (header + separator = 1 table start)
  const imageCount = (markdown.match(/!\[.*?\]\(.*?\)/g) || []).length
  const wordCount = markdown.split(/\s+/).filter(Boolean).length
  const characterCount = markdown.length

  return { codeBlockCount, tableCount: Math.floor(tableCount), imageCount, wordCount, characterCount }
}

export async function POST(request: NextRequest) {
  const conversionStart = Date.now()

  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      logger.warn('Unauthorized conversion attempt')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    logger.info('Starting conversion request', {
      userId: session.user.id
    })

    // Get user's Google account tokens
    const account = await prisma.account.findFirst({
      where: {
        userId: session.user.id,
        provider: 'google',
      },
    })

    if (!account?.access_token) {
      logger.error('Google account not linked', {
        userId: session.user.id
      })
      return NextResponse.json(
        { error: 'Google account not linked' },
        { status: 401 }
      )
    }

    const { title, markdown } = await request.json()

    if (!title || !markdown) {
      logger.error('Missing title or markdown', {
        userId: session.user.id,
        hasTitle: !!title,
        hasMarkdown: !!markdown
      })
      return NextResponse.json(
        { error: 'Title and markdown content are required' },
        { status: 400 }
      )
    }

    // Count markdown elements for metrics
    const contentMetrics = countMarkdownElements(markdown)

    logger.info('Conversion request validated', {
      userId: session.user.id,
      title,
      markdownLength: markdown.length,
      ...contentMetrics
    })

    // Create document record with initial metrics
    const document = await prisma.document.create({
      data: {
        userId: session.user.id,
        title,
        markdownContent: markdown,
        status: 'converting',
        wordCount: contentMetrics.wordCount,
        characterCount: contentMetrics.characterCount,
        codeBlockCount: contentMetrics.codeBlockCount,
        tableCount: contentMetrics.tableCount,
        imageCount: contentMetrics.imageCount,
      },
    })

    try {
      // Extract and render mermaid diagrams
      logger.info('Extracting mermaid blocks', {
        documentId: document.id
      })

      const { blocks, cleanMarkdown } = extractMermaidBlocks(markdown)
      const mermaidCount = blocks.length

      logger.info('Mermaid blocks extracted', {
        documentId: document.id,
        blockCount: mermaidCount,
        cleanMarkdownLength: cleanMarkdown.length
      })

      const mermaidImages: Array<{ placeholder: string; imageUrl: string }> = []
      const mermaidStart = Date.now()

      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i]
        logger.debug('Rendering mermaid diagram', {
          documentId: document.id,
          diagramIndex: i,
          codeLength: block.code.length
        })

        const pngBuffer = await renderMermaidToPng(block.code)
        const filename = `${document.id}-${i}-${randomUUID()}.png`
        const imageUrl = await uploadImageToDrive(
          account.access_token,
          account.refresh_token,
          pngBuffer,
          filename
        )

        logger.debug('Mermaid diagram uploaded', {
          documentId: document.id,
          diagramIndex: i,
          imageUrl
        })

        mermaidImages.push({
          placeholder: `{{MERMAID_DIAGRAM_${i}}}`,
          imageUrl,
        })
      }

      const mermaidRenderMs = Date.now() - mermaidStart

      // Create Google Doc
      logger.info('Creating Google Doc', {
        documentId: document.id,
        userId: session.user.id,
        title,
        mermaidImageCount: mermaidImages.length
      })

      const apiStart = Date.now()
      const { docId, docUrl } = await createGoogleDoc(
        session.user.id,
        title,
        cleanMarkdown,
        mermaidImages
      )
      const apiRequestMs = Date.now() - apiStart

      const conversionTimeMs = Date.now() - conversionStart

      logger.info('Google Doc created successfully', {
        documentId: document.id,
        docId,
        docUrl,
        conversionTimeMs,
        mermaidRenderMs,
        apiRequestMs
      })

      // Update document record with all metrics
      await prisma.document.update({
        where: { id: document.id },
        data: {
          googleDocId: docId,
          googleDocUrl: docUrl,
          status: 'completed',
          mermaidCount,
          conversionTimeMs,
          mermaidRenderMs,
          apiRequestMs,
        },
      })

      logger.info('Document conversion completed successfully', {
        documentId: document.id,
        userId: session.user.id,
        conversionTimeMs
      })

      return NextResponse.json({
        success: true,
        documentId: document.id,
        googleDocUrl: docUrl,
        metrics: {
          conversionTimeMs,
          mermaidRenderMs,
          apiRequestMs,
        }
      })
    } catch (error: any) {
      const conversionTimeMs = Date.now() - conversionStart

      logger.error('Document conversion failed', {
        documentId: document.id,
        userId: session.user.id,
        error: error.message,
        stack: error.stack,
        conversionTimeMs
      })

      // Update status to failed with error message
      await prisma.document.update({
        where: { id: document.id },
        data: {
          status: 'failed',
          errorMessage: error.message,
          conversionTimeMs,
        },
      })
      throw error
    }
  } catch (error: any) {
    logger.error('Conversion error', {
      error: error.message,
      stack: error.stack
    })

    return NextResponse.json(
      { error: 'Failed to convert document' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Parse pagination params
    const searchParams = request.nextUrl.searchParams
    const limit = Math.min(20, Math.max(1, parseInt(searchParams.get('limit') || '5')))

    const documents = await prisma.document.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
        googleDocUrl: true,
      },
    })

    return NextResponse.json({ documents })
  } catch (error) {
    console.error('Fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch documents' },
      { status: 500 }
    )
  }
}
