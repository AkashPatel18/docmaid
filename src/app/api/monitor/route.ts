import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { monitorService, twitterClient } from '@/lib/social-monitor'

/**
 * GET /api/monitor
 * Generate monitoring digest
 */
export async function GET(request: Request) {
  // Check authentication
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') || 'digest'

  try {
    if (type === 'status') {
      // Just return API configuration status
      const status = twitterClient.getConfigStatus()
      return NextResponse.json({
        configured: status.configured,
        tier: status.tier,
        hasBearer: status.hasBearer,
        hasOAuth: status.hasOAuth,
      })
    }

    if (type === 'quick') {
      // Quick scan for immediate opportunities
      const opportunities = await monitorService.quickScan()
      return NextResponse.json({ opportunities })
    }

    // Full daily digest
    const digest = await monitorService.generateDailyDigest()
    return NextResponse.json(digest)
  } catch (error: any) {
    console.error('Monitor API error:', error)
    return NextResponse.json(
      { error: 'Failed to generate digest', message: error.message },
      { status: 500 }
    )
  }
}
