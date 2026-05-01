import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'

function getR2Config() {
  const accountId       = process.env['R2_ACCOUNT_ID']
  const accessKeyId     = process.env['R2_ACCESS_KEY_ID']
  const secretAccessKey = process.env['R2_SECRET_ACCESS_KEY']
  const bucket          = process.env['R2_BUCKET_NAME']
  const publicUrl       = process.env['R2_PUBLIC_URL']

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) {
    throw new Error('R2 env vars missing: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL')
  }

  return { accountId, accessKeyId, secretAccessKey, bucket, publicUrl }
}

function getClient() {
  const { accountId, accessKeyId, secretAccessKey } = getR2Config()
  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  })
}

/** Single source of truth for CDN URLs — change R2_PUBLIC_URL to reroute all assets. */
export function getAssetUrl(id: string): string {
  const { publicUrl } = getR2Config()
  return `${publicUrl}/${id}`
}

// Key is the asset UUID — flat bucket, no type prefix, no extension.
// Content-Type is preserved at upload time so browsers receive the correct format.
export async function uploadToR2(id: string, body: Buffer, contentType: string): Promise<void> {
  const { bucket } = getR2Config()
  await getClient().send(new PutObjectCommand({ Bucket: bucket, Key: id, Body: body, ContentType: contentType }))
}

export async function deleteFromR2(id: string): Promise<void> {
  const { bucket } = getR2Config()
  await getClient().send(new DeleteObjectCommand({ Bucket: bucket, Key: id }))
}
