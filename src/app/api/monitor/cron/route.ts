import { NextResponse } from 'next/server'
import { monitorService, sendDigestEmail } from '@/lib/social-monitor'

/**
 * GET /api/monitor/cron
 *
 * Cron endpoint for automated daily digest
 * Called by Vercel Cron or external cron service
 *
 * To set up Vercel Cron, add to vercel.json:
 * {
 *   "crons": [{
 *     "path": "/api/monitor/cron",
 *     "schedule": "0 9 * * *"
 *   }]
 * }
 */
export async function GET(request: Request) {
  // Verify cron secret to prevent unauthorized access
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    console.log('Running scheduled monitor digest...')

    // Generate digest
    const digest = await monitorService.generateDailyDigest()

    // Send email
    const emailSent = await sendDigestEmail(digest)

    return NextResponse.json({
      success: true,
      date: digest.date,
      summary: digest.summary,
      emailSent,
      generatedAt: digest.generatedAt,
    })
  } catch (error: any) {
    console.error('Cron monitor error:', error)
    return NextResponse.json(
      { error: 'Failed to run monitor', message: error.message },
      { status: 500 }
    )
  }
}
