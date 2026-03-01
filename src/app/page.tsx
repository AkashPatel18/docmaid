'use client'

import { useSession, signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { useScrollReveal, useParallax, useMousePosition } from '@/hooks/useAnimations'

// Animated Section Component
function AnimatedSection({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>()

  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ease-out ${className}`}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(40px)',
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

// Animated Card with 3D tilt effect
function TiltCard({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState('')

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const rotateX = (y - centerY) / 20
    const rotateY = (centerX - x) / 20

    setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`)
  }

  const handleMouseLeave = () => {
    setTransform('')
  }

  return (
    <div
      ref={cardRef}
      className={`transition-transform duration-300 ease-out ${className}`}
      style={{ transform }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  )
}

// Floating Particles with better animation
function FloatingParticles() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {[...Array(50)].map((_, i) => {
        const size = 2 + Math.random() * 4
        const duration = 15 + Math.random() * 20
        const delay = Math.random() * 10
        const startX = Math.random() * 100
        const startY = Math.random() * 100

        return (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${size}px`,
              height: `${size}px`,
              background: `rgba(255, 255, 255, ${0.1 + Math.random() * 0.3})`,
              left: `${startX}%`,
              top: `${startY}%`,
              animation: `float-slow ${duration}s ease-in-out infinite`,
              animationDelay: `${delay}s`,
              boxShadow: Math.random() > 0.7 ? '0 0 10px rgba(255,255,255,0.3)' : 'none',
            }}
          />
        )
      })}
    </div>
  )
}

// Animated Gradient Orbs with parallax
function GradientOrbs() {
  const parallax = useParallax(0.3)

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute w-[700px] h-[700px] rounded-full animate-morph"
        style={{
          top: `calc(-15% - ${parallax * 0.5}px)`,
          left: '-10%',
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.2), transparent 70%)',
          filter: 'blur(40px)',
        }}
      />
      <div
        className="absolute w-[600px] h-[600px] rounded-full animate-morph"
        style={{
          bottom: `calc(5% + ${parallax * 0.3}px)`,
          right: '-10%',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.2), transparent 70%)',
          filter: 'blur(40px)',
          animationDelay: '2s',
        }}
      />
      <div
        className="absolute w-[500px] h-[500px] rounded-full animate-morph"
        style={{
          top: `calc(40% - ${parallax * 0.2}px)`,
          left: '30%',
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15), transparent 70%)',
          filter: 'blur(60px)',
          animationDelay: '4s',
          opacity: 0.6,
        }}
      />
    </div>
  )
}

// Mouse follower glow
function MouseGlow() {
  const { x, y } = useMousePosition()
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(true)
  }, [])

  if (!isVisible) return null

  return (
    <div
      className="fixed w-[400px] h-[400px] rounded-full pointer-events-none z-0 transition-opacity duration-300"
      style={{
        left: x - 200,
        top: y - 200,
        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08), transparent 70%)',
        filter: 'blur(40px)',
        opacity: 0.8,
      }}
    />
  )
}

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (session) {
      router.push('/dashboard')
    }
  }, [session, router])

  const handleSignIn = () => {
    setIsLoading(true)
    signIn('google', { callbackUrl: '/dashboard' })
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-theme-bg">
        <div className="w-12 h-12 border-3 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Background layers */}
      <div className="fixed inset-0 bg-gradient-bg" />
      <FloatingParticles />
      <GradientOrbs />
      <MouseGlow />

      {/* Content */}
      <div className="relative z-10">
        {/* Navigation */}
        <Header variant="default" position="fixed" />

        {/* Hero Section */}
        <section className="pt-32 pb-20 px-6">
          <div className="max-w-4xl mx-auto text-center">
            {/* Animated Badge */}
            <div
              className="badge-primary mb-8 animate-fade-in-up animate-glow-pulse"
              style={{ animationDelay: '0ms' }}
            >
              <span className="badge-pulse" />
              <span>Stop copy-pasting. Start converting.</span>
            </div>

            {/* Animated Headline */}
            <h1
              className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 animate-blur-in text-balance"
              style={{ animationDelay: '100ms' }}
            >
              Markdown to Google Docs,{' '}
              <span className="gradient-text-animated">Without the Pain</span>
            </h1>

            {/* Subtitle with stagger */}
            <p
              className="text-lg md:text-xl text-theme-text-muted max-w-2xl mx-auto mb-10 animate-fade-in-up text-balance"
              style={{ animationDelay: '300ms' }}
            >
              You write PRDs in Markdown. Your stakeholders want Google Docs.
              Manually reformatting tables, code blocks, and screenshotting Mermaid diagrams wastes hours.
              <span className="text-white font-medium"> Docmaid does it in one click.</span>
            </p>

            {/* CTA Buttons */}
            <div
              className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up"
              style={{ animationDelay: '500ms' }}
            >
              <button
                onClick={handleSignIn}
                disabled={isLoading}
                className="btn-gradient btn-shimmer px-8 py-4 text-lg group"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <svg className="w-5 h-5 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                )}
                {isLoading ? 'Starting...' : 'Get Started Free'}
              </button>
              <a
                href="#how-it-works"
                className="btn-ghost px-8 py-4 text-lg group"
              >
                <span>See how it works</span>
                <svg
                  className="w-4 h-4 ml-2 transition-transform group-hover:translate-y-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </a>
            </div>

            <p
              className="text-sm text-theme-text-subtle mt-6 animate-fade-in-up"
              style={{ animationDelay: '600ms' }}
            >
              No credit card required. Uses your Google Drive.
            </p>
          </div>

          {/* Product Preview with 3D effect */}
          <AnimatedSection className="max-w-5xl mx-auto mt-16 px-4" delay={700}>
            <TiltCard className="glass-card rounded-3xl p-2 overflow-hidden shadow-2xl">
              <div className="rounded-2xl p-4 md:p-8" style={{ background: 'rgba(30, 41, 59, 0.5)' }}>
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Markdown Panel */}
                  <div className="glass-animated rounded-xl p-4 group">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-3 h-3 rounded-full bg-red-400 group-hover:animate-pulse" />
                      <div className="w-3 h-3 rounded-full bg-yellow-400 group-hover:animate-pulse" style={{ animationDelay: '100ms' }} />
                      <div className="w-3 h-3 rounded-full bg-green-400 group-hover:animate-pulse" style={{ animationDelay: '200ms' }} />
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

                  {/* Google Docs Panel */}
                  <div className="glass-animated rounded-xl p-4 group">
                    <div className="flex items-center gap-2 mb-3">
                      <svg className="w-4 h-4 text-theme-blue group-hover:animate-bounce-subtle" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/>
                      </svg>
                      <span className="text-xs text-white/40">Google Docs</span>
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 bg-white rounded w-1/2 animate-pulse" />
                      <div className="h-3 bg-white/20 rounded w-3/4" />
                      <div className="h-3 bg-white/20 rounded w-full" />
                      <div className="h-16 rounded-lg mt-3 flex items-center justify-center animate-glow-pulse" style={{ background: 'var(--color-blue-subtle)' }}>
                        <span className="text-xs text-theme-blue-light">Rendered Diagram</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Animated Arrow */}
                <div className="hidden md:flex justify-center -mt-4 -mb-2">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center animate-bounce-subtle shadow-lg">
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </div>
              </div>
            </TiltCard>
          </AnimatedSection>
        </section>

        {/* Problem Section */}
        <section className="py-20 px-6">
          <div className="max-w-6xl mx-auto">
            <AnimatedSection className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
                The Markdown-to-Docs Problem
              </h2>
              <p className="text-lg text-theme-text-muted max-w-2xl mx-auto">
                Every PM and developer knows this pain. You write beautiful documentation in Markdown,
                then spend forever reformatting it for people who live in Google Docs.
              </p>
            </AnimatedSection>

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
                <AnimatedSection key={i} delay={i * 150}>
                  <TiltCard className="feature-card h-full glass-animated group">
                    <div
                      className="icon-container transition-transform group-hover:scale-110"
                      style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171' }}
                    >
                      {item.icon}
                    </div>
                    <h3 className="font-display font-bold text-xl text-white mb-3">{item.title}</h3>
                    <p className="text-theme-text-muted">{item.description}</p>
                  </TiltCard>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        {/* Solution Section */}
        <section className="py-20 px-6">
          <div className="max-w-6xl mx-auto">
            <AnimatedSection className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
                Docmaid Fixes All of This
              </h2>
              <p className="text-lg text-theme-text-muted max-w-2xl mx-auto">
                Paste your markdown. Click export. Get a perfectly formatted Google Doc with everything intact.
              </p>
            </AnimatedSection>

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
                <AnimatedSection key={i} delay={i * 100}>
                  <TiltCard className="feature-card h-full glass-animated group">
                    <div className={`icon-container ${item.colorClass} transition-all group-hover:scale-110 group-hover:shadow-lg`}>
                      {item.icon}
                    </div>
                    <h3 className="font-display font-bold text-xl text-white mb-3">{item.title}</h3>
                    <p className="text-theme-text-muted text-sm">{item.description}</p>
                  </TiltCard>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section id="how-it-works" className="py-20 px-6">
          <div className="max-w-4xl mx-auto">
            <AnimatedSection className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">Dead Simple</h2>
              <p className="text-lg text-theme-text-muted">No setup. No configuration. Just paste and export.</p>
            </AnimatedSection>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                { num: '1', title: 'Paste Markdown', desc: 'Paste your PRD, README, or any .md file. See a live preview as you edit.' },
                { num: '2', title: 'Click Export', desc: 'We handle all the formatting. Tables, diagrams, code blocks - everything converts automatically.' },
                { num: '3', title: 'Share with Anyone', desc: 'Your Google Doc is ready. Share the link with stakeholders, managers, or anyone.' },
              ].map((step, i) => (
                <AnimatedSection key={i} className="text-center" delay={i * 150}>
                  <div className="step-number animate-glow-pulse group-hover:scale-110 transition-transform">
                    {step.num}
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">{step.title}</h3>
                  <p className="text-theme-text-muted text-sm">{step.desc}</p>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        {/* Trust Section */}
        <section className="py-16 px-6">
          <AnimatedSection>
            <div className="max-w-4xl mx-auto glass-animated rounded-3xl p-8">
              <div className="flex flex-wrap items-center justify-center gap-8 mb-6">
                {[
                  { icon: <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>, name: 'Google Docs' },
                  { icon: <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>, name: 'Mermaid' },
                  { icon: <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L1.5 6v12L12 24l10.5-6V6L12 0zm0 2.5L19.5 7 12 11.5 4.5 7 12 2.5zM3 8.5l8 4.5v8l-8-4.5v-8zm10 12.5v-8l8-4.5v8l-8 4.5z"/></svg>, name: 'Google Drive' },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 text-theme-text-subtle hover:text-white transition-colors cursor-default group"
                  >
                    <span className="group-hover:scale-110 transition-transform">{item.icon}</span>
                    <span className="font-medium">{item.name}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-theme-text-subtle text-center">
                Your documents stay in your Google Drive. We never store your content on our servers.
              </p>
            </div>
          </AnimatedSection>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-6">
          <AnimatedSection>
            <div className="max-w-3xl mx-auto cta-section animate-glow-pulse">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-6">
                Stop Wasting Time on Formatting
              </h2>
              <p className="text-lg text-theme-text-secondary mb-8">
                Your PRDs deserve better than copy-paste formatting hell. Convert in seconds, not hours.
              </p>
              <button
                onClick={handleSignIn}
                disabled={isLoading}
                className="btn-white btn-shimmer group"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                ) : (
                  <svg className="w-5 h-5 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                )}
                {isLoading ? 'Starting...' : 'Start Converting for Free'}
              </button>
            </div>
          </AnimatedSection>
        </section>

        {/* Footer */}
        <footer className="py-8 px-6 nav-glass" style={{ borderTop: '1px solid var(--border-light)', borderBottom: 'none' }}>
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 group">
              <img
                src="/logo.png"
                alt="Docmaid"
                className="w-6 h-6 rounded-md transition-transform group-hover:scale-110"
              />
              <span className="font-display font-semibold text-white">Docmaid</span>
            </div>
            <div className="flex items-center gap-6">
              <a
                href="https://x.com/getdocmaid"
                target="_blank"
                rel="noopener noreferrer"
                className="text-theme-text-subtle hover:text-white transition-all hover:scale-110"
                aria-label="Follow us on X"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <Link href="/blog" className="text-sm text-theme-text-subtle hover:text-white transition-colors animated-underline">Blog</Link>
              <Link href="/privacy" className="text-sm text-theme-text-subtle hover:text-white transition-colors animated-underline">Privacy</Link>
              <Link href="/terms" className="text-sm text-theme-text-subtle hover:text-white transition-colors animated-underline">Terms</Link>
            </div>
          </div>
        </footer>
      </div>
    </main>
  )
}
