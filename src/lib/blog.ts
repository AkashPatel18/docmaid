import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import readingTime from 'reading-time'

const BLOG_DIR = path.join(process.cwd(), 'content/blog')

export interface BlogPost {
  slug: string
  title: string
  description: string
  date: string
  author: string
  keywords: string[]
  image?: string
  readingTime: string
  content: string
}

export interface BlogPostMeta {
  slug: string
  title: string
  description: string
  date: string
  author: string
  keywords: string[]
  image?: string
  readingTime: string
}

/**
 * Get all blog post slugs
 */
export function getBlogSlugs(): string[] {
  if (!fs.existsSync(BLOG_DIR)) {
    return []
  }

  const files = fs.readdirSync(BLOG_DIR)
  return files
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.replace(/\.md$/, ''))
}

/**
 * Get a single blog post by slug
 */
export function getBlogPost(slug: string): BlogPost | null {
  const filePath = path.join(BLOG_DIR, `${slug}.md`)

  if (!fs.existsSync(filePath)) {
    return null
  }

  const fileContent = fs.readFileSync(filePath, 'utf-8')
  const { data, content } = matter(fileContent)
  const stats = readingTime(content)

  return {
    slug,
    title: data.title || 'Untitled',
    description: data.description || '',
    date: data.date || new Date().toISOString(),
    author: data.author || 'Docmaid Team',
    keywords: data.keywords || [],
    image: data.image,
    readingTime: stats.text,
    content,
  }
}

/**
 * Get all blog posts with metadata (for listing)
 */
export function getAllBlogPosts(): BlogPostMeta[] {
  const slugs = getBlogSlugs()

  const posts = slugs
    .map((slug) => {
      const post = getBlogPost(slug)
      if (!post) return null

      // Return metadata only (no content)
      const { content, ...meta } = post
      return meta
    })
    .filter((post): post is BlogPostMeta => post !== null)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return posts
}

/**
 * Get related posts based on keywords
 */
export function getRelatedPosts(currentSlug: string, limit = 3): BlogPostMeta[] {
  const currentPost = getBlogPost(currentSlug)
  if (!currentPost) return []

  const allPosts = getAllBlogPosts()
  const currentKeywords = new Set(currentPost.keywords)

  return allPosts
    .filter((post) => post.slug !== currentSlug)
    .map((post) => {
      const commonKeywords = post.keywords.filter((k) => currentKeywords.has(k))
      return { post, score: commonKeywords.length }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ post }) => post)
}
