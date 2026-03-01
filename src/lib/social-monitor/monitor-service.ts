/**
 * Social Media Monitoring Service
 *
 * Orchestrates monitoring across keywords and influencers,
 * generates engagement opportunities, and creates digests.
 */

import { twitterClient, Tweet } from './twitter-client'
import { MONITOR_CONFIG } from './config'

export interface EngagementOpportunity {
  id: string
  type: 'keyword_match' | 'influencer_tweet' | 'trending'
  priority: 'high' | 'medium' | 'low'
  tweet: Tweet
  suggestedReply?: string
  reason: string
  category?: string
}

export interface DailyDigest {
  date: string
  generatedAt: string
  apiStatus: {
    configured: boolean
    tier: string
  }
  summary: {
    totalOpportunities: number
    highPriority: number
    mediumPriority: number
    lowPriority: number
    keywordsMatched: number
    influencersChecked: number
  }
  opportunities: EngagementOpportunity[]
  topInfluencerTweets: Tweet[]
  suggestedActions: string[]
}

class MonitorService {
  /**
   * Run full monitoring scan and generate digest
   */
  async generateDailyDigest(): Promise<DailyDigest> {
    const apiStatus = twitterClient.getConfigStatus()
    const opportunities: EngagementOpportunity[] = []
    const influencerTweets: Tweet[] = []

    // Track stats
    let keywordsMatched = 0
    let influencersChecked = 0

    // 1. Search for keyword matches (if API available)
    if (apiStatus.configured && apiStatus.tier !== 'free') {
      // Full search requires Basic tier
      for (const keyword of MONITOR_CONFIG.keywords.slice(0, 5)) {
        const result = await twitterClient.searchTweets(keyword, 10)
        if (result.tweets.length > 0) {
          keywordsMatched++
          for (const tweet of result.tweets) {
            if (this.shouldEngage(tweet)) {
              opportunities.push(this.createOpportunity(tweet, 'keyword_match', keyword))
            }
          }
        }
        // Rate limiting
        await this.delay(1000)
      }
    }

    // 2. Check influencer tweets (works with free tier)
    if (apiStatus.configured) {
      for (const influencer of MONITOR_CONFIG.influencers.slice(0, 10)) {
        try {
          const tweets = await twitterClient.getUserTweets(influencer.handle, 5)
          influencersChecked++

          for (const tweet of tweets) {
            influencerTweets.push(tweet)

            // Check if tweet is relevant to our niche
            if (this.isRelevantTweet(tweet)) {
              opportunities.push(
                this.createOpportunity(tweet, 'influencer_tweet', influencer.category)
              )
            }
          }

          // Rate limiting
          await this.delay(1000)
        } catch (error) {
          console.error(`Error fetching tweets for ${influencer.handle}:`, error)
        }
      }
    }

    // 3. Sort opportunities by priority and engagement score
    opportunities.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 }
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      }
      return b.tweet.engagementScore - a.tweet.engagementScore
    })

    // 4. Generate suggested actions
    const suggestedActions = this.generateSuggestedActions(opportunities, apiStatus)

    // 5. Build digest
    const digest: DailyDigest = {
      date: new Date().toISOString().split('T')[0],
      generatedAt: new Date().toISOString(),
      apiStatus: {
        configured: apiStatus.configured,
        tier: apiStatus.tier,
      },
      summary: {
        totalOpportunities: opportunities.length,
        highPriority: opportunities.filter((o) => o.priority === 'high').length,
        mediumPriority: opportunities.filter((o) => o.priority === 'medium').length,
        lowPriority: opportunities.filter((o) => o.priority === 'low').length,
        keywordsMatched,
        influencersChecked,
      },
      opportunities: opportunities.slice(0, 20), // Top 20
      topInfluencerTweets: influencerTweets
        .sort((a, b) => b.engagementScore - a.engagementScore)
        .slice(0, 10),
      suggestedActions,
    }

    return digest
  }

  /**
   * Quick check for immediate opportunities
   */
  async quickScan(): Promise<EngagementOpportunity[]> {
    const opportunities: EngagementOpportunity[] = []
    const apiStatus = twitterClient.getConfigStatus()

    if (!apiStatus.configured) {
      return opportunities
    }

    // Just check top 3 influencers
    for (const influencer of MONITOR_CONFIG.influencers.slice(0, 3)) {
      const tweets = await twitterClient.getUserTweets(influencer.handle, 3)
      for (const tweet of tweets) {
        if (this.isRelevantTweet(tweet) && this.isRecent(tweet, 4)) {
          opportunities.push(
            this.createOpportunity(tweet, 'influencer_tweet', influencer.category)
          )
        }
      }
      await this.delay(500)
    }

    return opportunities
  }

  /**
   * Check if we should engage with this tweet
   */
  private shouldEngage(tweet: Tweet): boolean {
    // Skip if author is in blocklist
    if (MONITOR_CONFIG.blocklist.includes(tweet.authorUsername)) {
      return false
    }

    // Skip if too few followers
    if (tweet.authorFollowers < MONITOR_CONFIG.minFollowers) {
      return false
    }

    // Skip if it's our own tweet
    if (tweet.authorUsername.toLowerCase() === 'getdocmaid') {
      return false
    }

    // Skip if too many replies already (harder to stand out)
    if (tweet.replyCount > 100) {
      return false
    }

    return true
  }

  /**
   * Check if tweet is relevant to our niche
   */
  private isRelevantTweet(tweet: Tweet): boolean {
    const text = tweet.text.toLowerCase()

    const relevantTerms = [
      'markdown',
      'documentation',
      'docs',
      'prd',
      'technical writing',
      'mermaid',
      'diagram',
      'google docs',
      'notion',
      'obsidian',
      'readme',
      'confluence',
    ]

    return relevantTerms.some((term) => text.includes(term))
  }

  /**
   * Check if tweet is recent (within hours)
   */
  private isRecent(tweet: Tweet, hours: number): boolean {
    const tweetTime = new Date(tweet.createdAt).getTime()
    const now = Date.now()
    return now - tweetTime < hours * 60 * 60 * 1000
  }

  /**
   * Create engagement opportunity from tweet
   */
  private createOpportunity(
    tweet: Tweet,
    type: EngagementOpportunity['type'],
    context?: string
  ): EngagementOpportunity {
    const priority = this.calculatePriority(tweet)
    const suggestedReply = this.getSuggestedReply(tweet, context)

    let reason = ''
    if (type === 'keyword_match') {
      reason = `Matches keyword: "${context}"`
    } else if (type === 'influencer_tweet') {
      reason = `${tweet.authorName} (@${tweet.authorUsername}) - ${context} influencer`
    }

    return {
      id: `opp-${tweet.id}`,
      type,
      priority,
      tweet,
      suggestedReply,
      reason,
      category: context,
    }
  }

  /**
   * Calculate priority based on tweet metrics
   */
  private calculatePriority(tweet: Tweet): 'high' | 'medium' | 'low' {
    // High priority: Recent, from influential account, low replies
    if (
      this.isRecent(tweet, 2) &&
      tweet.authorFollowers > 5000 &&
      tweet.replyCount < 20
    ) {
      return 'high'
    }

    // Medium priority: Somewhat recent, decent engagement
    if (this.isRecent(tweet, 12) && tweet.engagementScore > 50) {
      return 'medium'
    }

    return 'low'
  }

  /**
   * Get suggested reply based on tweet content
   */
  private getSuggestedReply(tweet: Tweet, context?: string): string | undefined {
    const text = tweet.text.toLowerCase()
    const templates = MONITOR_CONFIG.replyTemplates

    // Check for markdown pain points
    if (
      text.includes('markdown') &&
      (text.includes('format') ||
        text.includes('google docs') ||
        text.includes('copy') ||
        text.includes('paste'))
    ) {
      return templates.markdownPain[Math.floor(Math.random() * templates.markdownPain.length)]
    }

    // Check for PRD mentions
    if (text.includes('prd') || text.includes('product requirement')) {
      return templates.prdTemplate[0]
    }

    // Check for Mermaid mentions
    if (text.includes('mermaid') || text.includes('diagram')) {
      return templates.mermaidDiagrams[0]
    }

    // Generic for influencer tweets
    if (context && ['product', 'developer', 'devrel'].includes(context)) {
      return templates.general[0]
    }

    return undefined
  }

  /**
   * Generate actionable suggestions
   */
  private generateSuggestedActions(
    opportunities: EngagementOpportunity[],
    apiStatus: { configured: boolean; tier: string }
  ): string[] {
    const actions: string[] = []

    if (!apiStatus.configured) {
      actions.push(
        '1. Set up Twitter API credentials (TWITTER_BEARER_TOKEN in .env) to enable monitoring'
      )
      actions.push(
        '2. Get API access at developer.twitter.com - Free tier allows user timeline access'
      )
    }

    if (apiStatus.tier === 'free') {
      actions.push(
        'Upgrade to Basic tier ($100/month) for keyword search - currently only monitoring influencers'
      )
    }

    const highPriority = opportunities.filter((o) => o.priority === 'high')
    if (highPriority.length > 0) {
      actions.push(
        `Engage with ${highPriority.length} high-priority tweets TODAY - they're recent and have low reply counts`
      )
    }

    if (opportunities.length > 0) {
      actions.push('Spend 15 minutes replying to top opportunities - personalize the suggested replies')
    }

    actions.push('Post your daily #buildinpublic tweet about Docmaid progress')
    actions.push('Engage with 5 tweets from the influencer list (even if not directly relevant)')

    return actions
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}

export const monitorService = new MonitorService()
