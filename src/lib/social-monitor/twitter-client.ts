/**
 * Twitter/X API Client
 *
 * Handles authentication and API calls to Twitter/X
 *
 * Free tier limitations:
 * - 1,500 tweets/month read (user auth)
 * - 50 tweets/month write
 * - No search API access (requires Basic $100/month)
 *
 * This client uses available free endpoints and provides
 * fallback strategies when premium features aren't available.
 */

export interface Tweet {
  id: string
  text: string
  authorId: string
  authorUsername: string
  authorName: string
  authorFollowers: number
  authorProfileImage?: string
  createdAt: string
  likeCount: number
  retweetCount: number
  replyCount: number
  url: string
  matchedKeyword?: string
  engagementScore: number
}

export interface TwitterUser {
  id: string
  username: string
  name: string
  followers: number
  following: number
  description: string
  profileImage?: string
  verified: boolean
}

export interface SearchResult {
  tweets: Tweet[]
  keyword: string
  fetchedAt: string
  hasMore: boolean
}

class TwitterClient {
  private apiKey: string | undefined
  private apiSecret: string | undefined
  private accessToken: string | undefined
  private accessSecret: string | undefined
  private bearerToken: string | undefined

  constructor() {
    this.apiKey = process.env.TWITTER_API_KEY
    this.apiSecret = process.env.TWITTER_API_SECRET
    this.accessToken = process.env.TWITTER_ACCESS_TOKEN
    this.accessSecret = process.env.TWITTER_ACCESS_SECRET
    this.bearerToken = process.env.TWITTER_BEARER_TOKEN
  }

  /**
   * Check if Twitter API is configured
   */
  isConfigured(): boolean {
    return !!(this.bearerToken || (this.apiKey && this.apiSecret))
  }

  /**
   * Get API configuration status
   */
  getConfigStatus(): {
    configured: boolean
    hasBearer: boolean
    hasOAuth: boolean
    tier: 'none' | 'free' | 'basic' | 'pro'
  } {
    const hasBearer = !!this.bearerToken
    const hasOAuth = !!(this.apiKey && this.apiSecret && this.accessToken && this.accessSecret)

    return {
      configured: hasBearer || hasOAuth,
      hasBearer,
      hasOAuth,
      // We assume free tier unless explicitly set
      tier: hasBearer || hasOAuth ? 'free' : 'none',
    }
  }

  /**
   * Search tweets by keyword
   * Note: Requires Basic tier ($100/month) for full search API
   * Free tier can only access limited endpoints
   */
  async searchTweets(keyword: string, maxResults = 20): Promise<SearchResult> {
    if (!this.isConfigured()) {
      console.warn('Twitter API not configured, returning empty results')
      return {
        tweets: [],
        keyword,
        fetchedAt: new Date().toISOString(),
        hasMore: false,
      }
    }

    try {
      const response = await fetch(
        `https://api.twitter.com/2/tweets/search/recent?query=${encodeURIComponent(
          keyword
        )}&max_results=${maxResults}&tweet.fields=created_at,public_metrics,author_id&expansions=author_id&user.fields=name,username,public_metrics,profile_image_url`,
        {
          headers: {
            Authorization: `Bearer ${this.bearerToken}`,
          },
        }
      )

      if (response.status === 403) {
        console.warn('Search API requires Basic tier subscription')
        return {
          tweets: [],
          keyword,
          fetchedAt: new Date().toISOString(),
          hasMore: false,
        }
      }

      if (!response.ok) {
        throw new Error(`Twitter API error: ${response.status}`)
      }

      const data = await response.json()
      const users = new Map(data.includes?.users?.map((u: any) => [u.id, u]) || [])

      const tweets: Tweet[] = (data.data || []).map((tweet: any) => {
        const author = users.get(tweet.author_id) as any
        return {
          id: tweet.id,
          text: tweet.text,
          authorId: tweet.author_id,
          authorUsername: author?.username || 'unknown',
          authorName: author?.name || 'Unknown',
          authorFollowers: author?.public_metrics?.followers_count || 0,
          authorProfileImage: author?.profile_image_url,
          createdAt: tweet.created_at,
          likeCount: tweet.public_metrics?.like_count || 0,
          retweetCount: tweet.public_metrics?.retweet_count || 0,
          replyCount: tweet.public_metrics?.reply_count || 0,
          url: `https://twitter.com/${author?.username}/status/${tweet.id}`,
          matchedKeyword: keyword,
          engagementScore: this.calculateEngagementScore(
            tweet.public_metrics,
            author?.public_metrics?.followers_count || 0
          ),
        }
      })

      return {
        tweets,
        keyword,
        fetchedAt: new Date().toISOString(),
        hasMore: !!data.meta?.next_token,
      }
    } catch (error) {
      console.error('Error searching tweets:', error)
      return {
        tweets: [],
        keyword,
        fetchedAt: new Date().toISOString(),
        hasMore: false,
      }
    }
  }

