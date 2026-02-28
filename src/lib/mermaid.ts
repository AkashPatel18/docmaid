import { chromium, Browser } from 'playwright'

let browser: Browser | null = null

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

  // Retry logic for browser operations
  let lastError: Error | null = null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const browserInstance = await getBrowser()
      const page = await browserInstance.newPage()
      return await renderMermaidOnPage(page, mermaidCode)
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

    // Using mermaid.render() API instead of HTML embedding for better security
    // The code is passed as a JS string, avoiding HTML context injection
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <script src="https://cdn.jsdelivr.net/npm/mermaid@10.8.0/dist/mermaid.min.js"></script>
          <style>
            body { margin: 0; padding: 20px; background: white; }
            #container { display: inline-block; }
          </style>
        </head>
        <body>
          <div id="container"></div>
          <script>
            (async () => {
              mermaid.initialize({ startOnLoad: false, theme: 'default' });
              const code = \`${jsEscapedCode}\`;
              const { svg } = await mermaid.render('mermaid-diagram', code);
              document.getElementById('container').innerHTML = svg;
            })();
          </script>
        </body>
      </html>
    `

    // Use 'domcontentloaded' instead of 'load' to avoid waiting for all resources
    // Increase timeout for slow CDN or first-time browser launch
    await page.setContent(html, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    })
    await page.waitForSelector('#container svg', { timeout: 30000 })

    const container = await page.$('#container')
    if (!container) {
      throw new Error('Failed to render Mermaid diagram')
    }

    const screenshot = await container.screenshot({
      type: 'png',
      omitBackground: false,
    })

    return screenshot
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
