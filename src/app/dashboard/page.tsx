'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { MarkdownPreview } from '@/components/MarkdownPreview'

interface Document {
  id: string
  title: string
  status: string
  googleDocUrl: string | null
  createdAt: string
}

const SAMPLE_MARKDOWN = `# Feature PRD: User Authentication

## Overview

This document outlines the implementation plan for adding user authentication to our platform. The goal is to provide secure, seamless login experience.

## Goals

- Enable secure user registration and login
- Support OAuth providers (Google, GitHub)
- Implement session management
- Add role-based access control

## Architecture

\`\`\`mermaid
flowchart TD
    A[User] --> B[Login Page]
    B --> C{Auth Method}
    C -->|Email| D[Email/Password]
    C -->|OAuth| E[Google/GitHub]
    D --> F[Validate Credentials]
    E --> F
    F --> G[Create Session]
    G --> H[Dashboard]
\`\`\`

## Technical Requirements

### Backend

| Component | Technology | Notes |
|-----------|------------|-------|
| Auth Library | NextAuth.js | Handles OAuth flow |
| Database | PostgreSQL | Store user sessions |
| Encryption | bcrypt | Password hashing |

### API Endpoints

\`\`\`typescript
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/session
\`\`\`

## Timeline

1. **Phase 1**: Basic email/password auth
2. **Phase 2**: OAuth integration
3. **Phase 3**: Role-based permissions

## Success Metrics

- Login success rate > 99%
- Session creation < 200ms
- Zero security vulnerabilities

> **Note**: All sensitive data must be encrypted at rest and in transit.
`

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [markdown, setMarkdown] = useState(SAMPLE_MARKDOWN)
  const [title, setTitle] = useState('Feature PRD: User Authentication')
  const [converting, setConverting] = useState(false)
  const [documents, setDocuments] = useState<Document[]>([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/')
    }
  }, [status, router])

  useEffect(() => {
    fetchDocuments()
  }, [])

  const fetchDocuments = async () => {
    try {
      const res = await fetch('/api/convert')
      const data = await res.json()
      if (data.documents) {
        setDocuments(data.documents)
      }
    } catch (err) {
      console.error('Failed to fetch documents:', err)
    }
  }

  const handleConvert = async () => {
    if (!title.trim() || !markdown.trim()) {
      setError('Please provide both title and markdown content')
      return
    }

    setConverting(true)
    setError('')
    setSuccess('')

    try {
      const res = await fetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, markdown }),
      })

      const data = await res.json()

      if (data.success) {
        setSuccess(`Document created! Opening Google Docs...`)
        window.open(data.googleDocUrl, '_blank')
        fetchDocuments()
      } else {
        setError(data.error || 'Conversion failed')
      }
    } catch (err) {
      setError('Failed to convert document')
    } finally {
      setConverting(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-gray-900">Docmaid</h1>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Beta</span>
          </div>
          <div className="flex items-center gap-4">
            <img
              src={session?.user?.image || ''}
              alt=""
              className="w-8 h-8 rounded-full"
            />
            <span className="text-sm text-gray-600 hidden sm:block">{session?.user?.email}</span>
            <button
              onClick={() => signOut()}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Title Input */}
        <div className="mb-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Document title..."
            className="w-full px-4 py-3 text-lg font-medium border-0 border-b-2 border-gray-200 focus:border-gray-900 focus:ring-0 bg-transparent"
          />
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">
            {success}
          </div>
        )}

        {/* Editor/Preview Container */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Editor Panel */}
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b">
              <span className="text-sm font-medium text-gray-700">Markdown</span>
              <div className="lg:hidden flex gap-1">
                <button
                  onClick={() => setActiveTab('edit')}
                  className={`px-3 py-1 text-xs rounded ${activeTab === 'edit' ? 'bg-gray-900 text-white' : 'text-gray-600'}`}
                >
                  Edit
                </button>
                <button
                  onClick={() => setActiveTab('preview')}
                  className={`px-3 py-1 text-xs rounded ${activeTab === 'preview' ? 'bg-gray-900 text-white' : 'text-gray-600'}`}
                >
                  Preview
                </button>
              </div>
            </div>
            <div className={`${activeTab === 'preview' ? 'hidden lg:block' : ''}`}>
              <textarea
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                placeholder="Write your markdown here..."
                className="w-full h-[calc(100vh-320px)] p-4 font-mono text-sm focus:ring-0 focus:outline-none resize-none border-0"
                spellCheck={false}
              />
            </div>
          </div>

          {/* Preview Panel */}
          <div className={`bg-white rounded-xl shadow-sm border overflow-hidden ${activeTab === 'edit' ? 'hidden lg:block' : ''}`}>
            <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b">
              <span className="text-sm font-medium text-gray-700">Preview</span>
            </div>
            <div className="h-[calc(100vh-320px)] overflow-y-auto p-6">
              <MarkdownPreview content={markdown} />
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="mt-6 flex items-center justify-between">
          <div className="text-sm text-gray-500">
            {markdown.length} characters
          </div>
          <button
            onClick={handleConvert}
            disabled={converting}
            className="inline-flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {converting ? (
              <>
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                Converting...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Export to Google Docs
              </>
            )}
          </button>
        </div>

        {/* Recent Documents */}
        {documents.length > 0 && (
          <div className="mt-10">
            <h2 className="text-lg font-semibold mb-4">Recent Exports</h2>
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Title</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Date</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.slice(0, 5).map((doc) => (
                    <tr key={doc.id} className="border-t">
                      <td className="px-4 py-3 text-sm text-gray-900">{doc.title}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block text-xs px-2 py-0.5 rounded ${
                            doc.status === 'completed'
                              ? 'bg-green-100 text-green-700'
                              : doc.status === 'failed'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {doc.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {doc.googleDocUrl && (
                          <a
                            href={doc.googleDocUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline"
                          >
                            Open →
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
