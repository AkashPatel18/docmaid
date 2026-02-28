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

For more details, check out our documentation at https://docs.example.com/auth or contact us at https://example.com/support

## Goals

- Enable secure user registration and login
- Support OAuth providers (Google, GitHub)
- Implement session management
- Add role-based access control
- [ ] Review security requirements
- [x] Define API contracts

## Technical Requirements

### Backend

| Component | Technology | Notes |
|-----------|------------|-------|
| Auth Library | NextAuth.js | Handles OAuth flow |
| Database | PostgreSQL | Store user sessions |
| Encryption | bcrypt | Password hashing |

### API Endpoints

\`\`\`typescript
// Authentication API endpoints
interface AuthResponse {
  user: User;
  token: string;
  expiresAt: Date;
}

async function login(email: string, password: string): Promise<AuthResponse> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  return response.json();
}
\`\`\`

### Python Example

\`\`\`python
# User authentication service
from dataclasses import dataclass
from datetime import datetime
import hashlib

@dataclass
class User:
    id: int
    email: str
    created_at: datetime

def hash_password(password: str) -> str:
    """Hash a password using SHA-256"""
    return hashlib.sha256(password.encode()).hexdigest()

def verify_user(email: str, password: str) -> bool:
    # Verify user credentials
    user = get_user_by_email(email)
    return user and user.password_hash == hash_password(password)
\`\`\`

### SQL Schema

\`\`\`sql
-- Users table for authentication
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Sessions table
SELECT * FROM users WHERE email = 'admin@example.com';
\`\`\`

## Authentication Flow

\`\`\`mermaid
flowchart TD
    A[User] --> B{Has Account?}
    B -->|Yes| C[Login Page]
    B -->|No| D[Register Page]
    C --> E[Validate Credentials]
    D --> F[Create Account]
    E -->|Valid| G[Create Session]
    E -->|Invalid| C
    F --> G
    G --> H[Dashboard]
\`\`\`

## Timeline

1. **Phase 1**: Basic email/password auth
2. **Phase 2**: OAuth integration
3. **Phase 3**: Role-based permissions

## Contact Information

Project Lead: John Doe\\
Email: john@example.com\\
Slack: #auth-team

## Success Metrics

- Login success rate > 99%
- Session creation < 200ms
- Zero security vulnerabilities

## Resources

Check out these helpful links:
- GitHub repo: https://github.com/example/auth-service
- API docs: https://api.example.com/docs
- Status page: https://status.example.com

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
      <div className="min-h-screen flex items-center justify-center bg-warm-50">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-warm-50">
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-display font-bold text-xl text-gray-900">Docmaid</span>
            </div>
            <span className="badge badge-accent text-xs">Beta</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3">
              {session?.user?.image && (
                <img
                  src={session.user.image}
                  alt=""
                  className="w-8 h-8 rounded-full ring-2 ring-primary-100"
                />
              )}
              <span className="text-sm text-gray-600">{session?.user?.email}</span>
            </div>
            <button
              onClick={() => signOut()}
              className="text-sm font-medium text-gray-500 hover:text-primary-600 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Title Input */}
        <div className="mb-6">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Document title..."
            className="w-full px-0 py-3 text-2xl font-display font-bold border-0 border-b-2 border-transparent focus:border-primary-600 focus:ring-0 bg-transparent placeholder-gray-300 transition-colors"
          />
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl text-sm flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-100 text-green-700 rounded-xl text-sm flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {success}
          </div>
        )}

        {/* Editor/Preview Container */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Editor Panel */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-border">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span className="text-sm font-medium text-gray-700">Markdown</span>
              </div>
              <div className="lg:hidden flex gap-1 bg-gray-200 p-1 rounded-lg">
                <button
                  onClick={() => setActiveTab('edit')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                    activeTab === 'edit'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Edit
                </button>
                <button
                  onClick={() => setActiveTab('preview')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                    activeTab === 'preview'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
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
                className="w-full h-[calc(100vh-340px)] p-4 font-mono text-sm focus:ring-0 focus:outline-none resize-none border-0 bg-white"
                spellCheck={false}
              />
            </div>
          </div>

          {/* Preview Panel */}
          <div className={`card overflow-hidden ${activeTab === 'edit' ? 'hidden lg:block' : ''}`}>
            <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-border">
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span className="text-sm font-medium text-gray-700">Preview</span>
            </div>
            <div className="h-[calc(100vh-340px)] overflow-y-auto p-6 bg-white">
              <MarkdownPreview content={markdown} />
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">
              {markdown.length.toLocaleString()} characters
            </span>
            <span className="text-sm text-gray-400">
              {markdown.split(/\s+/).filter(Boolean).length.toLocaleString()} words
            </span>
          </div>
          <button
            onClick={handleConvert}
            disabled={converting}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {converting ? (
              <>
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                Converting...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Export to Google Docs
              </>
            )}
          </button>
        </div>

        {/* Recent Documents */}
        {documents.length > 0 && (
          <div className="mt-12">
            <h2 className="font-display text-xl font-bold text-gray-900 mb-4">Recent Exports</h2>
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-border">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Title</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 hidden sm:table-cell">Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.slice(0, 5).map((doc, index) => (
                    <tr
                      key={doc.id}
                      className={`border-b border-border last:border-0 hover:bg-gray-50 transition-colors ${
                        index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <span className="text-sm font-medium text-gray-900">{doc.title}</span>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className="text-sm text-gray-500">
                          {new Date(doc.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`badge text-xs ${
                            doc.status === 'completed'
                              ? 'badge-success'
                              : doc.status === 'failed'
                              ? 'badge-error'
                              : 'badge-warning'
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
                            className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
                          >
                            Open
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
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
