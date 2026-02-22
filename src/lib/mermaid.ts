import { chromium, Browser } from 'playwright'

let browser: Browser | null = null

async function getBrowser(): Promise<Browser> {
  if (!browser) {
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH || undefined,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    })
  }
  return browser
}

export async function renderMermaidToPng(mermaidCode: string): Promise<Buffer> {
  const browser = await getBrowser()
  const page = await browser.newPage()

  try {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
          <style>
            body { margin: 0; padding: 20px; background: white; }
            #container { display: inline-block; }
          </style>
        </head>
        <body>
          <div id="container">
            <pre class="mermaid">${mermaidCode}</pre>
          </div>
          <script>
            mermaid.initialize({ startOnLoad: true, theme: 'default' });
          </script>
        </body>
      </html>
    `

    await page.setContent(html)
    await page.waitForSelector('.mermaid svg', { timeout: 10000 })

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

  // Replace mermaid blocks with placeholders
  let cleanMarkdown = markdown
  blocks.forEach((block, index) => {
    cleanMarkdown = cleanMarkdown.replace(
      /```mermaid\n[\s\S]*?```/,
      `{{MERMAID_DIAGRAM_${index}}}`
    )
  })

  return { blocks, cleanMarkdown }
}

export async function closeBrowser(): Promise<void> {
  if (browser) {
    await browser.close()
    browser = null
  }
}
