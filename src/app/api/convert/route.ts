import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { extractMermaidBlocks, renderMermaidToPng } from '@/lib/mermaid'
import { createGoogleDoc } from '@/lib/google-docs'
import { uploadImageToDrive } from '@/lib/storage'
import { randomUUID } from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user's Google account tokens
    const account = await prisma.account.findFirst({
      where: {
        userId: session.user.id,
        provider: 'google',
      },
    })

    if (!account?.access_token) {
      return NextResponse.json(
        { error: 'Google account not linked' },
        { status: 401 }
      )
    }

    const { title, markdown } = await request.json()

    if (!title || !markdown) {
      return NextResponse.json(
        { error: 'Title and markdown content are required' },
        { status: 400 }
      )
    }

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
      const { blocks, cleanMarkdown } = extractMermaidBlocks(markdown)

      const mermaidImages: Array<{ placeholder: string; imageUrl: string }> = []

      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i]
        const pngBuffer = await renderMermaidToPng(block.code)
        const filename = `${document.id}-${i}-${randomUUID()}.png`
        const imageUrl = await uploadImageToDrive(
          account.access_token,
          account.refresh_token,
          pngBuffer,
          filename
        )

        mermaidImages.push({
          placeholder: `{{MERMAID_DIAGRAM_${i}}}`,
          imageUrl,
        })
      }

      // Create Google Doc
      const { docId, docUrl } = await createGoogleDoc(
        session.user.id,
        title,
        cleanMarkdown,
        mermaidImages
      )

      // Update document record
      await prisma.document.update({
        where: { id: document.id },
        data: {
          googleDocId: docId,
          googleDocUrl: docUrl,
          status: 'completed',
        },
      })

      return NextResponse.json({
        success: true,
        documentId: document.id,
        googleDocUrl: docUrl,
      })
    } catch (error) {
      // Update status to failed
      await prisma.document.update({
        where: { id: document.id },
        data: { status: 'failed' },
      })
      throw error
    }
  } catch (error) {
    console.error('Conversion error:', error)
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
