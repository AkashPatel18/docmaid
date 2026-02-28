'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect, useCallback, Suspense } from 'react'
import Link from 'next/link'

interface Document {
  id: string
  title: string
  status: string
  createdAt: string
  googleDocUrl: string | null
  conversionTimeMs: number | null
  mermaidRenderMs: number | null
  apiRequestMs: number | null
  wordCount: number | null
  characterCount: number | null
  codeBlockCount: number | null
  mermaidCount: number | null
  tableCount: number | null
  imageCount: number | null
  errorMessage: string | null
}

interface Summary {
  totalConversions: number
  successfulConversions: number
  failedConversions: number
  successRate: number
  avgConversionTime: number
  avgMermaidTime: number
  avgApiTime: number
  totalWords: number
  totalMermaidDiagrams: number
  totalCodeBlocks: number
  totalTables: number
}

interface Pagination {
  page: number
  limit: number
  totalCount: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

interface AnalyticsData {
  summary: Summary
  documents: Document[]
  pagination: Pagination
}

function formatTime(ms: number | null): string {
  if (ms === null) return '-'
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(2)}s`
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function GlassCard({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <div
      className={`glass-card relative overflow-hidden animate-fade-in-up ${className}`}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'backwards' }}
    >
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)' }}
      />
      {children}
    </div>
  )
}

function StatCard({ label, value, subtext, icon, delay = 0 }: { label: string; value: string | number; subtext?: string; icon: React.ReactNode; delay?: number }) {
  return (
    <GlassCard delay={delay}>
      <div className="p-5 group hover:scale-[1.02] transition-transform duration-300">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-sm text-theme-text-muted mb-1">{label}</div>
            <div className="text-3xl font-bold text-white">{value}</div>
            {subtext && <div className="text-xs text-theme-text-subtle mt-2">{subtext}</div>}
          </div>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--bg-glass)' }}>
            {icon}
          </div>
        </div>
      </div>
    </GlassCard>
  )
}

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={`rounded ${className}`}
      style={{
        background: 'linear-gradient(90deg, rgba(255,255,255,0.1), rgba(255,255,255,0.2), rgba(255,255,255,0.1))',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s linear infinite',
      }}
    />
  )
}

function AnalyticsContent() {
  const { status: authStatus } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null)

  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all')
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'createdAt')
  const [sortOrder, setSortOrder] = useState(searchParams.get('sortOrder') || 'desc')
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1'))

  useEffect(() => {
    if (authStatus === 'unauthenticated') {
      router.push('/')
    }
  }, [authStatus, router])

  const fetchAnalytics = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
        status: statusFilter,
        sortBy,
        sortOrder,
      })
      if (search) params.set('search', search)

      const res = await fetch(`/api/analytics?${params}`)
      const json = await res.json()
      if (json.summary) {
        setData(json)
      }
    } catch (err) {
      console.error('Failed to fetch analytics:', err)
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter, sortBy, sortOrder, search])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1)
      fetchAnalytics()
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')
    } else {
      setSortBy(field)
      setSortOrder('desc')
    }
    setPage(1)
  }

  if (authStatus === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-theme-bg">
        <div className="w-12 h-12 border-3 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 bg-gradient-bg" />

      {/* Floating particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${2 + Math.random() * 4}px`,
              height: `${2 + Math.random() * 4}px`,
              background: `rgba(255, 255, 255, ${0.1 + Math.random() * 0.2})`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${8 + Math.random() * 12}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* Glowing orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-96 h-96 rounded-full bg-orb-purple animate-pulse-glow"
          style={{ top: '10%', left: '10%', opacity: 0.3 }}
        />
        <div
          className="absolute w-80 h-80 rounded-full bg-orb-blue animate-pulse-glow"
          style={{ bottom: '20%', right: '10%', opacity: 0.2, animationDelay: '2s' }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-20 nav-glass">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="flex items-center gap-2 group">
                <div className="logo-container transition-transform group-hover:scale-110">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="font-display font-bold text-xl text-white">Docmaid</span>
              </Link>
              <span className="text-theme-text-subtle">|</span>
              <span className="text-theme-text-muted font-medium">Analytics</span>
            </div>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-theme-text-secondary hover:text-white transition-all duration-300 hover:bg-white/10"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Dashboard
            </Link>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {/* Page Title */}
          <div className="mb-8 animate-fade-in-up">
            <h1 className="text-3xl font-display font-bold text-white mb-2">Analytics Dashboard</h1>
            <p className="text-theme-text-muted">Track your document conversions and performance metrics</p>
          </div>

          {/* Summary Stats */}
          <div className="mb-10">
            <h2 className="text-lg font-semibold text-theme-text-secondary mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-theme-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Overview
            </h2>
            {loading && !data ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <GlassCard key={i}>
                    <div className="p-5">
                      <Skeleton className="h-4 w-20 mb-3" />
                      <Skeleton className="h-8 w-16 mb-2" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </GlassCard>
                ))}
              </div>
            ) : data ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                  label="Total Conversions"
                  value={data.summary.totalConversions}
                  delay={0}
                  icon={<svg className="w-5 h-5 text-theme-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                />
                <StatCard
                  label="Success Rate"
                  value={`${data.summary.successRate}%`}
                  subtext={`${data.summary.successfulConversions} successful, ${data.summary.failedConversions} failed`}
                  delay={50}
                  icon={<svg className="w-5 h-5 text-theme-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                />
                <StatCard
                  label="Avg Conversion"
                  value={formatTime(data.summary.avgConversionTime)}
                  delay={100}
                  icon={<svg className="w-5 h-5 text-theme-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                />
                <StatCard
                  label="Words Processed"
                  value={data.summary.totalWords.toLocaleString()}
                  delay={150}
                  icon={<svg className="w-5 h-5 text-theme-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" /></svg>}
                />
              </div>
            ) : null}
          </div>

          {/* Performance Breakdown */}
          <div className="mb-10">
            <h2 className="text-lg font-semibold text-theme-text-secondary mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-theme-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Performance Breakdown
            </h2>
            {loading && !data ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                  <GlassCard key={i}>
                    <div className="p-5">
                      <Skeleton className="h-4 w-20 mb-3" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                  </GlassCard>
                ))}
              </div>
            ) : data ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <StatCard
                  label="Avg Mermaid Render"
                  value={formatTime(data.summary.avgMermaidTime)}
                  delay={200}
                  icon={<svg className="w-5 h-5 text-theme-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                />
                <StatCard
                  label="Avg Google API"
                  value={formatTime(data.summary.avgApiTime)}
                  delay={250}
                  icon={<svg className="w-5 h-5 text-theme-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>}
                />
                <StatCard
                  label="Content Processed"
                  value={data.summary.totalMermaidDiagrams}
                  subtext={`diagrams, ${data.summary.totalCodeBlocks} code blocks, ${data.summary.totalTables} tables`}
                  delay={300}
                  icon={<svg className="w-5 h-5 text-theme-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>}
                />
              </div>
            ) : null}
          </div>

          {/* Filters */}
          <GlassCard className="mb-6" delay={350}>
            <div className="p-4 flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-text-subtle" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search documents..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl text-white placeholder-theme-text-subtle transition-all duration-300 focus:ring-2 focus:ring-theme-blue/50 focus:outline-none"
                  style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-light)' }}
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="px-4 py-3 rounded-xl text-white transition-all duration-300 focus:ring-2 focus:ring-theme-blue/50 focus:outline-none cursor-pointer"
                style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-light)' }}
              >
                <option value="all" className="bg-slate-800">All Status</option>
                <option value="completed" className="bg-slate-800">Completed</option>
                <option value="failed" className="bg-slate-800">Failed</option>
              </select>
            </div>
          </GlassCard>

          {/* Documents Table */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-theme-text-secondary mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              Conversion History
              {data && <span className="text-sm font-normal text-theme-text-subtle ml-2">({data.pagination.totalCount} total)</span>}
            </h2>
          </div>

          <GlassCard className="mb-6" delay={400}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <th className="px-5 py-4 text-left text-sm font-semibold text-theme-text-secondary cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('title')}>
                      <div className="flex items-center gap-2">
                        Title
                        {sortBy === 'title' && <svg className={`w-4 h-4 transition-transform ${sortOrder === 'asc' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>}
                      </div>
                    </th>
                    <th className="px-5 py-4 text-left text-sm font-semibold text-theme-text-secondary cursor-pointer hover:text-white transition-colors hidden sm:table-cell" onClick={() => handleSort('createdAt')}>
                      <div className="flex items-center gap-2">
                        Date
                        {sortBy === 'createdAt' && <svg className={`w-4 h-4 transition-transform ${sortOrder === 'asc' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>}
                      </div>
                    </th>
                    <th className="px-5 py-4 text-left text-sm font-semibold text-theme-text-secondary">Status</th>
                    <th className="px-5 py-4 text-left text-sm font-semibold text-theme-text-secondary cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('conversionTimeMs')}>
                      <div className="flex items-center gap-2">
                        Time
                        {sortBy === 'conversionTimeMs' && <svg className={`w-4 h-4 transition-transform ${sortOrder === 'asc' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>}
                      </div>
                    </th>
                    <th className="px-5 py-4 text-left text-sm font-semibold text-theme-text-secondary cursor-pointer hover:text-white transition-colors hidden md:table-cell" onClick={() => handleSort('wordCount')}>
                      <div className="flex items-center gap-2">
                        Words
                        {sortBy === 'wordCount' && <svg className={`w-4 h-4 transition-transform ${sortOrder === 'asc' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>}
                      </div>
                    </th>
                    <th className="px-5 py-4 text-right text-sm font-semibold text-theme-text-secondary">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td className="px-5 py-4"><Skeleton className="h-5 w-32" /></td>
                        <td className="px-5 py-4 hidden sm:table-cell"><Skeleton className="h-5 w-24" /></td>
                        <td className="px-5 py-4"><Skeleton className="h-5 w-16" /></td>
                        <td className="px-5 py-4"><Skeleton className="h-5 w-12" /></td>
                        <td className="px-5 py-4 hidden md:table-cell"><Skeleton className="h-5 w-12" /></td>
                        <td className="px-5 py-4"><Skeleton className="h-5 w-12 ml-auto" /></td>
                      </tr>
                    ))
                  ) : data?.documents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center text-theme-text-subtle">
                        <svg className="w-12 h-12 mx-auto mb-4 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        {search ? 'No documents match your search.' : 'No documents yet.'}
                      </td>
                    </tr>
                  ) : (
                    data?.documents.map((doc, index) => (
                      <tr
                        key={doc.id}
                        className="transition-all duration-300 cursor-pointer hover:bg-white/5"
                        style={{ borderBottom: '1px solid var(--border-subtle)', animation: `fade-in-up 0.3s ease-out ${index * 50}ms backwards` }}
                        onClick={() => setSelectedDoc(doc)}
                      >
                        <td className="px-5 py-4">
                          <span className="text-sm font-medium text-white truncate block max-w-[200px]">{doc.title}</span>
                        </td>
                        <td className="px-5 py-4 hidden sm:table-cell">
                          <span className="text-sm text-theme-text-muted">{formatDate(doc.createdAt)}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={doc.status === 'completed' ? 'status-completed' : doc.status === 'failed' ? 'status-failed' : 'status-pending'}>
                            {doc.status}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-sm text-theme-text-muted">{formatTime(doc.conversionTimeMs)}</span>
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell">
                          <span className="text-sm text-theme-text-muted">{doc.wordCount?.toLocaleString() || '-'}</span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          {doc.googleDocUrl && (
                            <a
                              href={doc.googleDocUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium text-theme-text-secondary hover:text-white transition-all duration-300 hover:bg-white/10"
                            >
                              Open
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                            </a>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>

          {/* Pagination */}
          {data && data.pagination.totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in-up" style={{ animationDelay: '450ms', animationFillMode: 'backwards' }}>
              <div className="text-sm text-theme-text-subtle">
                Showing {((data.pagination.page - 1) * data.pagination.limit) + 1} to {Math.min(data.pagination.page * data.pagination.limit, data.pagination.totalCount)} of {data.pagination.totalCount} documents
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={!data.pagination.hasPrevPage}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-theme-text-secondary transition-all duration-300 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-light)' }}
                >
                  Previous
                </button>
                <div className="flex items-center gap-1">
                  {[...Array(Math.min(5, data.pagination.totalPages))].map((_, i) => {
                    let pageNum: number
                    if (data.pagination.totalPages <= 5) {
                      pageNum = i + 1
                    } else if (page <= 3) {
                      pageNum = i + 1
                    } else if (page >= data.pagination.totalPages - 2) {
                      pageNum = data.pagination.totalPages - 4 + i
                    } else {
                      pageNum = page - 2 + i
                    }
                    return (
                      <button
                        key={i}
                        onClick={() => setPage(pageNum)}
                        className="w-10 h-10 rounded-xl text-sm font-medium transition-all duration-300"
                        style={{
                          background: page === pageNum ? 'var(--gradient-primary)' : 'transparent',
                          color: page === pageNum ? '#fff' : 'var(--text-muted)',
                          boxShadow: page === pageNum ? 'var(--glow-blue)' : 'none',
                        }}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={!data.pagination.hasNextPage}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-theme-text-secondary transition-all duration-300 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-light)' }}
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* Detail Modal */}
          {selectedDoc && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setSelectedDoc(null)}>
              <div className="absolute inset-0 animate-fade-in" style={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(8px)' }} />
              <div
                className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl animate-scale-in glass-card"
                onClick={(e) => e.stopPropagation()}
                style={{ background: 'rgba(30, 41, 59, 0.9)' }}
              >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)' }} />
                <div className="p-6" style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1 pr-4">
                      <h3 className="text-xl font-display font-bold text-white">{selectedDoc.title}</h3>
                      <p className="text-sm text-theme-text-subtle mt-1">{formatDate(selectedDoc.createdAt)}</p>
                    </div>
                    <button onClick={() => setSelectedDoc(null)} className="w-10 h-10 rounded-xl flex items-center justify-center text-theme-text-subtle hover:text-white hover:bg-white/10 transition-all duration-300">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="p-6 space-y-6">
                  <div>
                    <div className="text-sm font-medium text-theme-text-muted mb-3">Status</div>
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium ${selectedDoc.status === 'completed' ? 'status-completed' : selectedDoc.status === 'failed' ? 'status-failed' : 'status-pending'}`}>
                      {selectedDoc.status === 'completed' && <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}
                      {selectedDoc.status === 'failed' && <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>}
                      {selectedDoc.status}
                    </span>
                    {selectedDoc.errorMessage && (
                      <div className="mt-3 p-3 rounded-xl text-sm alert-error">{selectedDoc.errorMessage}</div>
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-theme-text-muted mb-3">Performance</div>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: 'Total Time', value: formatTime(selectedDoc.conversionTimeMs) },
                        { label: 'Mermaid', value: formatTime(selectedDoc.mermaidRenderMs) },
                        { label: 'Google API', value: formatTime(selectedDoc.apiRequestMs) },
                      ].map((item, i) => (
                        <div key={i} className="p-4 rounded-xl" style={{ background: 'var(--bg-glass)' }}>
                          <div className="text-xs text-theme-text-subtle mb-1">{item.label}</div>
                          <div className="text-lg font-semibold text-white">{item.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-theme-text-muted mb-3">Content</div>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: 'Words', value: selectedDoc.wordCount?.toLocaleString() || '-' },
                        { label: 'Characters', value: selectedDoc.characterCount?.toLocaleString() || '-' },
                        { label: 'Mermaid Diagrams', value: selectedDoc.mermaidCount || 0 },
                        { label: 'Code Blocks', value: selectedDoc.codeBlockCount || 0 },
                        { label: 'Tables', value: selectedDoc.tableCount || 0 },
                        { label: 'Images', value: selectedDoc.imageCount || 0 },
                      ].map((item, i) => (
                        <div key={i} className="flex justify-between items-center py-3 px-4 rounded-xl" style={{ background: i % 2 === 0 ? 'rgba(255, 255, 255, 0.03)' : 'transparent' }}>
                          <span className="text-sm text-theme-text-muted">{item.label}</span>
                          <span className="text-sm font-medium text-white">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {selectedDoc.googleDocUrl && (
                    <a href={selectedDoc.googleDocUrl} target="_blank" rel="noopener noreferrer" className="btn-gradient flex items-center justify-center gap-2 w-full py-3">
                      Open in Google Docs
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        @keyframes scale-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
      `}</style>
    </div>
  )
}

function AnalyticsLoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-theme-bg">
      <div className="w-12 h-12 border-3 border-white/30 border-t-white rounded-full animate-spin" />
    </div>
  )
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<AnalyticsLoadingFallback />}>
      <AnalyticsContent />
    </Suspense>
  )
}
