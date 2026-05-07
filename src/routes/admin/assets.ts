import type { FastifyPluginAsync } from 'fastify'
import { eq, and, sql } from 'drizzle-orm'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'
import sizeOf from 'image-size'
import { db } from '../../db/index'
import { assets } from '../../db/schema/assets'
import { requireAdminAuth } from '../../lib/session'
import { apiError } from '../../lib/errors'
import { uploadToR2, deleteFromR2, getAssetUrl } from '../../lib/r2'
import { ASSET_DIMENSIONS } from '../../lib/assetDimensions'
import type { AssetType } from '../../db/schema/assets'

const ALLOWED_TYPES: AssetType[] = ['item_icon', 'item_image', 'class_sprite', 'class_portrait', 'enemy', 'town', 'dungeon', 'background']
const ALLOWED_MIME  = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
const MAX_BYTES     = 10 * 1024 * 1024 // 10 MB

const listQuery = z.object({
  type:   z.enum(['item_icon', 'item_image', 'class_sprite', 'class_portrait', 'enemy', 'town', 'dungeon', 'background']).optional(),
  tags:   z.string().optional(), // comma-separated
  search: z.string().optional(),
  limit:  z.coerce.number().int().min(1).max(200).default(100),
  offset: z.coerce.number().int().min(0).default(0),
})

const adminAssetsRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', requireAdminAuth)

  // GET /admin/assets — list with optional filters
  app.get('/', async (request, reply) => {
    const parsed = listQuery.safeParse(request.query)
    if (!parsed.success) {
      return reply.code(422).send(apiError(parsed.error.issues[0]?.message ?? 'Validation error', 'VALIDATION_ERROR'))
    }
    const { type, tags, search, limit, offset } = parsed.data

    const conditions = []
    if (type)   conditions.push(eq(assets.type, type))
    if (tags) {
      const tagList = tags.split(',').map(t => t.trim()).filter(Boolean)
      if (tagList.length > 0) {
        conditions.push(sql`${assets.tags} @> ${JSON.stringify(tagList)}::jsonb`)
      }
    }
    if (search) {
      conditions.push(sql`${assets.id} ilike ${'%' + search + '%'}`)
    }

    const rows = await db
      .select()
      .from(assets)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(assets.createdAt)
      .limit(limit)
      .offset(offset)

    return rows.map(row => ({ ...row, url: getAssetUrl(row.id) }))
  })

  // GET /admin/assets/:id
  app.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const [row] = await db.select().from(assets).where(eq(assets.id, id))
    if (!row) return reply.code(404).send(apiError('Not found', 'NOT_FOUND'))
    return { ...row, url: getAssetUrl(row.id) }
  })

  // POST /admin/assets/upload — multipart file upload
  app.post('/upload', async (request, reply) => {
    const data = await request.file()
    if (!data) return reply.code(422).send(apiError('No file uploaded', 'VALIDATION_ERROR'))

    const assetType = data.fields['type'] as { value?: string } | undefined
    const tagsField = data.fields['tags']  as { value?: string } | undefined
    const promptField = data.fields['prompt'] as { value?: string } | undefined

    const type = assetType?.value as AssetType | undefined
    if (!type || !ALLOWED_TYPES.includes(type)) {
      data.file.resume()
      return reply.code(422).send(apiError(`type must be one of: ${ALLOWED_TYPES.join(', ')}`, 'VALIDATION_ERROR'))
    }

    if (!ALLOWED_MIME.has(data.mimetype)) {
      data.file.resume()
      return reply.code(422).send(apiError('File must be png, jpeg, webp, or gif', 'VALIDATION_ERROR'))
    }

    const chunks: Buffer[] = []
    let size = 0
    for await (const chunk of data.file) {
      size += chunk.length
      if (size > MAX_BYTES) {
        data.file.resume()
        return reply.code(413).send(apiError('File exceeds 10 MB limit', 'PAYLOAD_TOO_LARGE'))
      }
      chunks.push(chunk)
    }
    const body = Buffer.concat(chunks)

    const id = randomUUID()

    // Check dimensions against spec — warn but don't block
    let dimensionWarning: string | undefined
    const spec = ASSET_DIMENSIONS[type]
    if (spec) {
      try {
        const { width, height } = sizeOf(body)
        if (width !== spec.storeW || height !== spec.storeH) {
          dimensionWarning = `Expected ${spec.storeW}×${spec.storeH} px, got ${width}×${height} px`
        }
      } catch { /* non-fatal — proceed if image-size can't parse */ }
    }

    await uploadToR2(id, body, data.mimetype)

    const tags: string[] = tagsField?.value
      ? tagsField.value.split(',').map(t => t.trim()).filter(Boolean)
      : []

    const [created] = await db
      .insert(assets)
      .values({ id, type, tags, prompt: promptField?.value ?? null })
      .returning()

    return reply.code(201).send({ ...created, url: getAssetUrl(id), dimensionWarning })
  })

  // PATCH /admin/assets/:id — update tags / prompt only
  app.patch('/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const schema = z.object({
      tags:   z.array(z.string()).optional(),
      prompt: z.string().nullable().optional(),
    })
    const parsed = schema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(422).send(apiError(parsed.error.issues[0]?.message ?? 'Validation error', 'VALIDATION_ERROR'))
    }
    const updates = parsed.data
    if (Object.keys(updates).length === 0) {
      return reply.code(422).send(apiError('No fields to update', 'VALIDATION_ERROR'))
    }

    const [updated] = await db.update(assets).set(updates).where(eq(assets.id, id)).returning()
    if (!updated) return reply.code(404).send(apiError('Not found', 'NOT_FOUND'))
    return { ...updated, url: getAssetUrl(updated.id) }
  })

  // DELETE /admin/assets/:id — remove from R2 and DB
  app.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const [row] = await db.select({ id: assets.id }).from(assets).where(eq(assets.id, id))
    if (!row) return reply.code(404).send(apiError('Not found', 'NOT_FOUND'))

    await deleteFromR2(id)
    await db.delete(assets).where(eq(assets.id, id))
    return reply.code(204).send()
  })
}

export default adminAssetsRoutes
