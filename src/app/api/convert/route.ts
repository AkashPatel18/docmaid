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

export async function POST(request: NextRequest) {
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

    logger.info('Conversion request validated', {
      userId: session.user.id,
      title,
      markdownLength: markdown.length
    })

    // Create document record
    const document = await prisma.document.create({
      data: {
        userId: session.user.id,
        title,
        markdownContent: markdown,
        status: 'converting',
      },
    })

    try {
      // Extract and render mermaid diagrams
      logger.info('Extracting mermaid blocks', {
        documentId: document.id
      })

      const { blocks, cleanMarkdown } = extractMermaidBlocks(markdown)

      logger.info('Mermaid blocks extracted', {
        documentId: document.id,
        blockCount: blocks.length,
        cleanMarkdownLength: cleanMarkdown.length
      })

      const mermaidImages: Array<{ placeholder: string; imageUrl: string }> = []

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

      // Create Google Doc
      logger.info('Creating Google Doc', {
        documentId: document.id,
        userId: session.user.id,
        title,
        mermaidImageCount: mermaidImages.length
      })

      const { docId, docUrl } = await createGoogleDoc(
        session.user.id,
        title,
        cleanMarkdown,
        mermaidImages
      )

      logger.info('Google Doc created successfully', {
        documentId: document.id,
        docId,
        docUrl
      })

      // Update document record
      await prisma.document.update({
        where: { id: document.id },
        data: {
          googleDocId: docId,
          googleDocUrl: docUrl,
          status: 'completed',
        },
      })

      logger.info('Document conversion completed successfully', {
        documentId: document.id,
        userId: session.user.id
      })

      return NextResponse.json({
        success: true,
        documentId: document.id,
        googleDocUrl: docUrl,
      })
    } catch (error: any) {
      logger.error('Document conversion failed', {
        documentId: document.id,
        userId: session.user.id,
        error: error.message,
        stack: error.stack
      })

      // Update status to failed
      await prisma.document.update({
        where: { id: document.id },
        data: { status: 'failed' },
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

    const documents = await prisma.document.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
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
