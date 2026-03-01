import { Metadata } from 'next'
import Link from 'next/link'
import { getAllBlogPosts } from '@/lib/blog'

export const metadata: Metadata = {
  title: 'Blog | Docmaid - Markdown to Google Docs',
  description:
    'Tips, tutorials, and guides on Markdown, documentation, Mermaid diagrams, and converting to Google Docs.',
  openGraph: {
    title: 'Blog | Docmaid',
    description:
      'Tips, tutorials, and guides on Markdown, documentation, Mermaid diagrams, and converting to Google Docs.',
  },
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function BlogPage() {
  const posts = getAllBlogPosts()

  return (
    <div className="min-h-screen relative">
      {/* Background */}
      <div className="fixed inset-0 bg-gradient-bg" />

      {/* Floating particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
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

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-20 nav-glass">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="logo-container transition-transform group-hover:scale-110">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <span className="font-display font-bold text-xl text-white">Docmaid</span>
            </Link>
            <nav className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl text-sm font-medium text-theme-text-secondary hover:text-white transition-all duration-300 hover:bg-white/10"
              >
                Dashboard
              </Link>
              <Link
                href="/"
                className="btn-gradient px-4 py-2 text-sm"
              >
                Try Free
              </Link>
            </nav>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
          {/* Hero */}
          <div className="text-center mb-16 animate-fade-in-up">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
              Blog
            </h1>
            <p className="text-lg text-theme-text-muted max-w-2xl mx-auto">
              Tips, tutorials, and guides on Markdown, documentation, Mermaid diagrams,
              and converting to Google Docs.
            </p>
          </div>

          {/* Posts Grid */}
          {posts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-theme-text-muted">No posts yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, index) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group glass-card overflow-hidden animate-fade-in-up hover:scale-[1.02] transition-all duration-300"
                  style={{
                    animationDelay: `${index * 100}ms`,
                    animationFillMode: 'backwards',
                  }}
                >
                  {/* Card gradient top border */}
                  <div
                    className="h-1 w-full"
                    style={{ background: 'var(--gradient-primary)' }}
                  />

                  <div className="p-6">
                    {/* Keywords */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {post.keywords.slice(0, 2).map((keyword) => (
                        <span
                          key={keyword}
                          className="px-2 py-1 text-xs rounded-full text-theme-text-muted"
                          style={{ background: 'var(--bg-glass)' }}
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>

                    {/* Title */}
                    <h2 className="text-xl font-display font-semibold text-white mb-2 group-hover:text-theme-purple transition-colors line-clamp-2">
                      {post.title}
                    </h2>

                    {/* Description */}
                    <p className="text-sm text-theme-text-muted mb-4 line-clamp-3">
                      {post.description}
                    </p>

                    {/* Meta */}
                    <div className="flex items-center justify-between text-xs text-theme-text-subtle">
                      <span>{formatDate(post.date)}</span>
                      <span>{post.readingTime}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* CTA Section */}
          <div className="mt-20 text-center glass-card p-10 animate-fade-in-up">
            <h2 className="text-2xl font-display font-bold text-white mb-4">
              Ready to convert your Markdown?
            </h2>
            <p className="text-theme-text-muted mb-6 max-w-xl mx-auto">
              Transform your Markdown files into beautifully formatted Google Docs in seconds.
            </p>
            <Link href="/" className="btn-gradient inline-flex items-center gap-2 px-6 py-3">
              Try Docmaid Free
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </Link>
          </div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 py-8 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-theme-text-subtle">
              &copy; {new Date().getFullYear()} Docmaid. All rights reserved.
            </p>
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
              <Link href="/privacy" className="text-sm text-theme-text-subtle hover:text-white transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="text-sm text-theme-text-subtle hover:text-white transition-colors">
                Terms
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
