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
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Docmaid
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Convert your Markdown PRDs to Google Docs with full Mermaid diagram support.
            No more manual copy-pasting or screenshot hassles.
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="text-3xl mb-3">📝</div>
            <h3 className="font-semibold text-lg mb-2">Paste Markdown</h3>
            <p className="text-gray-600 text-sm">
              Paste your .md file content directly. Supports GFM, tables, and code blocks.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="text-3xl mb-3">📊</div>
            <h3 className="font-semibold text-lg mb-2">Mermaid Diagrams</h3>
            <p className="text-gray-600 text-sm">
              Flowcharts, sequence diagrams, ERDs - all automatically rendered as images.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="text-3xl mb-3">📄</div>
            <h3 className="font-semibold text-lg mb-2">Google Docs</h3>
            <p className="text-gray-600 text-sm">
              One-click export to Google Docs. Share with stakeholders instantly.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <button
            onClick={() => signIn('google')}
            className="inline-flex items-center gap-3 bg-gray-900 text-white px-8 py-4 rounded-lg font-medium hover:bg-gray-800 transition-colors"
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
            Sign in with Google
          </button>
          <p className="text-sm text-gray-500 mt-4">
            Free to use. We request Google Docs permissions to create documents on your behalf.
          </p>
        </div>

        {/* How it works */}
        <div className="mt-20">
          <h2 className="text-2xl font-bold text-center mb-10">How it works</h2>
          <div className="flex flex-col md:flex-row gap-4 items-center justify-center">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center text-sm font-medium">1</span>
              <span>Paste your Markdown</span>
            </div>
            <div className="hidden md:block text-gray-300">→</div>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center text-sm font-medium">2</span>
              <span>Click Convert</span>
            </div>
            <div className="hidden md:block text-gray-300">→</div>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center text-sm font-medium">3</span>
              <span>Get Google Doc link</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
