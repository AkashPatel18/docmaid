import { google } from 'googleapis'
import { Readable } from 'stream'
import { prisma } from './prisma'

/**
 * Uploads an image to the user's Google Drive and returns a URL accessible to Google Docs.
 *
 * Security:
 * - Images stored in user's own Drive (no third-party storage)
 * - "Anyone with link" permission (not public/indexed, requires exact URL)
 * - Organized in a dedicated folder for easy cleanup
 *
 * Cost: Free - uses user's existing Drive quota
 */
export async function uploadImageToDrive(
  accessToken: string,
  refreshToken: string | null,
  buffer: Buffer,
  filename: string,
  accountId: string
): Promise<string> {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  )
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  })

  // Persist refreshed access tokens back to the DB so long-lived sessions
  // continue working after the initial token expires (typically 1 hour).
  oauth2Client.on('tokens', async (tokens) => {
    if (tokens.access_token) {
      await prisma.account.update({
        where: { id: accountId },
        data: { access_token: tokens.access_token },
      })
    }
  })

  const drive = google.drive({ version: 'v3', auth: oauth2Client })

  // Get or create the docmaid folder
  const folderId = await getOrCreateFolder(drive, 'docmaid-images')

  // Upload the image
  const response = await drive.files.create({
    requestBody: {
      name: filename,
      mimeType: 'image/png',
      parents: [folderId],
    },
    media: {
      mimeType: 'image/png',
      body: Readable.from(buffer),
    },
    fields: 'id',
  })

  const fileId = response.data.id!

  // Set permission: anyone with link can view (not public/searchable)
  await drive.permissions.create({
    fileId,
    requestBody: {
      role: 'reader',
      type: 'anyone',
    },
  })

  // Return direct content URL that Google Docs can fetch
  return `https://drive.google.com/uc?export=view&id=${fileId}`
}

async function getOrCreateFolder(
  drive: ReturnType<typeof google.drive>,
  folderName: string
): Promise<string> {
  // Check if folder exists
  const existing = await drive.files.list({
    q: `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: 'files(id)',
    spaces: 'drive',
  })

  if (existing.data.files?.length) {
    return existing.data.files[0].id!
  }

  // Create folder
  const folder = await drive.files.create({
    requestBody: {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
    },
    fields: 'id',
  })

  return folder.data.id!
}
