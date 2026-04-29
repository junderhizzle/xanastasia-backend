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

export async function uploadToR2(key: string, body: Buffer, contentType: string): Promise<string> {
  const { bucket, publicUrl } = getR2Config()
  await getClient().send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }))
  return `${publicUrl}/${key}`
}

export async function deleteFromR2(key: string): Promise<void> {
  const { bucket } = getR2Config()
  await getClient().send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
}
