/**
 * Email Digest Service
 *
 * Sends daily monitoring digests via email
 * Uses Resend (free tier: 100 emails/day) or Nodemailer
 */

import { DailyDigest, EngagementOpportunity } from './monitor-service'

interface EmailConfig {
  to: string
  from: string
  subject: string
  html: string
  text: string
}

/**
 * Generate HTML email content from digest
 */
export function generateDigestEmail(digest: DailyDigest): EmailConfig {
  const subject = `[Docmaid Monitor] ${digest.summary.totalOpportunities} engagement opportunities - ${digest.date}`

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Docmaid Daily Monitor</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
    .header h1 { margin: 0; font-size: 24px; }
    .header p { margin: 5px 0 0; opacity: 0.9; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
    .stat { background: #f3f4f6; padding: 15px; border-radius: 8px; text-align: center; }
    .stat-value { font-size: 28px; font-weight: bold; color: #6366f1; }
    .stat-label { font-size: 12px; color: #666; }
    .section { margin-bottom: 25px; }
    .section h2 { font-size: 18px; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; }
    .opportunity { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 15px; margin-bottom: 15px; }
    .opportunity-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
    .priority { padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; text-transform: uppercase; }
    .priority-high { background: #fee2e2; color: #dc2626; }
    .priority-medium { background: #fef3c7; color: #d97706; }
    .priority-low { background: #e5e7eb; color: #6b7280; }
    .author { font-weight: 600; }
    .username { color: #6b7280; font-size: 14px; }
    .tweet-text { margin: 10px 0; color: #374151; }
    .tweet-meta { font-size: 13px; color: #9ca3af; }
    .suggested-reply { background: #eff6ff; border: 1px solid #bfdbfe; padding: 12px; border-radius: 6px; margin-top: 10px; }
    .suggested-reply-label { font-size: 12px; color: #3b82f6; font-weight: 600; margin-bottom: 5px; }
    .btn { display: inline-block; padding: 8px 16px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px; font-size: 14px; margin-right: 8px; }
    .btn-secondary { background: #e5e7eb; color: #374151; }
    .actions { margin-top: 15px; }
    .action-list { background: #f0fdf4; border: 1px solid #bbf7d0; padding: 15px; border-radius: 8px; }
    .action-list li { margin-bottom: 8px; }
    .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #9ca3af; font-size: 13px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Docmaid Daily Monitor</h1>
    <p>${digest.date} • Generated at ${new Date(digest.generatedAt).toLocaleTimeString()}</p>
  </div>

  <div class="stats">
    <div class="stat">
      <div class="stat-value">${digest.summary.totalOpportunities}</div>
      <div class="stat-label">Opportunities</div>
    </div>
    <div class="stat">
      <div class="stat-value" style="color: #dc2626;">${digest.summary.highPriority}</div>
      <div class="stat-label">High Priority</div>
    </div>
    <div class="stat">
      <div class="stat-value" style="color: #d97706;">${digest.summary.mediumPriority}</div>
      <div class="stat-label">Medium</div>
    </div>
    <div class="stat">
      <div class="stat-value">${digest.summary.influencersChecked}</div>
      <div class="stat-label">Influencers</div>
    </div>
  </div>

  ${digest.suggestedActions.length > 0 ? `
  <div class="section">
    <h2>Today's Actions</h2>
    <div class="action-list">
      <ul style="margin: 0; padding-left: 20px;">
        ${digest.suggestedActions.map(action => `<li>${action}</li>`).join('')}
      </ul>
    </div>
  </div>
  ` : ''}

  <div class="section">
    <h2>Top Engagement Opportunities</h2>
    ${digest.opportunities.slice(0, 10).map(opp => generateOpportunityHtml(opp)).join('')}
    ${digest.opportunities.length === 0 ? '<p style="color: #9ca3af;">No opportunities found. Configure Twitter API for live data.</p>' : ''}
  </div>

  <div class="footer">
    <p>
      <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://getdocmaid.com'}/monitor" style="color: #6366f1;">
        View Full Dashboard
      </a>
    </p>
    <p>Docmaid Twitter Monitor • Unsubscribe by removing your email from settings</p>
  </div>
</body>
</html>
`

  const text = `
Docmaid Daily Monitor - ${digest.date}
=====================================

Summary:
- Total Opportunities: ${digest.summary.totalOpportunities}
- High Priority: ${digest.summary.highPriority}
- Medium Priority: ${digest.summary.mediumPriority}
- Influencers Checked: ${digest.summary.influencersChecked}

Today's Actions:
${digest.suggestedActions.map((a, i) => `${i + 1}. ${a}`).join('\n')}

Top Opportunities:
${digest.opportunities.slice(0, 5).map(opp => `
[${opp.priority.toUpperCase()}] @${opp.tweet.authorUsername}
${opp.tweet.text.slice(0, 200)}...
Link: ${opp.tweet.url}
${opp.suggestedReply ? `Suggested reply: ${opp.suggestedReply}` : ''}
`).join('\n---\n')}

View full dashboard: ${process.env.NEXT_PUBLIC_APP_URL || 'https://getdocmaid.com'}/monitor
`

  return {
    to: process.env.MONITOR_EMAIL_TO || '',
    from: process.env.MONITOR_EMAIL_FROM || 'monitor@getdocmaid.com',
    subject,
    html,
    text,
  }
}

function generateOpportunityHtml(opp: EngagementOpportunity): string {
  const priorityClass = `priority-${opp.priority}`

  return `
    <div class="opportunity">
      <div class="opportunity-header">
        <span class="priority ${priorityClass}">${opp.priority}</span>
        <span class="author">${opp.tweet.authorName}</span>
        <span class="username">@${opp.tweet.authorUsername}</span>
        <span class="tweet-meta">${opp.tweet.authorFollowers.toLocaleString()} followers</span>
      </div>
      <div class="tweet-text">${opp.tweet.text}</div>
      <div class="tweet-meta">
        ${opp.tweet.likeCount} likes • ${opp.tweet.replyCount} replies • Score: ${opp.tweet.engagementScore}
      </div>
      ${opp.suggestedReply ? `
      <div class="suggested-reply">
        <div class="suggested-reply-label">Suggested Reply:</div>
        <div>${opp.suggestedReply}</div>
      </div>
      ` : ''}
      <div class="actions">
        <a href="${opp.tweet.url}" class="btn">View Tweet</a>
        <a href="https://twitter.com/intent/tweet?in_reply_to=${opp.tweet.id}" class="btn btn-secondary">Reply</a>
      </div>
    </div>
  `
}

/**
 * Send digest email using Resend
 */
export async function sendDigestEmail(digest: DailyDigest): Promise<boolean> {
  const resendApiKey = process.env.RESEND_API_KEY
  const emailConfig = generateDigestEmail(digest)

  if (!emailConfig.to) {
    console.log('No email recipient configured (MONITOR_EMAIL_TO)')
    return false
  }

  if (!resendApiKey) {
    console.log('Email preview (Resend not configured):')
    console.log('To:', emailConfig.to)
    console.log('Subject:', emailConfig.subject)
    console.log('---')
    console.log(emailConfig.text)
    return false
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: emailConfig.from,
        to: emailConfig.to,
        subject: emailConfig.subject,
        html: emailConfig.html,
        text: emailConfig.text,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      console.error('Failed to send email:', error)
      return false
    }

    console.log('Digest email sent successfully to', emailConfig.to)
    return true
  } catch (error) {
    console.error('Error sending email:', error)
    return false
  }
}
