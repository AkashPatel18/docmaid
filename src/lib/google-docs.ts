import { google, docs_v1 } from 'googleapis'
import { prisma } from './prisma'

interface ConversionResult {
  docId: string
  docUrl: string
}

export async function createGoogleDoc(
  userId: string,
  title: string,
  content: string,
  mermaidImages: Array<{ placeholder: string; imageUrl: string }>
): Promise<ConversionResult> {
  // Get user's access token from database
  const account = await prisma.account.findFirst({
    where: {
      userId,
      provider: 'google',
    },
  })

  if (!account?.access_token) {
    throw new Error('No Google account linked')
  }

  const oauth2Client = new google.auth.OAuth2()
  oauth2Client.setCredentials({
    access_token: account.access_token,
    refresh_token: account.refresh_token,
  })

  const docs = google.docs({ version: 'v1', auth: oauth2Client })
  const drive = google.drive({ version: 'v3', auth: oauth2Client })

  // Create a new document
  const doc = await docs.documents.create({
    requestBody: {
      title,
    },
  })

  const docId = doc.data.documentId!

  // Convert markdown to Google Docs requests
  const requests = convertMarkdownToDocsRequests(content, mermaidImages)

  if (requests.length > 0) {
    await docs.documents.batchUpdate({
      documentId: docId,
      requestBody: {
        requests,
      },
    })
  }

  return {
    docId,
    docUrl: `https://docs.google.com/document/d/${docId}/edit`,
  }
}

function convertMarkdownToDocsRequests(
  markdown: string,
  mermaidImages: Array<{ placeholder: string; imageUrl: string }>
): docs_v1.Schema$Request[] {
  const requests: docs_v1.Schema$Request[] = []
  let currentIndex = 1 // Google Docs index starts at 1

  const lines = markdown.split('\n')

  for (const line of lines) {
    // Check for mermaid placeholder
    const mermaidMatch = line.match(/\{\{MERMAID_DIAGRAM_(\d+)\}\}/)
    if (mermaidMatch) {
      const imageIndex = parseInt(mermaidMatch[1])
      const image = mermaidImages[imageIndex]
      if (image) {
        requests.push({
          insertInlineImage: {
            location: { index: currentIndex },
            uri: image.imageUrl,
            objectSize: {
              width: { magnitude: 400, unit: 'PT' },
              height: { magnitude: 300, unit: 'PT' },
            },
          },
        })
        currentIndex += 1
        requests.push({
          insertText: {
            location: { index: currentIndex },
            text: '\n',
          },
        })
        currentIndex += 1
      }
      continue
    }

    // Handle headers
    if (line.startsWith('# ')) {
      const text = line.slice(2) + '\n'
      requests.push({
        insertText: {
          location: { index: currentIndex },
          text,
        },
      })
      requests.push({
        updateParagraphStyle: {
          range: {
            startIndex: currentIndex,
            endIndex: currentIndex + text.length,
          },
          paragraphStyle: {
            namedStyleType: 'HEADING_1',
          },
          fields: 'namedStyleType',
        },
      })
      currentIndex += text.length
    } else if (line.startsWith('## ')) {
      const text = line.slice(3) + '\n'
      requests.push({
        insertText: {
          location: { index: currentIndex },
          text,
        },
      })
      requests.push({
        updateParagraphStyle: {
          range: {
            startIndex: currentIndex,
            endIndex: currentIndex + text.length,
          },
          paragraphStyle: {
            namedStyleType: 'HEADING_2',
          },
          fields: 'namedStyleType',
        },
      })
      currentIndex += text.length
    } else if (line.startsWith('### ')) {
      const text = line.slice(4) + '\n'
      requests.push({
        insertText: {
          location: { index: currentIndex },
          text,
        },
      })
      requests.push({
        updateParagraphStyle: {
          range: {
            startIndex: currentIndex,
            endIndex: currentIndex + text.length,
          },
          paragraphStyle: {
            namedStyleType: 'HEADING_3',
          },
          fields: 'namedStyleType',
        },
      })
      currentIndex += text.length
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      // Bullet points
      const text = line.slice(2) + '\n'
      requests.push({
        insertText: {
          location: { index: currentIndex },
          text,
        },
      })
      requests.push({
        createParagraphBullets: {
          range: {
            startIndex: currentIndex,
            endIndex: currentIndex + text.length,
          },
          bulletPreset: 'BULLET_DISC_CIRCLE_SQUARE',
        },
      })
      currentIndex += text.length
    } else if (line.match(/^\d+\. /)) {
      // Numbered list
      const text = line.replace(/^\d+\. /, '') + '\n'
      requests.push({
        insertText: {
          location: { index: currentIndex },
          text,
        },
      })
      requests.push({
        createParagraphBullets: {
          range: {
            startIndex: currentIndex,
            endIndex: currentIndex + text.length,
          },
          bulletPreset: 'NUMBERED_DECIMAL_NESTED',
        },
      })
      currentIndex += text.length
    } else {
      // Regular text
      const text = line + '\n'
      requests.push({
        insertText: {
          location: { index: currentIndex },
          text,
        },
      })
      currentIndex += text.length
    }
  }

  return requests
}
