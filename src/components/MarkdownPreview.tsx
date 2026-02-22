'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useEffect, useRef } from 'react'
import mermaid from 'mermaid'

interface MarkdownPreviewProps {
  content: string
}

// Initialize mermaid with custom theme
mermaid.initialize({
  startOnLoad: false,
  theme: 'base',
  themeVariables: {
    primaryColor: '#ede5ff',
    primaryTextColor: '#6c13e7',
    primaryBorderColor: '#6c13e7',
    lineColor: '#6c13e7',
    secondaryColor: '#fff7ed',
    tertiaryColor: '#f8f4e5',
  },
  fontFamily: 'Inter, system-ui, sans-serif',
})

export function MarkdownPreview({ content }: MarkdownPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (containerRef.current) {
      // Find all mermaid code blocks and render them
      const mermaidDivs = containerRef.current.querySelectorAll('.mermaid-diagram')
      mermaidDivs.forEach(async (div, index) => {
        const code = div.getAttribute('data-mermaid')
        if (code) {
          try {
            const { svg } = await mermaid.render(`mermaid-${index}`, code)
            div.innerHTML = svg
          } catch (e) {
            div.innerHTML = `<div class="text-red-500 text-sm p-4 bg-red-50 rounded-lg border border-red-200">Invalid Mermaid syntax</div>`
          }
        }
      })
    }
  }, [content])

  return (
    <div ref={containerRef} className="prose prose-slate max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Headers
          h1: ({ children }) => (
            <h1 className="font-display text-3xl font-bold text-gray-900 border-b border-border pb-3 mb-6 mt-8 first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="font-display text-2xl font-bold text-gray-900 border-b border-border pb-2 mb-4 mt-8">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="font-display text-xl font-semibold text-gray-900 mb-3 mt-6">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="font-display text-lg font-semibold text-gray-800 mb-2 mt-4">
              {children}
            </h4>
          ),
          // Paragraphs
          p: ({ children }) => (
            <p className="text-gray-700 leading-relaxed mb-4">
              {children}
            </p>
          ),
          // Lists
          ul: ({ children }) => (
            <ul className="list-disc list-outside ml-6 mb-4 space-y-2">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-outside ml-6 mb-4 space-y-2">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="text-gray-700 leading-relaxed pl-1">
              {children}
            </li>
          ),
          // Code blocks
          code: ({ className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || '')
            const language = match ? match[1] : ''
            const isInline = !className

            // Handle mermaid blocks
            if (language === 'mermaid') {
              return (
                <div
                  className="mermaid-diagram my-6 flex justify-center bg-primary-50 rounded-2xl p-6 border border-primary-100"
                  data-mermaid={String(children).trim()}
                />
              )
            }

            // Inline code
            if (isInline) {
              return (
                <code className="bg-gray-100 text-primary-700 px-1.5 py-0.5 rounded-md text-sm font-mono border border-gray-200">
                  {children}
                </code>
              )
            }

            // Code blocks
            return (
              <div className="relative my-6 group">
                {language && (
                  <div className="absolute top-0 right-0 px-3 py-1.5 text-xs font-medium text-primary-600 bg-primary-100 rounded-bl-lg rounded-tr-xl font-mono">
                    {language}
                  </div>
                )}
                <pre className="bg-gray-900 text-gray-100 rounded-2xl p-5 overflow-x-auto shadow-card">
                  <code className="text-sm font-mono leading-relaxed">
                    {children}
                  </code>
                </pre>
              </div>
            )
          },
          // Blockquotes
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-primary-500 bg-primary-50 pl-4 pr-4 py-3 my-6 rounded-r-xl">
              <div className="text-gray-700 italic [&>p]:mb-0">
                {children}
              </div>
            </blockquote>
          ),
          // Tables
          table: ({ children }) => (
            <div className="overflow-x-auto my-6 rounded-2xl border border-border shadow-card">
              <table className="min-w-full">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-gray-50 border-b border-border">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
              {children}
            </th>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-border">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-gray-50 transition-colors">
              {children}
            </tr>
          ),
          td: ({ children }) => (
            <td className="px-4 py-3 text-sm text-gray-700">
              {children}
            </td>
          ),
          // Links
          a: ({ href, children }) => (
            <a
              href={href}
              className="text-primary-600 hover:text-primary-700 underline decoration-primary-200 hover:decoration-primary-400 underline-offset-2 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
          // Horizontal rule
          hr: () => (
            <hr className="my-8 border-border" />
          ),
          // Strong/Bold
          strong: ({ children }) => (
            <strong className="font-semibold text-gray-900">
              {children}
            </strong>
          ),
          // Emphasis/Italic
          em: ({ children }) => (
            <em className="italic text-gray-700">
              {children}
            </em>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