  /**
   * Get user's timeline (for monitoring influencers)
   */
  async getUserTweets(username: string, maxResults = 10): Promise<Tweet[]> {
    if (!this.isConfigured()) {
      return []
    }

    try {
      // First get user ID
      const userResponse = await fetch(
        `https://api.twitter.com/2/users/by/username/${username}?user.fields=public_metrics,profile_image_url`,
        {
          headers: {
            Authorization: `Bearer ${this.bearerToken}`,
          },
        }
      )

      if (!userResponse.ok) {
        console.warn(`Could not fetch user ${username}`)
        return []
      }

      const userData = await userResponse.json()
      const user = userData.data

      // Then get their tweets
      const tweetsResponse = await fetch(
        `https://api.twitter.com/2/users/${user.id}/tweets?max_results=${maxResults}&tweet.fields=created_at,public_metrics`,
        {
          headers: {
            Authorization: `Bearer ${this.bearerToken}`,
          },
        }
      )

      if (!tweetsResponse.ok) {
        return []
      }

      const tweetsData = await tweetsResponse.json()

      return (tweetsData.data || []).map((tweet: any) => ({
        id: tweet.id,
        text: tweet.text,
        authorId: user.id,
        authorUsername: user.username,
        authorName: user.name,
        authorFollowers: user.public_metrics?.followers_count || 0,
        authorProfileImage: user.profile_image_url,
        createdAt: tweet.created_at,
        likeCount: tweet.public_metrics?.like_count || 0,
        retweetCount: tweet.public_metrics?.retweet_count || 0,
        replyCount: tweet.public_metrics?.reply_count || 0,
        url: `https://twitter.com/${user.username}/status/${tweet.id}`,
        engagementScore: this.calculateEngagementScore(
          tweet.public_metrics,
          user.public_metrics?.followers_count || 0
        ),
      }))
    } catch (error) {
      console.error(`Error fetching tweets for ${username}:`, error)
      return []
    }
  }

  /**
   * Post a tweet
   * Available in free tier (50 tweets/month)
   */
  async postTweet(text: string): Promise<{ id: string; url: string } | null> {
    if (!this.accessToken || !this.accessSecret) {
      console.error('OAuth credentials required to post tweets')
      return null
    }

    // Note: This requires OAuth 1.0a signing which is complex
    // For production, use a library like 'twitter-api-v2'
    console.log('Tweet posting requires twitter-api-v2 package')
    console.log('Would post:', text)

    return null
  }

  /**
   * Calculate engagement score for prioritizing tweets
   * Higher score = better engagement opportunity
   */
  private calculateEngagementScore(
    metrics: { like_count?: number; retweet_count?: number; reply_count?: number },
    followers: number
  ): number {
    const likes = metrics?.like_count || 0
    const retweets = metrics?.retweet_count || 0
    const replies = metrics?.reply_count || 0

    // Engagement rate (higher is better)
    const totalEngagement = likes + retweets * 2 + replies * 3
    const engagementRate = followers > 0 ? totalEngagement / followers : 0

    // Score factors:
    // - Recent engagement is good (tweet is active)
    // - Not too many replies (easier to stand out)
    // - Author has decent following (more visibility)
    const followerScore = Math.min(followers / 10000, 1) * 30
    const engagementScore = Math.min(engagementRate * 1000, 1) * 40
    const replyOpportunity = replies < 10 ? 30 : replies < 50 ? 20 : 10

    return Math.round(followerScore + engagementScore + replyOpportunity)
  }
}

// Export singleton instance
export const twitterClient = new TwitterClient()
