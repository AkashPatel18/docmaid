'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { MONITOR_CONFIG } from '@/lib/social-monitor/config'

interface Tweet {
  id: string
  text: string
  authorUsername: string
  authorName: string
  authorFollowers: number
  authorProfileImage?: string
  createdAt: string
  likeCount: number
  retweetCount: number
  replyCount: number
  url: string
  engagementScore: number
}

interface EngagementOpportunity {
  id: string
  type: 'keyword_match' | 'influencer_tweet' | 'trending'
  priority: 'high' | 'medium' | 'low'
  tweet: Tweet
  suggestedReply?: string
  reason: string
}

interface Digest {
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

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffMins = Math.floor(diffMs / (1000 * 60))

  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  return date.toLocaleDateString()
}

function PriorityBadge({ priority }: { priority: 'high' | 'medium' | 'low' }) {
  const colors = {
    high: 'bg-red-500/20 text-red-400 border-red-500/30',
    medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    low: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  }

  return (
    <span className={`px-2 py-0.5 text-xs rounded-full border ${colors[priority]}`}>
      {priority}
    </span>
  )
}

function TweetCard({
  opportunity,
  showSuggestion = true,
}: {
  opportunity: EngagementOpportunity
  showSuggestion?: boolean
}) {
  const [copied, setCopied] = useState(false)

  const copyReply = () => {
    if (opportunity.suggestedReply) {
      navigator.clipboard.writeText(opportunity.suggestedReply)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="glass-card p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {opportunity.tweet.authorProfileImage && (
            <img
              src={opportunity.tweet.authorProfileImage}
              alt=""
              className="w-10 h-10 rounded-full"
            />
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white">{opportunity.tweet.authorName}</span>
              <span className="text-theme-text-subtle text-sm">
                @{opportunity.tweet.authorUsername}
              </span>
            </div>
            <div className="text-xs text-theme-text-subtle">
              {opportunity.tweet.authorFollowers.toLocaleString()} followers
            </div>
          </div>
        </div>
        <PriorityBadge priority={opportunity.priority} />
      </div>

      <p className="text-theme-text-secondary text-sm leading-relaxed">
        {opportunity.tweet.text}
      </p>

      <div className="flex items-center gap-4 text-xs text-theme-text-subtle">
        <span>{formatDate(opportunity.tweet.createdAt)}</span>
        <span>{opportunity.tweet.likeCount} likes</span>
        <span>{opportunity.tweet.replyCount} replies</span>
        <span className="text-theme-purple">Score: {opportunity.tweet.engagementScore}</span>
      </div>

      <div className="text-xs text-theme-text-muted">{opportunity.reason}</div>

      {showSuggestion && opportunity.suggestedReply && (
        <div className="mt-3 p-3 rounded-lg bg-white/5 border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-theme-text-muted">Suggested Reply:</span>
            <button
              onClick={copyReply}
              className="text-xs text-theme-purple hover:text-white transition-colors"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className="text-sm text-theme-text-secondary">{opportunity.suggestedReply}</p>
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <a
          href={opportunity.tweet.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 text-center py-2 rounded-lg text-sm font-medium bg-theme-purple/20 text-theme-purple hover:bg-theme-purple/30 transition-colors"
        >
          Open Tweet
        </a>
        <a
          href={`https://twitter.com/intent/tweet?in_reply_to=${opportunity.tweet.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 text-center py-2 rounded-lg text-sm font-medium bg-white/10 text-white hover:bg-white/20 transition-colors"
        >
          Reply
        </a>
      </div>
    </div>
  )
}

export default function MonitorPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [digest, setDigest] = useState<Digest | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'opportunities' | 'influencers' | 'config'>('opportunities')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchDigest()
    }
  }, [session])

  const fetchDigest = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/monitor')
      if (!response.ok) throw new Error('Failed to fetch digest')
      const data = await response.json()
      setDigest(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-theme-bg">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4" />
          <p className="text-theme-text-muted">Generating monitoring digest...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative">
      <div className="fixed inset-0 bg-gradient-bg" />

      <div className="relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-20 nav-glass">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="flex items-center gap-2 group">
                <div className="logo-container transition-transform group-hover:scale-110">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="font-display font-bold text-xl text-white">Docmaid</span>
              </Link>
              <span className="badge-beta">Monitor</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-theme-text-secondary hover:text-white hover:bg-white/10 transition-all"
              >
                Dashboard
              </Link>
              <button
                onClick={fetchDigest}
                className="px-3 py-1.5 rounded-lg text-sm font-medium bg-theme-purple/20 text-theme-purple hover:bg-theme-purple/30 transition-all"
              >
                Refresh
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          {/* Title */}
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold text-white mb-2">
              Twitter Monitor
            </h1>
            <p className="text-theme-text-muted">
              Engagement opportunities and influencer tracking for Docmaid
            </p>
          </div>

          {/* API Status Alert */}
          {digest && !digest.apiStatus.configured && (
            <div className="mb-6 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-yellow-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <h3 className="font-semibold text-yellow-400">Twitter API Not Configured</h3>
                  <p className="text-sm text-yellow-400/80 mt-1">
                    Add your Twitter API credentials to enable live monitoring. See the Config tab for setup instructions.
                  </p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
              <p className="text-red-400">{error}</p>
            </div>
          )}

          {/* Summary Cards */}
          {digest && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="glass-card p-4 text-center">
                <div className="text-3xl font-bold text-white">{digest.summary.totalOpportunities}</div>
                <div className="text-sm text-theme-text-muted">Total Opportunities</div>
              </div>
              <div className="glass-card p-4 text-center">
                <div className="text-3xl font-bold text-red-400">{digest.summary.highPriority}</div>
                <div className="text-sm text-theme-text-muted">High Priority</div>
              </div>
              <div className="glass-card p-4 text-center">
                <div className="text-3xl font-bold text-yellow-400">{digest.summary.mediumPriority}</div>
                <div className="text-sm text-theme-text-muted">Medium Priority</div>
              </div>
              <div className="glass-card p-4 text-center">
                <div className="text-3xl font-bold text-theme-purple">{digest.summary.influencersChecked}</div>
                <div className="text-sm text-theme-text-muted">Influencers Checked</div>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-white/10 pb-4">
            {(['opportunities', 'influencers', 'config'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab
                    ? 'bg-theme-purple text-white'
                    : 'text-theme-text-muted hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'opportunities' && digest && (
            <div className="space-y-6">
              {/* Suggested Actions */}
              {digest.suggestedActions.length > 0 && (
                <div className="glass-card p-5">
                  <h2 className="font-semibold text-white mb-3">Today's Actions</h2>
                  <ul className="space-y-2">
                    {digest.suggestedActions.map((action, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-theme-text-secondary">
                        <span className="text-theme-purple">•</span>
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Opportunities */}
              <div>
                <h2 className="font-semibold text-white mb-4">
                  Engagement Opportunities ({digest.opportunities.length})
                </h2>
                {digest.opportunities.length === 0 ? (
                  <div className="glass-card p-8 text-center">
                    <p className="text-theme-text-muted">
                      {digest.apiStatus.configured
                        ? 'No opportunities found. Try adding more keywords or influencers.'
                        : 'Configure Twitter API to see opportunities.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {digest.opportunities.map((opp) => (
                      <TweetCard key={opp.id} opportunity={opp} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'influencers' && (
            <div className="space-y-6">
              <div className="glass-card p-5">
                <h2 className="font-semibold text-white mb-4">Tracked Influencers</h2>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {MONITOR_CONFIG.influencers.map((inf) => (
                    <a
                      key={inf.handle}
                      href={`https://twitter.com/${inf.handle}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-full bg-theme-purple/20 flex items-center justify-center text-theme-purple font-bold">
                        {inf.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-medium text-white">{inf.name}</div>
                        <div className="text-sm text-theme-text-muted">@{inf.handle}</div>
                      </div>
                      <span className="ml-auto px-2 py-0.5 text-xs rounded-full bg-white/10 text-theme-text-subtle">
                        {inf.category}
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Top Influencer Tweets */}
              {digest && digest.topInfluencerTweets.length > 0 && (
                <div>
                  <h2 className="font-semibold text-white mb-4">Recent Influencer Tweets</h2>
                  <div className="space-y-4">
                    {digest.topInfluencerTweets.map((tweet) => (
                      <div key={tweet.id} className="glass-card p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-semibold text-white">{tweet.authorName}</span>
                          <span className="text-theme-text-subtle text-sm">@{tweet.authorUsername}</span>
                          <span className="text-xs text-theme-text-subtle">{formatDate(tweet.createdAt)}</span>
                        </div>
                        <p className="text-theme-text-secondary text-sm mb-3">{tweet.text}</p>
                        <a
                          href={tweet.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-theme-purple hover:underline"
                        >
                          View Tweet →
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'config' && (
            <div className="space-y-6">
              {/* API Setup */}
              <div className="glass-card p-5">
                <h2 className="font-semibold text-white mb-4">Twitter API Setup</h2>

                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
                    <div className={`w-3 h-3 rounded-full ${digest?.apiStatus.configured ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className="text-theme-text-secondary">
                      API Status: {digest?.apiStatus.configured ? 'Configured' : 'Not Configured'}
                    </span>
                    {digest?.apiStatus.tier && (
                      <span className="ml-auto px-2 py-0.5 text-xs rounded-full bg-white/10 text-theme-text-subtle">
                        {digest.apiStatus.tier} tier
                      </span>
                    )}
                  </div>

                  <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                    <h3 className="font-medium text-white mb-3">Setup Instructions</h3>
                    <ol className="space-y-3 text-sm text-theme-text-secondary">
                      <li className="flex gap-2">
                        <span className="text-theme-purple font-medium">1.</span>
                        Go to <a href="https://developer.twitter.com/en/portal/dashboard" target="_blank" rel="noopener noreferrer" className="text-theme-purple hover:underline">developer.twitter.com</a> and create an app
                      </li>
                      <li className="flex gap-2">
                        <span className="text-theme-purple font-medium">2.</span>
                        Generate a Bearer Token (for read access)
                      </li>
                      <li className="flex gap-2">
                        <span className="text-theme-purple font-medium">3.</span>
                        Add to your <code className="px-1 py-0.5 rounded bg-white/10">.env</code> file:
                      </li>
                    </ol>
                    <pre className="mt-3 p-3 rounded-lg bg-slate-900 text-xs overflow-x-auto">
                      <code>{`TWITTER_BEARER_TOKEN=your_bearer_token_here

# Optional: For posting tweets
TWITTER_API_KEY=your_api_key
TWITTER_API_SECRET=your_api_secret
TWITTER_ACCESS_TOKEN=your_access_token
TWITTER_ACCESS_SECRET=your_access_secret`}</code>
                    </pre>
                  </div>

                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                    <h3 className="font-medium text-blue-400 mb-2">API Tier Information</h3>
                    <ul className="text-sm text-blue-400/80 space-y-1">
                      <li>• <strong>Free tier:</strong> User timeline access, 50 tweets/month posting</li>
                      <li>• <strong>Basic ($100/mo):</strong> Search API access for keyword monitoring</li>
                      <li>• Influencer tracking works on free tier!</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Keywords */}
              <div className="glass-card p-5">
                <h2 className="font-semibold text-white mb-4">Monitored Keywords</h2>
                <div className="flex flex-wrap gap-2">
                  {MONITOR_CONFIG.keywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="px-3 py-1 rounded-full text-sm bg-white/10 text-theme-text-secondary"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-sm text-theme-text-muted">
                  Edit keywords in <code className="px-1 py-0.5 rounded bg-white/10">src/lib/social-monitor/config.ts</code>
                </p>
              </div>

              {/* Hashtags */}
              <div className="glass-card p-5">
                <h2 className="font-semibold text-white mb-4">Tracked Hashtags</h2>
                <div className="flex flex-wrap gap-2">
                  {MONITOR_CONFIG.hashtags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full text-sm bg-theme-purple/20 text-theme-purple"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
