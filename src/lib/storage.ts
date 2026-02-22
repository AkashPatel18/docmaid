import { Storage } from '@google-cloud/storage'

const storage = new Storage({
  projectId: process.env.GCP_PROJECT_ID,
})

const bucketName = process.env.GCP_STORAGE_BUCKET || 'docmaid-assets'

export async function uploadImage(
  buffer: Buffer,
  filename: string
): Promise<string> {
  const bucket = storage.bucket(bucketName)
  const file = bucket.file(`mermaid/${filename}`)

  await file.save(buffer, {
    metadata: {
      contentType: 'image/png',
    },
  })

  // Make the file public
  await file.makePublic()

  return `https://storage.googleapis.com/${bucketName}/mermaid/${filename}`
}
