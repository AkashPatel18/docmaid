import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const DEFAULT_PAGE_SIZE = 10
const MAX_PAGE_SIZE = 50

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Parse pagination params
    const searchParams = request.nextUrl.searchParams
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(searchParams.get('limit') || String(DEFAULT_PAGE_SIZE))))
    const skip = (page - 1) * limit

    // Parse filters
    const status = searchParams.get('status') // 'completed' | 'failed' | 'all'
    const search = searchParams.get('search') // Search in title
    const sortBy = searchParams.get('sortBy') || 'createdAt' // 'createdAt' | 'conversionTimeMs' | 'wordCount'
    const sortOrder = searchParams.get('sortOrder') || 'desc' // 'asc' | 'desc'

    // Build where clause
    const where: any = { userId: session.user.id }
    if (status && status !== 'all') {
      where.status = status
    }
    if (search) {
      where.title = { contains: search, mode: 'insensitive' }
    }

    // Build orderBy
    const validSortFields = ['createdAt', 'conversionTimeMs', 'wordCount', 'title']
    const orderByField = validSortFields.includes(sortBy) ? sortBy : 'createdAt'
    const orderBy = { [orderByField]: sortOrder === 'asc' ? 'asc' : 'desc' }

    // Fetch documents with pagination
    const [documents, totalCount] = await Promise.all([
      prisma.document.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          status: true,
          createdAt: true,
          googleDocUrl: true,
          conversionTimeMs: true,
          mermaidRenderMs: true,
          apiRequestMs: true,
          wordCount: true,
          characterCount: true,
          codeBlockCount: true,
          mermaidCount: true,
          tableCount: true,
          imageCount: true,
          errorMessage: true,
        },
      }),
      prisma.document.count({ where }),
    ])

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit)
    const hasNextPage = page < totalPages
    const hasPrevPage = page > 1

    // Calculate aggregate stats (only for summary, use cached/limited query)
    const [statsResult] = await prisma.$queryRaw<any[]>`
      SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'completed') as completed,
        COUNT(*) FILTER (WHERE status = 'failed') as failed,
        AVG("conversionTimeMs") FILTER (WHERE status = 'completed' AND "conversionTimeMs" IS NOT NULL) as avg_conversion_time,
        AVG("mermaidRenderMs") FILTER (WHERE status = 'completed' AND "mermaidRenderMs" IS NOT NULL) as avg_mermaid_time,
        AVG("apiRequestMs") FILTER (WHERE status = 'completed' AND "apiRequestMs" IS NOT NULL) as avg_api_time,
        SUM("wordCount") FILTER (WHERE status = 'completed') as total_words,
        SUM("mermaidCount") FILTER (WHERE status = 'completed') as total_mermaid,
        SUM("codeBlockCount") FILTER (WHERE status = 'completed') as total_code_blocks,
        SUM("tableCount") FILTER (WHERE status = 'completed') as total_tables
      FROM "Document"
      WHERE "userId" = ${session.user.id}
    `

    const summary = {
      totalConversions: Number(statsResult?.total || 0),
      successfulConversions: Number(statsResult?.completed || 0),
      failedConversions: Number(statsResult?.failed || 0),
      successRate: statsResult?.total > 0
        ? Math.round((Number(statsResult?.completed || 0) / Number(statsResult?.total)) * 100)
        : 0,
      avgConversionTime: Math.round(Number(statsResult?.avg_conversion_time || 0)),
      avgMermaidTime: Math.round(Number(statsResult?.avg_mermaid_time || 0)),
      avgApiTime: Math.round(Number(statsResult?.avg_api_time || 0)),
      totalWords: Number(statsResult?.total_words || 0),
      totalMermaidDiagrams: Number(statsResult?.total_mermaid || 0),
      totalCodeBlocks: Number(statsResult?.total_code_blocks || 0),
      totalTables: Number(statsResult?.total_tables || 0),
    }

    return NextResponse.json({
      summary,
      documents,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage,
        hasPrevPage,
      },
    })
  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
