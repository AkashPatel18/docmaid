import { NextRequest } from 'next/server'
import { createLogger } from './logger'

const logger = createLogger('rate-limit')

interface RateLimitConfig {
  windowMs: number      // Time window in milliseconds
  maxRequests: number   // Max requests per window
}

interface RateLimitEntry {
  count: number
  resetTime: number
}

// In-memory store for rate limiting
// Note: This works for single-instance deployments
// For multi-instance, use Redis (see comments below)
const rateLimitStore = new Map<string, RateLimitEntry>()

// Cleanup old entries every 5 minutes
const CLEANUP_INTERVAL = 5 * 60 * 1000
let lastCleanup = Date.now()

function cleanupExpiredEntries() {
  const now = Date.now()
  if (now - lastCleanup < CLEANUP_INTERVAL) return

  lastCleanup = now
  let cleaned = 0

  rateLimitStore.forEach((entry, key) => {
    if (entry.resetTime < now) {
      rateLimitStore.delete(key)
      cleaned++
    }
  })

  if (cleaned > 0) {
    logger.debug('Cleaned up expired rate limit entries', { count: cleaned })
  }
}

// Default rate limit configurations
export const RATE_LIMITS = {
  // Conversion is expensive (Playwright + Google API)
  convert: {
    windowMs: 60 * 1000,  // 1 minute
    maxRequests: 10,      // 10 conversions per minute
  },
  // Streaming conversion (same limits)
  convertStream: {
    windowMs: 60 * 1000,
    maxRequests: 10,
  },
  // Analytics reads are lighter
  analytics: {
    windowMs: 60 * 1000,
    maxRequests: 60,      // 60 requests per minute
  },
  // General API default
  default: {
    windowMs: 60 * 1000,
    maxRequests: 100,
  },
} as const

export type RateLimitType = keyof typeof RATE_LIMITS

/**
 * Get client identifier from request
 * Uses user ID if authenticated, otherwise falls back to IP
 */
export function getClientId(request: NextRequest, userId?: string): string {
  if (userId) {
    return `user:${userId}`
  }

  // Try to get real IP from headers (for proxied requests)
  const forwardedFor = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const ip = forwardedFor?.split(',')[0]?.trim() || realIp || 'unknown'

  return `ip:${ip}`
}

export interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  resetTime: number
  retryAfterMs?: number
}

/**
 * Check rate limit for a client
 * @param clientId - Unique client identifier
 * @param type - Type of rate limit to apply
 * @returns RateLimitResult with success status and metadata
 */
export function checkRateLimit(
  clientId: string,
  type: RateLimitType = 'default'
): RateLimitResult {
  // Cleanup old entries periodically
  cleanupExpiredEntries()

  const config = RATE_LIMITS[type]
  const now = Date.now()
  const key = `${type}:${clientId}`

  let entry = rateLimitStore.get(key)

  // If no entry or window expired, create new entry
  if (!entry || entry.resetTime < now) {
    entry = {
      count: 1,
      resetTime: now + config.windowMs,
    }
    rateLimitStore.set(key, entry)

    return {
      success: true,
      limit: config.maxRequests,
      remaining: config.maxRequests - 1,
      resetTime: entry.resetTime,
    }
  }

  // Increment count
  entry.count++

  // Check if over limit
  if (entry.count > config.maxRequests) {
    const retryAfterMs = entry.resetTime - now

    logger.warn('Rate limit exceeded', {
      clientId,
      type,
      count: entry.count,
      limit: config.maxRequests,
      retryAfterMs,
    })

    return {
      success: false,
      limit: config.maxRequests,
      remaining: 0,
      resetTime: entry.resetTime,
      retryAfterMs,
    }
  }

  return {
    success: true,
    limit: config.maxRequests,
    remaining: config.maxRequests - entry.count,
    resetTime: entry.resetTime,
  }
}

/**
 * Create rate limit response headers
 */
export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.ceil(result.resetTime / 1000)),
  }

  if (!result.success && result.retryAfterMs) {
    headers['Retry-After'] = String(Math.ceil(result.retryAfterMs / 1000))
  }

  return headers
}

/*
 * For production multi-instance deployments, replace the in-memory store
 * with Redis using @upstash/redis:
 *
 * import { Redis } from '@upstash/redis'
 * import { Ratelimit } from '@upstash/ratelimit'
 *
 * const redis = new Redis({
 *   url: process.env.UPSTASH_REDIS_URL,
 *   token: process.env.UPSTASH_REDIS_TOKEN,
 * })
 *
 * const ratelimit = new Ratelimit({
 *   redis,
 *   limiter: Ratelimit.slidingWindow(10, '1 m'),
 *   analytics: true,
 * })
 *
 * export async function checkRateLimitRedis(clientId: string) {
 *   const { success, limit, remaining, reset } = await ratelimit.limit(clientId)
 *   return { success, limit, remaining, resetTime: reset }
 * }
 */
