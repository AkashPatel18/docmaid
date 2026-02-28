/**
 * Syntax highlighting for code blocks using highlight.js
 */

import hljs from 'highlight.js'

export interface Token {
  text: string
  type: 'keyword' | 'string' | 'comment' | 'number' | 'function' | 'operator' | 'punctuation' | 'plain' | 'type' | 'built_in' | 'title' | 'params' | 'attr' | 'variable'
}

// Token colors for Google Docs (RGB values 0-1)
// Colors optimized for dark background (matching code block bg)
export const TOKEN_COLORS: Record<string, { red: number; green: number; blue: number }> = {
  keyword: { red: 0.77, green: 0.49, blue: 0.93 },    // Purple - keywords
  string: { red: 0.58, green: 0.79, blue: 0.49 },     // Green - strings
  comment: { red: 0.50, green: 0.55, blue: 0.60 },    // Gray - comments
  number: { red: 0.71, green: 0.84, blue: 0.65 },     // Light green - numbers
  function: { red: 0.38, green: 0.67, blue: 0.93 },   // Blue - functions
  title: { red: 0.38, green: 0.67, blue: 0.93 },      // Blue - class/function names
  built_in: { red: 0.38, green: 0.67, blue: 0.93 },   // Blue - built-in functions
  type: { red: 0.30, green: 0.76, blue: 0.76 },       // Cyan - types
  operator: { red: 0.87, green: 0.63, blue: 0.43 },   // Orange - operators
  punctuation: { red: 0.80, green: 0.80, blue: 0.80 }, // Light gray - punctuation
  plain: { red: 0.95, green: 0.96, blue: 0.96 },      // Light gray (default text)
  params: { red: 0.95, green: 0.77, blue: 0.44 },     // Yellow/orange - parameters
  attr: { red: 0.71, green: 0.84, blue: 0.65 },       // Light green - attributes
  variable: { red: 0.95, green: 0.77, blue: 0.44 },   // Yellow - variables
}

// Map highlight.js class names to our token types
const CLASS_TO_TOKEN_TYPE: Record<string, Token['type']> = {
  'hljs-keyword': 'keyword',
  'hljs-built_in': 'built_in',
  'hljs-type': 'type',
  'hljs-literal': 'keyword',
  'hljs-number': 'number',
  'hljs-string': 'string',
  'hljs-template-variable': 'variable',
  'hljs-regexp': 'string',
  'hljs-comment': 'comment',
  'hljs-doctag': 'keyword',
  'hljs-function': 'function',
  'hljs-title': 'title',
  'hljs-class': 'type',
  'hljs-params': 'params',
  'hljs-attr': 'attr',
  'hljs-attribute': 'attr',
  'hljs-variable': 'variable',
  'hljs-property': 'variable',
  'hljs-symbol': 'keyword',
  'hljs-meta': 'comment',
  'hljs-meta-keyword': 'keyword',
  'hljs-meta-string': 'string',
  'hljs-name': 'title',
  'hljs-selector-tag': 'keyword',
  'hljs-selector-class': 'title',
  'hljs-selector-id': 'title',
  'hljs-selector-attr': 'attr',
  'hljs-selector-pseudo': 'keyword',
  'hljs-tag': 'keyword',
  'hljs-link': 'string',
  'hljs-addition': 'string',
  'hljs-deletion': 'comment',
  'hljs-emphasis': 'plain',
  'hljs-strong': 'plain',
  'hljs-punctuation': 'punctuation',
  'hljs-subst': 'variable',
}

/**
 * Parse highlight.js HTML output into tokens
 */
function parseHljsHtml(html: string): Token[] {
  const tokens: Token[] = []

  // Simple HTML parser for hljs output
  // hljs outputs: plain text OR <span class="hljs-xxx">text</span>
  let remaining = html

  while (remaining.length > 0) {
    // Check for opening span tag
    const spanMatch = remaining.match(/^<span class="([^"]+)">/)
    if (spanMatch) {
      const className = spanMatch[1]
      remaining = remaining.slice(spanMatch[0].length)

      // Find closing tag, accounting for nested spans
      let depth = 1
      let content = ''
      let i = 0
      while (i < remaining.length && depth > 0) {
        if (remaining.slice(i).startsWith('<span')) {
          const nestedMatch = remaining.slice(i).match(/^<span[^>]*>/)
          if (nestedMatch) {
            content += nestedMatch[0]
            i += nestedMatch[0].length
            depth++
            continue
          }
        }
        if (remaining.slice(i).startsWith('</span>')) {
          depth--
          if (depth === 0) {
            i += 7
            break
          }
          content += '</span>'
          i += 7
          continue
        }
        content += remaining[i]
        i++
      }
      remaining = remaining.slice(i)

      // Recursively parse nested content
      const nestedTokens = parseHljsHtml(content)
      const tokenType = CLASS_TO_TOKEN_TYPE[className] || 'plain'

      // Apply the type to all nested tokens that are plain
      for (const token of nestedTokens) {
        if (token.type === 'plain') {
          tokens.push({ ...token, type: tokenType })
        } else {
          tokens.push(token)
        }
      }
      continue
    }

    // Check for closing span (shouldn't happen at top level, but be safe)
    if (remaining.startsWith('</span>')) {
      remaining = remaining.slice(7)
      continue
    }

    // Plain text - find next tag or end
    const nextTag = remaining.indexOf('<')
    if (nextTag === -1) {
      // Rest is plain text
      const decodedText = decodeHtmlEntities(remaining)
      if (decodedText) {
        tokens.push({ text: decodedText, type: 'plain' })
      }
      break
    } else if (nextTag > 0) {
      // Text before next tag
      const decodedText = decodeHtmlEntities(remaining.slice(0, nextTag))
      if (decodedText) {
        tokens.push({ text: decodedText, type: 'plain' })
      }
      remaining = remaining.slice(nextTag)
    } else {
      // Unknown tag, skip character
      tokens.push({ text: '<', type: 'plain' })
      remaining = remaining.slice(1)
    }
  }

  return tokens
}

/**
 * Decode HTML entities
 */
function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&nbsp;/g, ' ')
}

/**
 * Tokenize code for syntax highlighting
 */
export function tokenize(code: string, language: string): Token[] {
  try {
    // Try to highlight with the specified language
    const result = language
      ? hljs.highlight(code, { language, ignoreIllegals: true })
      : hljs.highlightAuto(code)

    return parseHljsHtml(result.value)
  } catch {
    // If highlighting fails, return plain tokens
    return [{ text: code, type: 'plain' }]
  }
}

/**
 * Check if a language is supported for syntax highlighting
 */
export function isLanguageSupported(language: string): boolean {
  return hljs.getLanguage(language) !== undefined
}

/**
 * Get the color for a token type
 */
export function getTokenColor(type: Token['type']): { red: number; green: number; blue: number } {
  return TOKEN_COLORS[type] || TOKEN_COLORS.plain
}
