'use client'

import { useSession, signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (session) {
      router.push('/dashboard')
    }
  }, [session, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-theme-bg">
        <div className="w-12 h-12 border-3 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Black background with subtle gradient */}
      <div className="fixed inset-0 bg-gradient-bg" />

      {/* Floating particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(40)].map((_, i) => (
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

      {/* Glowing orbs - Blue and Purple */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-[600px] h-[600px] rounded-full bg-orb-blue animate-pulse-glow"
          style={{ top: '-15%', left: '-10%' }}
        />
        <div
          className="absolute w-[500px] h-[500px] rounded-full bg-orb-purple animate-pulse-glow"
          style={{ bottom: '5%', right: '-10%', animationDelay: '2s' }}
        />
        <div
          className="absolute w-[400px] h-[400px] rounded-full bg-orb-blue animate-pulse-glow"
          style={{ top: '40%', left: '30%', animationDelay: '4s', opacity: 0.5 }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Navigation */}
        <nav className="fixed top-0 left-0 right-0 z-50 nav-glass">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="logo-container">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-display font-bold text-xl text-white">Docmaid</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/blog"
                className="px-4 py-2 rounded-xl text-sm font-medium text-white/70 hover:text-white transition-all duration-300 hover:bg-white/10"
              >
                Blog
              </Link>
              <button
                onClick={() => signIn('google')}
                className="px-4 py-2 rounded-xl text-sm font-medium text-white/70 hover:text-white transition-all duration-300 hover:bg-white/10"
              >
                Sign in
              </button>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="pt-32 pb-20 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <div className="badge-primary mb-8 animate-fade-in-up">
              <span className="badge-pulse" />
              <span>Stop copy-pasting. Start converting.</span>
            </div>

            <h1
              className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 animate-fade-in-up text-balance"
              style={{ animationDelay: '100ms' }}
            >
              Markdown to Google Docs,{' '}
              <span className="text-gradient">Without the Pain</span>
            </h1>

            <p
              className="text-lg md:text-xl text-theme-text-muted max-w-2xl mx-auto mb-10 animate-fade-in-up text-balance"
              style={{ animationDelay: '200ms' }}
            >
              You write PRDs in Markdown. Your stakeholders want Google Docs.
              Manually reformatting tables, code blocks, and screenshotting Mermaid diagrams wastes hours.
              <span className="text-white font-medium"> Docmaid does it in one click.</span>
            </p>

            <div
              className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up"
              style={{ animationDelay: '300ms' }}
            >
              <button
                onClick={() => signIn('google')}
                className="btn-gradient px-8 py-4 text-lg"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Get Started Free
              </button>
              <a href="#how-it-works" className="btn-ghost px-8 py-4 text-lg">
                See how it works
              </a>
            </div>

            <p
              className="text-sm text-theme-text-subtle mt-6 animate-fade-in-up"
              style={{ animationDelay: '400ms' }}
            >
              No credit card required. Uses your Google Drive.
            </p>
          </div>

          {/* Product Preview */}
          <div
            className="max-w-5xl mx-auto mt-16 px-4 animate-fade-in-up"
            style={{ animationDelay: '500ms' }}
          >
            <div className="glass-card rounded-3xl p-2 overflow-hidden shadow-lg">
              <div className="rounded-2xl p-4 md:p-8" style={{ background: 'rgba(30, 41, 59, 0.5)' }}>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="glass-card rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-3 h-3 rounded-full bg-red-400" />
                      <div className="w-3 h-3 rounded-full bg-yellow-400" />
                      <div className="w-3 h-3 rounded-full bg-green-400" />
                      <span className="text-xs text-white/40 ml-2">markdown</span>
                    </div>
                    <pre className="text-xs text-white/60 font-mono overflow-hidden">
{`# Feature PRD

## Overview
User authentication system...

\`\`\`mermaid
flowchart TD
    A[User] --> B[Login]
    B --> C{Valid?}
    C -->|Yes| D[Dashboard]
\`\`\``}
                    </pre>
                  </div>
                  <div className="glass-card rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <svg className="w-4 h-4 text-theme-blue" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/>
                      </svg>
                      <span className="text-xs text-white/40">Google Docs</span>
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 bg-white rounded w-1/2" />
                      <div className="h-3 bg-white/20 rounded w-3/4" />
                      <div className="h-3 bg-white/20 rounded w-full" />
                      <div className="h-16 rounded-lg mt-3 flex items-center justify-center" style={{ background: 'var(--color-blue-subtle)' }}>
                        <span className="text-xs text-theme-blue-light">Rendered Diagram</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section className="py-20 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
                The Markdown-to-Docs Problem
              </h2>
              <p className="text-lg text-theme-text-muted max-w-2xl mx-auto">
                Every PM and developer knows this pain. You write beautiful documentation in Markdown,
                then spend forever reformatting it for people who live in Google Docs.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ),
                  title: 'Tables Break Completely',
                  description: 'Copy a markdown table into Docs? It becomes a mess of pipes and dashes. You end up rebuilding it cell by cell.',
                },
                {
                  icon: (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  ),
                  title: 'Diagrams Need Screenshots',
                  description: 'Mermaid diagrams? Render them somewhere else, screenshot, crop, upload, resize. Every. Single. Time.',
                },
                {
                  icon: (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ),
                  title: 'Hours of Reformatting',
                  description: "Headers lose their hierarchy. Code blocks become plain text. Blockquotes disappear. You fix it all manually.",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="feature-card animate-fade-in-up"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="icon-container" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171' }}>
                    {item.icon}
                  </div>
                  <h3 className="font-display font-bold text-xl text-white mb-3">{item.title}</h3>
                  <p className="text-theme-text-muted">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Solution Section */}
        <section className="py-20 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
                Docmaid Fixes All of This
              </h2>
              <p className="text-lg text-theme-text-muted max-w-2xl mx-auto">
                Paste your markdown. Click export. Get a perfectly formatted Google Doc with everything intact.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ),
                  title: 'Tables Just Work',
                  description: 'GFM tables convert to properly formatted Google Docs tables. Headers, alignment, everything preserved.',
                  colorClass: 'icon-blue',
                },
                {
                  icon: (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                    </svg>
                  ),
                  title: 'Auto-Rendered Diagrams',
                  description: 'Mermaid flowcharts, sequence diagrams, ERDs - automatically rendered and embedded as images.',
                  colorClass: 'icon-purple',
                },
                {
                  icon: (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  ),
                  title: 'One-Click Export',
                  description: 'Headers, code blocks, lists, blockquotes - all formatted correctly. Ready to share in seconds.',
                  colorClass: 'icon-blue',
                },
                {
                  icon: (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  ),
                  title: 'Consistent & Professional',
                  description: 'Every document looks polished and uniform. Same styling, same formatting - your docs always look professional.',
                  colorClass: 'icon-purple',
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="feature-card animate-fade-in-up"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className={`icon-container ${item.colorClass}`}>
                    {item.icon}
                  </div>
                  <h3 className="font-display font-bold text-xl text-white mb-3">{item.title}</h3>
                  <p className="text-theme-text-muted text-sm">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section id="how-it-works" className="py-20 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">Dead Simple</h2>
              <p className="text-lg text-theme-text-muted">No setup. No configuration. Just paste and export.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                { num: '1', title: 'Paste Markdown', desc: 'Paste your PRD, README, or any .md file. See a live preview as you edit.' },
                { num: '2', title: 'Click Export', desc: 'We handle all the formatting. Tables, diagrams, code blocks - everything converts automatically.' },
                { num: '3', title: 'Share with Anyone', desc: 'Your Google Doc is ready. Share the link with stakeholders, managers, or anyone.' },
              ].map((step, i) => (
                <div key={i} className="text-center animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="step-number">{step.num}</div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">{step.title}</h3>
                  <p className="text-theme-text-muted text-sm">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Trust Section */}
        <section className="py-16 px-6">
          <div className="max-w-4xl mx-auto glass-card rounded-3xl p-8">
            <div className="flex flex-wrap items-center justify-center gap-8 mb-6">
              {[
                { icon: <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>, name: 'Google Docs' },
                { icon: <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>, name: 'Mermaid' },
                { icon: <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L1.5 6v12L12 24l10.5-6V6L12 0zm0 2.5L19.5 7 12 11.5 4.5 7 12 2.5zM3 8.5l8 4.5v8l-8-4.5v-8zm10 12.5v-8l8-4.5v8l-8 4.5z"/></svg>, name: 'Google Drive' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-theme-text-subtle">
                  {item.icon}
                  <span className="font-medium">{item.name}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-theme-text-subtle text-center">
              Your documents stay in your Google Drive. We never store your content on our servers.
            </p>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-6">
          <div className="max-w-3xl mx-auto cta-section">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-6">
              Stop Wasting Time on Formatting
            </h2>
            <p className="text-lg text-theme-text-secondary mb-8">
              Your PRDs deserve better than copy-paste formatting hell. Convert in seconds, not hours.
            </p>
            <button
              onClick={() => signIn('google')}
              className="btn-white"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Start Converting for Free
            </button>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 px-6 nav-glass" style={{ borderTop: '1px solid var(--border-light)', borderBottom: 'none' }}>
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="logo-container-sm">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-display font-semibold text-white">Docmaid</span>
            </div>
            <div className="flex items-center gap-6">
              <a
                href="https://x.com/getdocmaid"
                target="_blank"
                rel="noopener noreferrer"
                className="text-theme-text-subtle hover:text-white transition-colors"
                aria-label="Follow us on X"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <Link href="/blog" className="text-sm text-theme-text-subtle hover:text-white transition-colors">Blog</Link>
              <Link href="/privacy" className="text-sm text-theme-text-subtle hover:text-white transition-colors">Privacy</Link>
              <Link href="/terms" className="text-sm text-theme-text-subtle hover:text-white transition-colors">Terms</Link>
            </div>
          </div>
        </footer>
      </div>
    </main>
  )
}
