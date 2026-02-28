import { chromium, Browser } from 'playwright'
import { createLogger } from './logger'
import { readFileSync } from 'fs'
import { join } from 'path'
import { createHash } from 'crypto'

const logger = createLogger('mermaid')

// PNG cache for mermaid diagrams (avoids re-rendering identical diagrams)
const pngCache = new Map<string, { png: Buffer; timestamp: number }>()
const CACHE_MAX_SIZE = 50 // Max number of cached diagrams
const CACHE_TTL_MS = 30 * 60 * 1000 // 30 minutes TTL

function getCacheKey(code: string): string {
  return createHash('sha256').update(code).digest('hex').substring(0, 16)
}

function getCachedPng(code: string): Buffer | null {
  const key = getCacheKey(code)
  const cached = pngCache.get(key)

  if (!cached) return null

  // Check TTL
  if (Date.now() - cached.timestamp > CACHE_TTL_MS) {
    pngCache.delete(key)
    return null
  }

  logger.debug('Mermaid cache hit', { key })
  return cached.png
}

function setCachedPng(code: string, png: Buffer): void {
  const key = getCacheKey(code)

  // Evict oldest entries if cache is full
  if (pngCache.size >= CACHE_MAX_SIZE) {
    const oldestKey = pngCache.keys().next().value
    if (oldestKey) pngCache.delete(oldestKey)
  }

  pngCache.set(key, { png, timestamp: Date.now() })
  logger.debug('Mermaid cached', { key, cacheSize: pngCache.size })
}

// Load mermaid.js once at module init (eliminates CDN latency)
let mermaidScript: string | null = null
function getMermaidScript(): string {
  if (!mermaidScript) {
    try {
      const mermaidPath = join(process.cwd(), 'public', 'vendor', 'mermaid.min.js')
      mermaidScript = readFileSync(mermaidPath, 'utf-8')
      logger.debug('Loaded mermaid.js from local file', { size: mermaidScript.length })
    } catch (error) {
      logger.warn('Failed to load local mermaid.js, will use CDN fallback')
      mermaidScript = '' // Empty means use CDN
    }
  }
  return mermaidScript
}

let browser: Browser | null = null
let browserWarmupPromise: Promise<void> | null = null

/**
 * Pre-warm the browser instance in the background.
 * Called at module init to eliminate cold start latency on first render.
 */
export async function warmupBrowser(): Promise<void> {
  if (browser?.isConnected()) {
    return // Already warmed
  }

  try {
    const startTime = Date.now()
    await getBrowser()
    logger.info('Browser pre-warmed', { durationMs: Date.now() - startTime })
  } catch (error) {
    logger.warn('Browser pre-warm failed, will retry on first render', {
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}

// Pre-warm browser on module load (non-blocking)
// Only run on server side and in production-like environments
if (typeof window === 'undefined' && process.env.NODE_ENV !== 'test') {
  browserWarmupPromise = warmupBrowser()
}

/**
 * Validates mermaid code to ensure it contains only expected diagram syntax.
 * Rejects code that looks like it's trying to inject scripts.
 */
function validateMermaidCode(code: string): void {
  // Check for suspicious patterns that shouldn't appear in valid mermaid diagrams
  const suspiciousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i,  // onclick=, onerror=, etc.
    /data:\s*text\/html/i,
  ]

  for (const pattern of suspiciousPatterns) {
    if (pattern.test(code)) {
      throw new Error('Invalid mermaid code: contains potentially dangerous content')
    }
  }
}

async function getBrowser(): Promise<Browser> {
  // Check if existing browser is still connected
  if (browser && browser.isConnected()) {
    return browser
  }

  // Close stale browser if exists
  if (browser) {
    try {
      await browser.close()
    } catch {
      // Ignore close errors for stale browser
    }
    browser = null
  }

  // Container-safe Chromium flags
  const disableSandbox = process.env.CHROMIUM_DISABLE_SANDBOX === 'true'
  const args: string[] = [
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--disable-software-rasterizer',
    '--single-process',
  ]

  if (disableSandbox) {
    console.warn('[mermaid] Chromium sandbox disabled - only use in trusted container environments')
    args.push('--no-sandbox', '--disable-setuid-sandbox')
  }

  browser = await chromium.launch({
    headless: true,
    args,
  })

  return browser
}

export async function renderMermaidToPng(mermaidCode: string): Promise<Buffer> {
  // Validate input before processing
  validateMermaidCode(mermaidCode)

  // Check cache first
  const cached = getCachedPng(mermaidCode)
  if (cached) {
    return cached
  }

  // Wait for any in-progress warmup to complete (avoids duplicate browser launches)
  if (browserWarmupPromise) {
    await browserWarmupPromise
    browserWarmupPromise = null
  }

  // Retry logic for browser operations
  let lastError: Error | null = null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const browserInstance = await getBrowser()
      const page = await browserInstance.newPage()
      const png = await renderMermaidOnPage(page, mermaidCode)

      // Cache the result
      setCachedPng(mermaidCode, png)

      return png
    } catch (error) {
      lastError = error as Error
      // Reset browser on failure so next attempt gets a fresh one
      if (browser) {
        try {
          await browser.close()
        } catch {
          // Ignore
        }
        browser = null
      }
    }
  }
  throw lastError || new Error('Failed to render mermaid diagram')
}

