import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy'
  timestamp: string
  version: string
  uptime: number
  checks: {
    database: {
      status: 'up' | 'down'
      latencyMs?: number
      error?: string
    }
  }
}

const startTime = Date.now()

export async function GET() {
  const healthStatus: HealthStatus = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '0.1.0',
    uptime: Math.floor((Date.now() - startTime) / 1000),
    checks: {
      database: {
        status: 'down',
      },
    },
  }

  // Check database connectivity
  try {
    const dbStart = Date.now()
    await prisma.$queryRaw`SELECT 1`
    const dbLatency = Date.now() - dbStart

    healthStatus.checks.database = {
      status: 'up',
      latencyMs: dbLatency,
    }
  } catch (error: any) {
    healthStatus.status = 'unhealthy'
    healthStatus.checks.database = {
      status: 'down',
      error: error.message || 'Database connection failed',
    }
  }

  // Determine overall status
  const allChecksUp = Object.values(healthStatus.checks).every(
    (check) => check.status === 'up'
  )

  if (!allChecksUp) {
    healthStatus.status = 'unhealthy'
  }

  const httpStatus = healthStatus.status === 'healthy' ? 200 : 503

  return NextResponse.json(healthStatus, {
    status: httpStatus,
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  })
}

// Also support HEAD requests for simple liveness checks
export async function HEAD() {
  try {
    await prisma.$queryRaw`SELECT 1`
    return new NextResponse(null, { status: 200 })
  } catch {
    return new NextResponse(null, { status: 503 })
  }
}
