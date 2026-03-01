'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useSession, signIn, signOut } from 'next-auth/react'

interface HeaderProps {
  variant?: 'default' | 'blog' | 'blog-post' | 'dashboard'
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '4xl' | '5xl' | '6xl' | '7xl'
  showBetaBadge?: boolean
  position?: 'sticky' | 'fixed'
}

export function Header({ variant = 'default', maxWidth = '6xl', showBetaBadge = false, position = 'sticky' }: HeaderProps) {
  const { data: session, status } = useSession()
  const [isAuthLoading, setIsAuthLoading] = useState(false)

  const maxWidthClass = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
  }[maxWidth]

  const handleSignIn = async () => {
    setIsAuthLoading(true)
    await signIn('google', { callbackUrl: '/dashboard' })
  }

  const handleSignOut = async () => {
    setIsAuthLoading(true)
    await signOut({ callbackUrl: '/' })
  }

  const showLoading = isAuthLoading || status === 'loading'

  return (
    <header className={`${position} top-0 left-0 right-0 z-50 nav-glass`}>
      {/* NProgress-style loading bar */}
      {showLoading && (
        <div className="absolute top-0 left-0 right-0 h-[3px] z-50 overflow-hidden">
          {/* Background track */}
          <div className="absolute inset-0 bg-white/10" />
          {/* Animated progress bar */}
          <div
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500"
            style={{
              width: '40%',
              animation: 'nprogress 1.2s ease-in-out infinite',
              boxShadow: '0 0 10px rgba(139, 92, 246, 0.7), 0 0 5px rgba(139, 92, 246, 0.5)',
            }}
          />
          {/* Glow dot at the end */}
          <div
            className="absolute top-0 h-full w-24 bg-gradient-to-r from-transparent to-white/30"
            style={{
              animation: 'nprogress 1.2s ease-in-out infinite',
              right: '60%',
            }}
          />
        </div>
      )}

      <div className={`${maxWidthClass} mx-auto px-4 sm:px-6 py-4 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <Image
              src="/logo.png"
              alt="Docmaid"
              width={32}
              height={32}
              priority
              className={`rounded-lg transition-transform group-hover:scale-110 ${showLoading ? 'animate-pulse' : ''}`}
            />
            <span className="font-display font-bold text-xl text-white">Docmaid</span>
          </Link>
          {showBetaBadge && <span className="badge-beta">Beta</span>}
        </div>

        <nav className="flex items-center gap-4">
          {variant === 'blog' && (
            <>
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl text-sm font-medium text-theme-text-secondary hover:text-white transition-all duration-300 hover:bg-white/10"
              >
                Dashboard
              </Link>
              <Link href="/" className="btn-gradient px-4 py-2 text-sm">
                Try Free
              </Link>
            </>
          )}

          {variant === 'blog-post' && (
            <>
              <Link
                href="/blog"
                className="px-4 py-2 rounded-xl text-sm font-medium text-theme-text-secondary hover:text-white transition-all duration-300 hover:bg-white/10"
              >
                Blog
              </Link>
              <Link href="/" className="btn-gradient px-4 py-2 text-sm">
                Try Free
              </Link>
            </>
          )}

          {variant === 'default' && (
            <>
              <Link
                href="/blog"
                className="px-4 py-2 rounded-xl text-sm font-medium text-white/70 hover:text-white transition-all duration-300 hover:bg-white/10"
              >
                Blog
              </Link>
              <button
                onClick={handleSignIn}
                disabled={isAuthLoading}
                className="relative px-4 py-2 rounded-xl text-sm font-medium text-white/70 hover:text-white transition-all duration-300 hover:bg-white/10 disabled:cursor-wait flex items-center gap-2 overflow-hidden"
              >
                {isAuthLoading && (
                  <span className="absolute inset-0 bg-white/5 animate-pulse" />
                )}
                <span className={`flex items-center gap-2 ${isAuthLoading ? 'opacity-70' : ''}`}>
                  {isAuthLoading && (
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  )}
                  {isAuthLoading ? 'Signing in...' : 'Sign in'}
                </span>
              </button>
            </>
          )}

          {variant === 'dashboard' && session && (
            <>
              <div className="hidden sm:flex items-center gap-3">
                {session.user?.image && (
                  <Image
                    src={session.user.image}
                    alt=""
                    width={32}
                    height={32}
                    className={`rounded-full transition-opacity ${isAuthLoading ? 'opacity-50' : ''}`}
                    style={{ border: '2px solid var(--color-purple-glow)' }}
                  />
                )}
                <span className={`text-sm text-theme-text-muted transition-opacity ${isAuthLoading ? 'opacity-50' : ''}`}>
                  {session.user?.email}
                </span>
              </div>
              <Link
                href="/blog"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-theme-text-secondary hover:text-white hover:bg-white/10 transition-all duration-300"
              >
                Blog
              </Link>
              <Link
                href="/analytics"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-theme-text-secondary hover:text-white hover:bg-white/10 transition-all duration-300"
              >
                Analytics
              </Link>
              <button
                onClick={handleSignOut}
                disabled={isAuthLoading}
                className="relative px-3 py-1.5 rounded-lg text-sm font-medium text-theme-text-secondary hover:text-white hover:bg-white/10 transition-all duration-300 disabled:cursor-wait flex items-center gap-2 overflow-hidden"
              >
                {isAuthLoading && (
                  <span className="absolute inset-0 bg-white/5 animate-pulse" />
                )}
                <span className={`flex items-center gap-2 ${isAuthLoading ? 'opacity-70' : ''}`}>
                  {isAuthLoading && (
                    <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  )}
                  {isAuthLoading ? 'Signing out...' : 'Sign out'}
                </span>
              </button>
            </>
          )}
        </nav>
      </div>

      <style jsx>{`
        @keyframes nprogress {
          0% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(250%);
          }
        }
      `}</style>
    </header>
  )
}
