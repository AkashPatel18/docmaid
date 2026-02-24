'use client'

import { useSession, signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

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
      <div className="min-h-screen flex items-center justify-center bg-warm-100">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-warm">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-display font-bold text-xl text-gray-900">Docmaid</span>
          </div>
          <button
            onClick={() => signIn('google')}
            className="text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors"
          >
            Sign in
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 badge badge-primary mb-6 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-primary-600 animate-pulse" />
            Stop copy-pasting. Start converting.
          </div>

          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 animate-slide-up text-balance">
            Markdown to Google Docs,{' '}
            <span className="gradient-text">Without the Pain</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-10 animate-slide-up text-balance">
            You write PRDs in Markdown. Your stakeholders want Google Docs.
            Manually reformatting tables, code blocks, and screenshotting Mermaid diagrams wastes hours.
            <span className="text-gray-900 font-medium"> Docmaid does it in one click.</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
            <button
              onClick={() => signIn('google')}
              className="btn-primary text-lg px-8 py-4"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Get Started Free
            </button>
            <a href="#how-it-works" className="btn-secondary text-lg px-8 py-4">
              See how it works
            </a>
          </div>

          <p className="text-sm text-gray-500 mt-6">
            No credit card required. Uses your Google Drive.
          </p>
        </div>

        {/* Product Preview */}
        <div className="max-w-5xl mx-auto mt-16 px-4">
          <div className="card p-2 animate-float">
            <div className="bg-gray-50 rounded-xl p-4 md:p-8">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-4 border border-border">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                    <span className="text-xs text-gray-400 ml-2">markdown</span>
                  </div>
                  <pre className="text-xs text-gray-600 font-mono overflow-hidden">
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
                <div className="bg-white rounded-lg p-4 border border-border">
                  <div className="flex items-center gap-2 mb-3">
                    <svg className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/>
                    </svg>
                    <span className="text-xs text-gray-400">Google Docs</span>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-900 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-full" />
                    <div className="h-16 bg-primary-50 rounded-lg mt-3 flex items-center justify-center">
                      <span className="text-xs text-primary-600">Rendered Diagram</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-heading mb-4">The Markdown-to-Docs Problem</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Every PM and developer knows this pain. You write beautiful documentation in Markdown,
              then spend forever reformatting it for people who live in Google Docs.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="card card-hover p-8">
              <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-display font-bold text-xl text-gray-900 mb-3">
                Tables Break Completely
              </h3>
              <p className="text-gray-600">
                Copy a markdown table into Docs? It becomes a mess of pipes and dashes. You end up rebuilding it cell by cell.
              </p>
            </div>

            <div className="card card-hover p-8">
              <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="font-display font-bold text-xl text-gray-900 mb-3">
                Diagrams Need Screenshots
              </h3>
              <p className="text-gray-600">
                Mermaid diagrams? Render them somewhere else, screenshot, crop, upload, resize. Every. Single. Time.
              </p>
            </div>

            <div className="card card-hover p-8">
              <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-display font-bold text-xl text-gray-900 mb-3">
                Hours of Reformatting
              </h3>
              <p className="text-gray-600">
                Headers lose their hierarchy. Code blocks become plain text. Blockquotes disappear. You fix it all manually.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="py-20 px-6 bg-warm-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-heading mb-4">Docmaid Fixes All of This</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Paste your markdown. Click export. Get a perfectly formatted Google Doc with everything intact.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card card-hover p-8 bg-white">
              <div className="w-12 h-12 rounded-2xl bg-primary-100 flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-display font-bold text-xl text-gray-900 mb-3">
                Tables Just Work
              </h3>
              <p className="text-gray-600">
                GFM tables convert to properly formatted Google Docs tables. Headers, alignment, everything preserved.
              </p>
            </div>

            <div className="card card-hover p-8 bg-white">
              <div className="w-12 h-12 rounded-2xl bg-accent-100 flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-accent-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                </svg>
              </div>
              <h3 className="font-display font-bold text-xl text-gray-900 mb-3">
                Auto-Rendered Diagrams
              </h3>
              <p className="text-gray-600">
                Mermaid flowcharts, sequence diagrams, ERDs - automatically rendered and embedded as images.
              </p>
            </div>

            <div className="card card-hover p-8 bg-white">
              <div className="w-12 h-12 rounded-2xl bg-green-100 flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-display font-bold text-xl text-gray-900 mb-3">
                One-Click Export
              </h3>
              <p className="text-gray-600">
                Headers, code blocks, lists, blockquotes - all formatted correctly. Ready to share in seconds.
              </p>
            </div>

            <div className="card card-hover p-8 bg-white">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="font-display font-bold text-xl text-gray-900 mb-3">
                Consistent & Professional
              </h3>
              <p className="text-gray-600">
                Every document looks polished and uniform. Same styling, same formatting - your docs always look professional.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-heading mb-4">Dead Simple</h2>
            <p className="text-lg text-gray-600">No setup. No configuration. Just paste and export.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-primary text-white flex items-center justify-center text-2xl font-bold mx-auto mb-6 shadow-button">
                1
              </div>
              <h3 className="font-display font-bold text-lg text-gray-900 mb-2">
                Paste Markdown
              </h3>
              <p className="text-gray-600 text-sm">
                Paste your PRD, README, or any .md file. See a live preview as you edit.
              </p>
            </div>

            <div className="text-center relative">
              <div className="hidden md:block absolute top-8 -left-4 w-8 text-gray-300">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14m-7-7l7 7-7 7" />
                </svg>
              </div>
              <div className="w-16 h-16 rounded-full bg-gradient-primary text-white flex items-center justify-center text-2xl font-bold mx-auto mb-6 shadow-button">
                2
              </div>
              <h3 className="font-display font-bold text-lg text-gray-900 mb-2">
                Click Export
              </h3>
              <p className="text-gray-600 text-sm">
                We handle all the formatting. Tables, diagrams, code blocks - everything converts automatically.
              </p>
              <div className="hidden md:block absolute top-8 -right-4 w-8 text-gray-300">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14m-7-7l7 7-7 7" />
                </svg>
              </div>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-primary text-white flex items-center justify-center text-2xl font-bold mx-auto mb-6 shadow-button">
                3
              </div>
              <h3 className="font-display font-bold text-lg text-gray-900 mb-2">
                Share with Anyone
              </h3>
              <p className="text-gray-600 text-sm">
                Your Google Doc is ready. Share the link with stakeholders, managers, or anyone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 px-6 bg-white border-t border-border">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex flex-wrap items-center justify-center gap-8 mb-8">
            <div className="flex items-center gap-2 text-gray-400">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span className="font-medium">Google Docs</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
              <span className="font-medium">Mermaid</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0L1.5 6v12L12 24l10.5-6V6L12 0zm0 2.5L19.5 7 12 11.5 4.5 7 12 2.5zM3 8.5l8 4.5v8l-8-4.5v-8zm10 12.5v-8l8-4.5v8l-8 4.5z"/>
              </svg>
              <span className="font-medium">Google Drive</span>
            </div>
          </div>
          <p className="text-sm text-gray-500">
            Your documents stay in your Google Drive. We never store your content on our servers.
          </p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-primary">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-6">
            Stop Wasting Time on Formatting
          </h2>
          <p className="text-lg text-white/80 mb-8">
            Your PRDs deserve better than copy-paste formatting hell. Convert in seconds, not hours.
          </p>
          <button
            onClick={() => signIn('google')}
            className="inline-flex items-center gap-2 bg-white text-primary-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-colors shadow-lg"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Start Converting for Free
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 bg-gray-900 text-gray-400">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-primary flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-display font-semibold text-white">Docmaid</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="/privacy" className="text-sm hover:text-white transition-colors">Privacy Policy</a>
            <a href="/terms" className="text-sm hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </main>
  )
}
