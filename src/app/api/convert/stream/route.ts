import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { extractMermaidBlocks, renderMermaidToPng } from '@/lib/mermaid'
import { createGoogleDoc } from '@/lib/google-docs'
import { uploadImageToDrive } from '@/lib/storage'
import { randomUUID } from 'crypto'
import { createLogger } from '@/lib/logger'
import { checkRateLimit, getClientId, rateLimitHeaders } from '@/lib/rate-limit'
import { convertRequestSchema, validateMermaidLimits, LIMITS } from '@/lib/validation'

const logger = createLogger('convert-stream')

// Helper to count markdown elements
function countMarkdownElements(markdown: string) {
  const codeBlockCount = (markdown.match(/```[\s\S]*?```/g) || []).length
  const tableCount = (markdown.match(/^\|.+\|$/gm) || []).filter((_, i, arr) =>
    i === 0 || !arr[i-1]?.includes('|')
  ).length / 2
  const imageCount = (markdown.match(/!\[.*?\]\(.*?\)/g) || []).length
  const wordCount = markdown.split(/\s+/).filter(Boolean).length
  const characterCount = markdown.length

  return { codeBlockCount, tableCount: Math.floor(tableCount), imageCount, wordCount, characterCount }
}

type ProgressStep =
  | 'validating'
  | 'parsing'
  | 'extracting_mermaid'
  | 'rendering_mermaid'
  | 'uploading_images'
  | 'creating_doc'
  | 'applying_formatting'
  | 'complete'
  | 'error'

interface ProgressEvent {
  step: ProgressStep
  message: string
  progress: number // 0-100
  details?: {
    current?: number
    total?: number
    mermaidIndex?: number
    documentId?: string
    docUrl?: string
    conversionTimeMs?: number
  }
}

function createProgressEvent(event: ProgressEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`
}

export async function POST(request: NextRequest) {
  // Pre-validate before starting stream
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check rate limit before starting expensive streaming operation
  const clientId = getClientId(request, session.user.id)
  const rateLimitResult = checkRateLimit(clientId, 'convertStream')

  if (!rateLimitResult.success) {
    logger.warn('Rate limit exceeded for stream conversion', {
      userId: session.user.id,
      retryAfterMs: rateLimitResult.retryAfterMs,
    })
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: rateLimitHeaders(rateLimitResult) }
    )
  }

  // Validate request body size and schema before starting stream
  let validatedData: { title: string; markdown: string }
  try {
    const contentLength = request.headers.get('content-length')
    if (contentLength && parseInt(contentLength, 10) > LIMITS.MAX_MARKDOWN_SIZE + 10000) {
      return NextResponse.json(
        { error: `Request body too large. Maximum size is ${Math.round(LIMITS.MAX_MARKDOWN_SIZE / 1024)}KB` },
        { status: 413 }
      )
    }

    const body = await request.clone().json()
    const result = convertRequestSchema.safeParse(body)

    if (!result.success) {
      const firstError = result.error.issues[0]
      return NextResponse.json(
        { error: firstError?.message || 'Validation failed' },
        { status: 400 }
      )
    }

    // Validate mermaid limits
    const mermaidValidation = validateMermaidLimits(result.data.markdown)
    if (!mermaidValidation.valid) {
      return NextResponse.json({ error: mermaidValidation.error }, { status: 400 })
    }

    validatedData = result.data
  } catch {
    return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 })
  }

  const encoder = new TextEncoder()
  const conversionStart = Date.now()

  // Create a TransformStream for SSE
  const stream = new TransformStream()
  const writer = stream.writable.getWriter()

  const sendProgress = async (event: ProgressEvent) => {
    await writer.write(encoder.encode(createProgressEvent(event)))
  }

  const sendError = async (message: string) => {
    await sendProgress({ step: 'error', message, progress: 0 })
    await writer.close()
  }

  const { title, markdown } = validatedData

  // Start processing in background
  ;(async () => {
    try {
      await sendProgress({
        step: 'validating',
        message: 'Validating request...',
        progress: 5
      })

      const account = await prisma.account.findFirst({
        where: {
          userId: session.user.id,
          provider: 'google',
        },
      })

      if (!account?.access_token) {
        await sendError('Google account not linked')
        return
      }

      await sendProgress({
        step: 'parsing',
        message: 'Parsing markdown content...',
        progress: 10
      })

      const contentMetrics = countMarkdownElements(markdown)

      // Create document record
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
        await sendProgress({
          step: 'extracting_mermaid',
          message: 'Extracting mermaid diagrams...',
          progress: 15,
          details: { documentId: document.id }
        })

        const { blocks, cleanMarkdown } = extractMermaidBlocks(markdown)
        const mermaidCount = blocks.length

        const mermaidImages: Array<{ placeholder: string; imageUrl: string }> = []
        const mermaidStart = Date.now()

        if (blocks.length > 0) {
          for (let i = 0; i < blocks.length; i++) {
            const block = blocks[i]

            await sendProgress({
              step: 'rendering_mermaid',
              message: `Rendering diagram ${i + 1} of ${blocks.length}...`,
              progress: 20 + Math.round((i / blocks.length) * 20),
              details: { current: i + 1, total: blocks.length, mermaidIndex: i }
            })

            const pngBuffer = await renderMermaidToPng(block.code)

            await sendProgress({
              step: 'uploading_images',
              message: `Uploading diagram ${i + 1} of ${blocks.length}...`,
              progress: 40 + Math.round((i / blocks.length) * 15),
              details: { current: i + 1, total: blocks.length }
            })

            const filename = `${document.id}-${i}-${randomUUID()}.png`
            const imageUrl = await uploadImageToDrive(
              account.access_token,
              account.refresh_token,
              pngBuffer,
              filename,
              account.id
            )

            mermaidImages.push({
              placeholder: `{{MERMAID_DIAGRAM_${i}}}`,
              imageUrl,
            })
          }
        }

        const mermaidRenderMs = Date.now() - mermaidStart

        await sendProgress({
          step: 'creating_doc',
          message: 'Creating Google Doc...',
          progress: 60
        })

        const apiStart = Date.now()

        await sendProgress({
          step: 'applying_formatting',
          message: 'Applying formatting and styles...',
          progress: 75
        })

        const { docId, docUrl } = await createGoogleDoc(
          session.user.id,
          title,
          cleanMarkdown,
          mermaidImages
        )

        const apiRequestMs = Date.now() - apiStart
        const conversionTimeMs = Date.now() - conversionStart

        // Update document record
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

        await sendProgress({
          step: 'complete',
          message: 'Document created successfully!',
          progress: 100,
          details: {
            docUrl,
            documentId: document.id,
            conversionTimeMs,
          }
        })

        await writer.close()

      } catch (error: any) {
        const conversionTimeMs = Date.now() - conversionStart

        logger.error('Conversion failed', {
          documentId: document.id,
          error: error.message
        })

        await prisma.document.update({
          where: { id: document.id },
          data: {
            status: 'failed',
            errorMessage: error.message,
            conversionTimeMs,
          },
        })

        await sendError(error.message || 'Conversion failed')
      }
    } catch (error: any) {
      logger.error('Stream error', { error: error.message })
      await sendError(error.message || 'An error occurred')
    }
  })()

  return new Response(stream.readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