async function renderMermaidOnPage(page: Awaited<ReturnType<Browser['newPage']>>, mermaidCode: string): Promise<Buffer> {
  try {
    // Escape for JavaScript string literal (not HTML) to prevent code injection
    const jsEscapedCode = mermaidCode
      .replace(/\\/g, '\\\\')
      .replace(/`/g, '\\`')
      .replace(/\$/g, '\\$')

    // Load local mermaid.js (eliminates CDN latency)
    const localMermaid = getMermaidScript()
    const useLocalScript = localMermaid.length > 0

    logger.debug('Rendering mermaid diagram', {
      codeLength: mermaidCode.length,
      useLocalScript
    })

    // Using mermaid.render() API instead of HTML embedding for better security
    // The code is passed as a JS string, avoiding HTML context injection
    // Prefer local bundled script, fallback to CDN if local fails
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { margin: 0; padding: 20px; background: white; }
            #container { display: inline-block; }
            #error { color: red; font-family: monospace; }
          </style>
        </head>
        <body>
          <div id="container"></div>
          <div id="error"></div>
          ${useLocalScript ? `<script>${localMermaid}</script>` : ''}
          <script>
            window.onerror = function(msg) {
              document.getElementById('error').textContent = 'Error: ' + msg;
            };

            // CDN fallback chain (only used if local script not available)
            const cdnUrls = [
              'https://unpkg.com/mermaid@10.8.0/dist/mermaid.min.js',
              'https://cdn.jsdelivr.net/npm/mermaid@10.8.0/dist/mermaid.min.js',
              'https://cdnjs.cloudflare.com/ajax/libs/mermaid/10.8.0/mermaid.min.js'
            ];

            async function loadScript(url) {
              return new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = url;
                script.onload = resolve;
                script.onerror = reject;
                setTimeout(() => reject(new Error('Script load timeout')), 8000);
                document.head.appendChild(script);
              });
            }

            async function loadMermaidWithFallback() {
              // If mermaid already loaded (from inline script), skip CDN
              if (typeof mermaid !== 'undefined') return true;

              for (const url of cdnUrls) {
                try {
                  await loadScript(url);
                  if (typeof mermaid !== 'undefined') return true;
                } catch (e) {
                  console.warn('CDN failed:', url);
                }
              }
              return false;
            }

            (async () => {
              try {
                const loaded = await loadMermaidWithFallback();
                if (!loaded) {
                  throw new Error('Failed to load mermaid from all CDNs');
                }
                mermaid.initialize({ startOnLoad: false, theme: 'default' });
                const code = \`${jsEscapedCode}\`;
                const { svg } = await mermaid.render('mermaid-diagram', code);
                document.getElementById('container').innerHTML = svg;
              } catch (e) {
                document.getElementById('error').textContent = 'Render error: ' + e.message;
              }
            })();
          </script>
        </body>
      </html>
    `

    // Use 'commit' for faster initial load, then wait for SVG separately
    // This avoids blocking on external script load
    await page.setContent(html, {
      waitUntil: 'commit',
      timeout: 5000
    })

    logger.debug('Page content set, waiting for mermaid render...')

    // Wait for either SVG (success) or error message (failure)
    // 3 CDNs * 8s timeout each = 24s max CDN time, plus render time
    const result = await Promise.race([
      page.waitForSelector('#container svg', { timeout: 30000 }).then(() => 'success'),
      page.waitForSelector('#error:not(:empty)', { timeout: 30000 }).then(() => 'error'),
      new Promise<string>((_, reject) => setTimeout(() => reject(new Error('Mermaid render timeout after 30s')), 30000))
    ])

    if (result === 'error') {
      const errorText = await page.$eval('#error', el => el.textContent)
      throw new Error(`Mermaid rendering failed: ${errorText}`)
    }

    const container = await page.$('#container')
    if (!container) {
      throw new Error('Failed to render Mermaid diagram - container not found')
    }

    const screenshot = await container.screenshot({
      type: 'png',
      omitBackground: false,
    })

    logger.debug('Mermaid diagram rendered successfully')
    return screenshot
  } catch (error) {
    logger.error('Mermaid render failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      codePreview: mermaidCode.substring(0, 100)
    })
    throw error
  } finally {
    await page.close()
  }
}

export function extractMermaidBlocks(markdown: string): {
  blocks: Array<{ code: string; start: number; end: number }>;
  cleanMarkdown: string;
} {
  const mermaidRegex = /```mermaid\n([\s\S]*?)```/g
  const blocks: Array<{ code: string; start: number; end: number }> = []
  let match

  while ((match = mermaidRegex.exec(markdown)) !== null) {
    blocks.push({
      code: match[1].trim(),
      start: match.index,
      end: match.index + match[0].length,
    })
  }

  // Replace all mermaid blocks with placeholders in a single pass
  // Using a counter to ensure each block gets the correct index
  let blockIndex = 0
  const cleanMarkdown = markdown.replace(
    /```mermaid\n[\s\S]*?```/g,
    () => `{{MERMAID_DIAGRAM_${blockIndex++}}}`
  )

  return { blocks, cleanMarkdown }
}

export async function closeBrowser(): Promise<void> {
  if (browser) {
    await browser.close()
    browser = null
  }
}
