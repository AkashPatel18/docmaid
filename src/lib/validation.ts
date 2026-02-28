import { z } from 'zod'

// Size limits
export const LIMITS = {
  // Maximum markdown content size (500KB)
  MAX_MARKDOWN_SIZE: 500 * 1024,
  // Maximum title length
  MAX_TITLE_LENGTH: 200,
  // Minimum title length
  MIN_TITLE_LENGTH: 1,
  // Maximum mermaid diagrams per document
  MAX_MERMAID_DIAGRAMS: 50,
  // Maximum single mermaid diagram code length
  MAX_MERMAID_CODE_LENGTH: 50000,
} as const

// Conversion request schema
export const convertRequestSchema = z.object({
  title: z
    .string()
    .min(LIMITS.MIN_TITLE_LENGTH, 'Title is required')
    .max(LIMITS.MAX_TITLE_LENGTH, `Title must be less than ${LIMITS.MAX_TITLE_LENGTH} characters`)
    .trim(),
  markdown: z
    .string()
    .min(1, 'Markdown content is required')
    .max(LIMITS.MAX_MARKDOWN_SIZE, `Markdown content must be less than ${LIMITS.MAX_MARKDOWN_SIZE / 1024}KB`),
})

export type ConvertRequest = z.infer<typeof convertRequestSchema>

// Analytics query params schema
export const analyticsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(['all', 'completed', 'failed', 'converting', 'draft']).default('all'),
  sortBy: z.enum(['createdAt', 'conversionTimeMs', 'wordCount', 'title']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().max(100).optional(),
})

export type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>

// Document list query params
export const documentListQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(5),
})

export type DocumentListQuery = z.infer<typeof documentListQuerySchema>

/**
 * Validate request body size before parsing JSON
 * This prevents memory exhaustion from large payloads
 */
export async function validateRequestSize(
  request: Request,
  maxSize: number = LIMITS.MAX_MARKDOWN_SIZE + 10000 // Extra buffer for JSON overhead
): Promise<{ valid: true; body: string } | { valid: false; error: string }> {
  const contentLength = request.headers.get('content-length')

  // Check Content-Length header if present
  if (contentLength) {
    const size = parseInt(contentLength, 10)
    if (size > maxSize) {
      return {
        valid: false,
        error: `Request body too large. Maximum size is ${Math.round(maxSize / 1024)}KB`,
      }
    }
  }

  // Read body with size limit
  try {
    const reader = request.body?.getReader()
    if (!reader) {
      return { valid: false, error: 'Request body is empty' }
    }

    const chunks: Uint8Array[] = []
    let totalSize = 0

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      totalSize += value.length
      if (totalSize > maxSize) {
        reader.cancel()
        return {
          valid: false,
          error: `Request body too large. Maximum size is ${Math.round(maxSize / 1024)}KB`,
        }
      }

      chunks.push(value)
    }

    const body = new TextDecoder().decode(
      chunks.reduce((acc, chunk) => {
        const newArr = new Uint8Array(acc.length + chunk.length)
        newArr.set(acc)
        newArr.set(chunk, acc.length)
        return newArr
      }, new Uint8Array(0))
    )

    return { valid: true, body }
  } catch (error) {
    return { valid: false, error: 'Failed to read request body' }
  }
}

/**
 * Validate and parse JSON request body with schema
 */
export async function validateRequestBody<T>(
  request: Request,
  schema: z.ZodSchema<T>,
  maxSize?: number
): Promise<{ success: true; data: T } | { success: false; error: string; details?: z.ZodError }> {
  // First validate size
  const sizeResult = await validateRequestSize(request, maxSize)
  if (!sizeResult.valid) {
    return { success: false, error: sizeResult.error }
  }

  // Parse JSON
  let json: unknown
  try {
    json = JSON.parse(sizeResult.body)
  } catch {
    return { success: false, error: 'Invalid JSON in request body' }
  }

  // Validate against schema
  const result = schema.safeParse(json)
  if (!result.success) {
    const firstError = result.error.issues[0]
    return {
      success: false,
      error: firstError?.message || 'Validation failed',
      details: result.error,
    }
  }

  return { success: true, data: result.data }
}

/**
 * Validate mermaid blocks don't exceed limits
 */
export function validateMermaidLimits(
  markdown: string
): { valid: true } | { valid: false; error: string } {
  const mermaidRegex = /```mermaid\n([\s\S]*?)```/g
  const matches: RegExpExecArray[] = []
  let match: RegExpExecArray | null

  while ((match = mermaidRegex.exec(markdown)) !== null) {
    matches.push(match)
  }

  if (matches.length > LIMITS.MAX_MERMAID_DIAGRAMS) {
    return {
      valid: false,
      error: `Too many Mermaid diagrams. Maximum is ${LIMITS.MAX_MERMAID_DIAGRAMS} per document`,
    }
  }

  for (let i = 0; i < matches.length; i++) {
    const code = matches[i][1]
    if (code.length > LIMITS.MAX_MERMAID_CODE_LENGTH) {
      return {
        valid: false,
        error: `Mermaid diagram ${i + 1} is too large. Maximum code length is ${LIMITS.MAX_MERMAID_CODE_LENGTH} characters`,
      }
    }
  }

  return { valid: true }
}
