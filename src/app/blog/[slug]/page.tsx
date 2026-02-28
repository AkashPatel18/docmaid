import { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getBlogPost, getBlogSlugs, getRelatedPosts } from '@/lib/blog'

interface Props {
  params: { slug: string }
}

export async function generateStaticParams() {
  const slugs = getBlogSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getBlogPost(params.slug)

  if (!post) {
    return {
      title: 'Post Not Found | Docmaid',
    }
  }

  return {
    title: `${post.title} | Docmaid Blog`,
    description: post.description,
    keywords: post.keywords,
    authors: [{ name: post.author }],
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      authors: [post.author],
      images: post.image ? [post.image] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
    },
  }
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function BlogPostPage({ params }: Props) {
  const post = getBlogPost(params.slug)

  if (!post) {
    notFound()
  }

  const relatedPosts = getRelatedPosts(params.slug, 3)

  return (
    <div className="min-h-screen relative">
      {/* Background */}
      <div className="fixed inset-0 bg-gradient-bg" />

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-20 nav-glass">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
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
                href="/blog"
                className="px-4 py-2 rounded-xl text-sm font-medium text-theme-text-secondary hover:text-white transition-all duration-300 hover:bg-white/10"
              >
                Blog
              </Link>
              <Link href="/" className="btn-gradient px-4 py-2 text-sm">
                Try Free
              </Link>
            </nav>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
          {/* Breadcrumb */}
          <nav className="mb-8 animate-fade-in-up">
            <ol className="flex items-center gap-2 text-sm text-theme-text-subtle">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>/</li>
              <li>
                <Link href="/blog" className="hover:text-white transition-colors">
                  Blog
                </Link>
              </li>
              <li>/</li>
              <li className="text-theme-text-muted truncate max-w-[200px]">{post.title}</li>
            </ol>
          </nav>

          {/* Article Header */}
          <header className="mb-12 animate-fade-in-up">
            {/* Keywords */}
            <div className="flex flex-wrap gap-2 mb-4">
              {post.keywords.slice(0, 4).map((keyword) => (
                <span
                  key={keyword}
                  className="px-3 py-1 text-xs rounded-full text-theme-text-muted"
                  style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-light)' }}
                >
                  {keyword}
                </span>
              ))}
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-white mb-6 leading-tight">
              {post.title}
            </h1>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-theme-text-muted">
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                {post.author}
              </span>
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                {formatDate(post.date)}
              </span>
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {post.readingTime}
              </span>
            </div>
          </header>

          {/* Article Content */}
          <article
            className="glass-card p-6 sm:p-10 animate-fade-in-up prose prose-invert prose-lg max-w-none
              prose-headings:font-display prose-headings:text-white prose-headings:font-semibold
              prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl
              prose-p:text-theme-text-secondary prose-p:leading-relaxed
              prose-a:text-theme-purple prose-a:no-underline hover:prose-a:underline
              prose-strong:text-white prose-strong:font-semibold
              prose-code:text-theme-purple prose-code:bg-white/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:before:content-none prose-code:after:content-none
              prose-pre:bg-slate-900 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-xl
              prose-blockquote:border-l-theme-purple prose-blockquote:bg-white/5 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg prose-blockquote:not-italic
              prose-ul:text-theme-text-secondary prose-ol:text-theme-text-secondary
              prose-li:marker:text-theme-purple
              prose-table:border-collapse prose-th:bg-white/10 prose-th:text-white prose-th:p-3 prose-td:p-3 prose-td:border-t prose-td:border-white/10
              prose-hr:border-white/10"
            style={{ animationDelay: '100ms', animationFillMode: 'backwards' }}
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // Custom code block rendering
                code({ node, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '')
                  const isInline = !match && !className

                  if (isInline) {
                    return (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    )
                  }

                  return (
                    <div className="relative group">
                      {match && (
                        <span className="absolute top-2 right-2 text-xs text-theme-text-subtle px-2 py-1 rounded bg-white/5">
                          {match[1]}
                        </span>
                      )}
                      <code className={className} {...props}>
                        {children}
                      </code>
                    </div>
                  )
                },
                // Custom link to open external links in new tab
                a({ href, children, ...props }) {
                  const isExternal = href?.startsWith('http')
                  return (
                    <a
                      href={href}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      {...props}
                    >
                      {children}
                    </a>
                  )
                },
              }}
            >
              {post.content}
            </ReactMarkdown>
          </article>

          {/* Share & CTA */}
          <div
            className="mt-12 glass-card p-8 text-center animate-fade-in-up"
            style={{ animationDelay: '200ms', animationFillMode: 'backwards' }}
          >
            <h3 className="text-xl font-display font-semibold text-white mb-4">
              Ready to try Docmaid?
            </h3>
            <p className="text-theme-text-muted mb-6">
              Convert your Markdown to beautifully formatted Google Docs in seconds.
            </p>
            <Link href="/" className="btn-gradient inline-flex items-center gap-2 px-6 py-3">
              Get Started Free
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

          {/* Related Posts */}
          {relatedPosts.length > 0 && (
            <section
              className="mt-16 animate-fade-in-up"
              style={{ animationDelay: '300ms', animationFillMode: 'backwards' }}
            >
              <h2 className="text-2xl font-display font-bold text-white mb-8">Related Articles</h2>
              <div className="grid gap-6 md:grid-cols-3">
                {relatedPosts.map((relatedPost) => (
                  <Link
                    key={relatedPost.slug}
                    href={`/blog/${relatedPost.slug}`}
                    className="glass-card p-5 group hover:scale-[1.02] transition-all duration-300"
                  >
                    <h3 className="font-semibold text-white mb-2 group-hover:text-theme-purple transition-colors line-clamp-2">
                      {relatedPost.title}
                    </h3>
                    <p className="text-sm text-theme-text-muted line-clamp-2">
                      {relatedPost.description}
                    </p>
                    <div className="mt-3 text-xs text-theme-text-subtle">{relatedPost.readingTime}</div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Back to Blog */}
          <div className="mt-12 text-center">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-theme-text-secondary hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to all articles
            </Link>
          </div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 py-8 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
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
