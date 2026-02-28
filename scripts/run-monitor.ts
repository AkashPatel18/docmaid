#!/usr/bin/env npx ts-node

/**
 * Twitter Monitor CLI Script
 *
 * Run manually or via cron job to generate and send daily digests
 *
 * Usage:
 *   npx ts-node scripts/run-monitor.ts          # Generate digest (no email)
 *   npx ts-node scripts/run-monitor.ts --email  # Generate and send email
 *   npx ts-node scripts/run-monitor.ts --quick  # Quick scan only
 *
 * Cron example (daily at 9am):
 *   0 9 * * * cd /path/to/docmaid && npx ts-node scripts/run-monitor.ts --email
 */

import * as dotenv from 'dotenv'
import * as path from 'path'

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') })

// Dynamic imports to handle ESM modules
async function main() {
  const args = process.argv.slice(2)
  const sendEmail = args.includes('--email')
  const quickScan = args.includes('--quick')
  const verbose = args.includes('--verbose') || args.includes('-v')

  console.log('═══════════════════════════════════════════════════════')
  console.log('  Docmaid Twitter Monitor')
  console.log('═══════════════════════════════════════════════════════')
  console.log(`  Mode: ${quickScan ? 'Quick Scan' : 'Full Digest'}`)
  console.log(`  Email: ${sendEmail ? 'Enabled' : 'Disabled'}`)
  console.log(`  Time: ${new Date().toISOString()}`)
  console.log('═══════════════════════════════════════════════════════\n')

  // Import modules
  const { monitorService } = await import('../src/lib/social-monitor/monitor-service')
  const { twitterClient } = await import('../src/lib/social-monitor/twitter-client')
  const { sendDigestEmail } = await import('../src/lib/social-monitor/email-digest')

  // Check API status
  const apiStatus = twitterClient.getConfigStatus()
  console.log('API Status:')
  console.log(`  Configured: ${apiStatus.configured ? '✓' : '✗'}`)
  console.log(`  Tier: ${apiStatus.tier}`)
  console.log(`  Bearer Token: ${apiStatus.hasBearer ? '✓' : '✗'}`)
  console.log(`  OAuth: ${apiStatus.hasOAuth ? '✓' : '✗'}`)
  console.log('')

  if (!apiStatus.configured) {
    console.log('⚠️  Twitter API not configured!')
    console.log('   Add TWITTER_BEARER_TOKEN to your .env file')
    console.log('   Get it from: https://developer.twitter.com/en/portal/dashboard')
    console.log('')
  }

  try {
    if (quickScan) {
      // Quick scan mode
      console.log('Running quick scan...\n')
      const opportunities = await monitorService.quickScan()

      console.log(`Found ${opportunities.length} opportunities:\n`)
      for (const opp of opportunities) {
        console.log(`[${opp.priority.toUpperCase()}] @${opp.tweet.authorUsername}`)
        console.log(`  ${opp.tweet.text.slice(0, 100)}...`)
        console.log(`  ${opp.tweet.url}`)
        console.log('')
      }
    } else {
      // Full digest mode
      console.log('Generating daily digest...\n')
      const digest = await monitorService.generateDailyDigest()

      // Print summary
      console.log('═══════════════════════════════════════════════════════')
      console.log('  DIGEST SUMMARY')
      console.log('═══════════════════════════════════════════════════════')
      console.log(`  Total Opportunities: ${digest.summary.totalOpportunities}`)
      console.log(`  High Priority: ${digest.summary.highPriority}`)
      console.log(`  Medium Priority: ${digest.summary.mediumPriority}`)
      console.log(`  Low Priority: ${digest.summary.lowPriority}`)
      console.log(`  Keywords Matched: ${digest.summary.keywordsMatched}`)
      console.log(`  Influencers Checked: ${digest.summary.influencersChecked}`)
      console.log('═══════════════════════════════════════════════════════\n')

      // Print suggested actions
      if (digest.suggestedActions.length > 0) {
        console.log('TODAY\'S ACTIONS:')
        digest.suggestedActions.forEach((action, i) => {
          console.log(`  ${i + 1}. ${action}`)
        })
        console.log('')
      }

      // Print top opportunities
      if (digest.opportunities.length > 0) {
        console.log('TOP OPPORTUNITIES:')
        console.log('---')
        for (const opp of digest.opportunities.slice(0, 5)) {
          console.log(`[${opp.priority.toUpperCase()}] @${opp.tweet.authorUsername} (${opp.tweet.authorFollowers.toLocaleString()} followers)`)
          console.log(`  "${opp.tweet.text.slice(0, 120)}${opp.tweet.text.length > 120 ? '...' : ''}"`)
          console.log(`  Reason: ${opp.reason}`)
          console.log(`  Link: ${opp.tweet.url}`)
          if (opp.suggestedReply && verbose) {
            console.log(`  Suggested: ${opp.suggestedReply}`)
          }
          console.log('---')
        }
        console.log('')
      }

      // Send email if requested
      if (sendEmail) {
        console.log('Sending digest email...')
        const emailSent = await sendDigestEmail(digest)
        if (emailSent) {
          console.log('✓ Email sent successfully!')
        } else {
          console.log('✗ Email not sent (check configuration)')
        }
      }

      // Save digest to file for reference
      const fs = await import('fs')
      const digestPath = path.join(__dirname, '..', 'data', 'digests')
      fs.mkdirSync(digestPath, { recursive: true })
      const filename = `digest-${digest.date}.json`
      fs.writeFileSync(
        path.join(digestPath, filename),
        JSON.stringify(digest, null, 2)
      )
      console.log(`\nDigest saved to: data/digests/${filename}`)
    }

    console.log('\n✓ Monitor complete!')

  } catch (error) {
    console.error('\n✗ Error running monitor:', error)
    process.exit(1)
  }
}

main()
