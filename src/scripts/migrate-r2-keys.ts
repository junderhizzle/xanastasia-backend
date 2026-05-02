/**
 * One-time migration: moves existing R2 objects from `{type}/{uuid}.{ext}`
 * keys to flat `{uuid}` keys to match the new upload convention.
 * Safe to re-run — only processes keys that still contain a `/`.
 */
import 'dotenv/config'
import { S3Client, ListObjectsV2Command, CopyObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { basename, extname } from 'node:path'

const accountId       = process.env['R2_ACCOUNT_ID']
const accessKeyId     = process.env['R2_ACCESS_KEY_ID']
const secretAccessKey = process.env['R2_SECRET_ACCESS_KEY']
const bucket          = process.env['R2_BUCKET_NAME']

if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
  console.error('Missing R2 env vars: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME')
  process.exit(1)
}

const client = new S3Client({
  region: 'auto',
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId, secretAccessKey },
})

let migrated = 0
let skipped  = 0
let failed   = 0
let token: string | undefined

do {
  const list = await client.send(new ListObjectsV2Command({
    Bucket: bucket,
    ContinuationToken: token,
  }))

  for (const obj of list.Contents ?? []) {
    const oldKey = obj.Key
    if (!oldKey || !oldKey.includes('/')) { skipped++; continue }

    const flatKey = basename(oldKey, extname(oldKey))

    try {
      await client.send(new CopyObjectCommand({
        Bucket:     bucket,
        CopySource: `${bucket}/${oldKey}`,
        Key:        flatKey,
      }))
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: oldKey }))
      console.log(`  migrated: ${oldKey} → ${flatKey}`)
      migrated++
    } catch (err) {
      console.error(`  FAILED: ${oldKey}`, err)
      failed++
    }
  }

  token = list.NextContinuationToken
} while (token)

console.log(`\nDone. migrated=${migrated}  skipped=${skipped}  failed=${failed}`)
process.exit(failed > 0 ? 1 : 0)
