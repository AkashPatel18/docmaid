'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { MarkdownPreview } from '@/components/MarkdownPreview'
import { ConversionProgress } from '@/components/ConversionProgress'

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
  const [showProgress, setShowProgress] = useState(false)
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

  const handleConvert = () => {
    if (!title.trim() || !markdown.trim()) {
      setError('Please provide both title and markdown content')
      return
    }

    setError('')
    setSuccess('')
    setShowProgress(true)
  }

  const handleConversionComplete = (docUrl: string) => {
    setSuccess('Document created successfully!')
    fetchDocuments()
    window.open(docUrl, '_blank')
  }

  const handleConversionError = (errorMessage: string) => {
    setError(errorMessage)
  }

  const handleProgressClose = () => {
    setShowProgress(false)
  }

  if (status === 'loading') {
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
        {[...Array(25)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${2 + Math.random() * 3}px`,
              height: `${2 + Math.random() * 3}px`,
              background: `rgba(255, 255, 255, ${0.1 + Math.random() * 0.15})`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${10 + Math.random() * 15}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* Glowing orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-[500px] h-[500px] rounded-full bg-orb-purple animate-pulse-glow"
          style={{ top: '-10%', right: '-10%' }}
        />
        <div
          className="absolute w-[400px] h-[400px] rounded-full bg-orb-blue animate-pulse-glow"
          style={{ bottom: '10%', left: '-5%', animationDelay: '3s' }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-20 nav-glass">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="logo-container">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="font-display font-bold text-xl text-white">Docmaid</span>
              </div>
              <span className="badge-beta">Beta</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3">
                {session?.user?.image && (
                  <img
                    src={session.user.image}
                    alt=""
                    className="w-8 h-8 rounded-full"
                    style={{ border: '2px solid var(--color-purple-glow)' }}
                  />
                )}
                <span className="text-sm text-theme-text-muted">{session?.user?.email}</span>
              </div>
              <Link
                href="/blog"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-theme-text-secondary hover:text-white hover:bg-white/10 transition-all duration-300"
              >
                Blog
              </Link>
              {/* <Link
                href="/monitor"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-theme-text-secondary hover:text-white hover:bg-white/10 transition-all duration-300"
              >
                Monitor
              </Link> */}
              <Link
                href="/analytics"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-theme-text-secondary hover:text-white hover:bg-white/10 transition-all duration-300"
              >
                Analytics
              </Link>
              <button
                onClick={() => signOut()}
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-theme-text-secondary hover:text-white hover:bg-white/10 transition-all duration-300"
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
              className="input-dark"
            />
          </div>

          {/* Alerts */}
          {error && (
            <div className="mb-6 alert-error animate-fade-in">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 alert-success animate-fade-in">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {success}
            </div>
          )}

          {/* Editor/Preview Container */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Editor Panel */}
            <div className="glass-card rounded-2xl overflow-hidden">
              <div
                className="flex items-center justify-between px-4 py-3"
                style={{ borderBottom: '1px solid var(--border-light)' }}
              >
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-theme-text-subtle" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <span className="text-sm font-medium text-theme-text-secondary">Markdown</span>
                </div>
                <div
                  className="lg:hidden flex gap-1 p-1 rounded-lg"
                  style={{ background: 'var(--bg-glass)' }}
                >
                  <button
                    onClick={() => setActiveTab('edit')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                      activeTab === 'edit'
                        ? 'bg-white/20 text-white'
                        : 'text-theme-text-muted hover:text-white'
                    }`}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setActiveTab('preview')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                      activeTab === 'preview'
                        ? 'bg-white/20 text-white'
                        : 'text-theme-text-muted hover:text-white'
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
                  className="w-full h-[calc(100vh-340px)] p-4 font-mono text-sm focus:ring-0 focus:outline-none resize-none border-0 bg-transparent text-theme-text-secondary placeholder-theme-text-subtle"
                  spellCheck={false}
                />
              </div>
            </div>

            {/* Preview Panel */}
            <div
              className={`glass-card rounded-2xl overflow-hidden ${activeTab === 'edit' ? 'hidden lg:block' : ''}`}
            >
              <div
                className="flex items-center gap-2 px-4 py-3"
                style={{ borderBottom: '1px solid var(--border-light)' }}
              >
                <svg className="w-4 h-4 text-theme-text-subtle" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span className="text-sm font-medium text-theme-text-secondary">Preview</span>
                <span className="text-xs text-theme-text-subtle ml-auto">Google Docs style</span>
              </div>
              <div className="h-[calc(100vh-340px)] overflow-y-auto p-6 bg-white rounded-b-2xl">
                <MarkdownPreview content={markdown} />
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm text-theme-text-subtle">
                {markdown.length.toLocaleString()} characters
              </span>
              <span className="text-sm text-theme-text-subtle">
                {markdown.split(/\s+/).filter(Boolean).length.toLocaleString()} words
              </span>
            </div>
            <button
              onClick={handleConvert}
              className="btn-gradient px-6 py-3"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Export to Google Docs
            </button>
          </div>

          {/* Recent Documents */}
          {documents.length > 0 && (
            <div className="mt-12">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-white">Recent Exports</h2>
                <Link
                  href="/analytics"
                  className="text-sm font-medium link-blue flex items-center gap-1"
                >
                  View All
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
              <div className="glass-card rounded-2xl overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <th className="px-5 py-4 text-left text-sm font-semibold text-theme-text-secondary">Title</th>
                      <th className="px-5 py-4 text-left text-sm font-semibold text-theme-text-secondary hidden sm:table-cell">Date</th>
                      <th className="px-5 py-4 text-left text-sm font-semibold text-theme-text-secondary">Status</th>
                      <th className="px-5 py-4 text-right text-sm font-semibold text-theme-text-secondary">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.slice(0, 5).map((doc, index) => (
                      <tr
                        key={doc.id}
                        className="transition-colors hover:bg-white/5"
                        style={{ borderBottom: index < documents.slice(0, 5).length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
                      >
                        <td className="px-5 py-4">
                          <span className="text-sm font-medium text-white">{doc.title}</span>
                        </td>
                        <td className="px-5 py-4 hidden sm:table-cell">
                          <span className="text-sm text-theme-text-muted">
                            {new Date(doc.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={
                              doc.status === 'completed'
                                ? 'status-completed'
                                : doc.status === 'failed'
                                ? 'status-failed'
                                : 'status-pending'
                            }
                          >
                            {doc.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          {doc.googleDocUrl && (
                            <a
                              href={doc.googleDocUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium text-theme-text-secondary hover:text-white hover:bg-white/10 transition-all duration-300"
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

      {/* Conversion Progress Modal */}
      <ConversionProgress
        isOpen={showProgress}
        title={title}
        markdown={markdown}
        onComplete={handleConversionComplete}
        onError={handleConversionError}
        onClose={handleProgressClose}
      />
    </div>
  )
}
