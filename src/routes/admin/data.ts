import type { FastifyPluginAsync } from 'fastify'
import { eq } from 'drizzle-orm'
import type { PgTable } from 'drizzle-orm/pg-core'
import { z } from 'zod'
import { db } from '../../db/index'
import { enemies, abilities, affects, items, classes, gems, dungeons, overworldNodes, overworldMaps, npcs, quests, consumables, equipment, materials } from '../../db/schema/game-data'
import { requireAdminAuth } from '../../lib/session'
import { apiError } from '../../lib/errors'

type GameDataTable = typeof enemies | typeof abilities | typeof affects | typeof items | typeof classes | typeof gems | typeof dungeons | typeof overworldNodes | typeof overworldMaps | typeof npcs | typeof quests | typeof consumables | typeof equipment | typeof materials

const createBody = z.object({
  id: z.string().min(1).max(64).regex(/^[a-z0-9_]+$/, 'ID may only contain lowercase letters, numbers, and underscores'),
  name: z.string().min(1).max(128),
  data: z.record(z.string(), z.unknown()),
})

const updateBody = z.object({
  name: z.string().min(1).max(128).optional(),
  data: z.record(z.string(), z.unknown()).optional(),
  active: z.boolean().optional(),
})

type Row = {
  id: string
  name: string
  data: unknown
  active: boolean
  createdAt: Date
  updatedAt: Date
}

function makeAdminEntityRoutes(table: GameDataTable): FastifyPluginAsync {
  const t = table as PgTable & GameDataTable

  return async (app) => {

    // GET /  — list all including inactive
    app.get('/', async () => {
      return db
        .select({ id: t.id, name: t.name, data: t.data, active: t.active, updatedAt: t.updatedAt })
        .from(t as PgTable)
    })

    // GET /:id  — full record
    app.get('/:id', async (request, reply) => {
      const { id } = request.params as { id: string }
      const [row] = await db.select().from(t as PgTable).where(eq(t.id, id)) as Row[]
      if (!row) return reply.code(404).send(apiError('Not found', 'NOT_FOUND'))
      return row
    })

    // POST /  — create
    app.post('/', async (request, reply) => {
      const parsed = createBody.safeParse(request.body)
      if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? 'Validation error'
        return reply.code(422).send(apiError(message, 'VALIDATION_ERROR'))
      }
      const { id, name, data } = parsed.data

      try {
        const [created] = await (db
          .insert(t)
          .values({ id, name, data, updatedAt: new Date() })
          .returning() as unknown as Promise<Row[]>)
        return reply.code(201).send(created)
      } catch (err) {
        if (err instanceof Error && err.message.includes('duplicate key')) {
          return reply.code(409).send(apiError('ID already exists', 'CONFLICT'))
        }
        throw err
      }
    })

    // PATCH /:id  — partial update
    app.patch('/:id', async (request, reply) => {
      const { id } = request.params as { id: string }
      const parsed = updateBody.safeParse(request.body)
      if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? 'Validation error'
        return reply.code(422).send(apiError(message, 'VALIDATION_ERROR'))
      }
      const updates = parsed.data
      if (Object.keys(updates).length === 0) {
        return reply.code(422).send(apiError('No fields to update', 'VALIDATION_ERROR'))
      }

      const [updated] = await (db
        .update(t)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(t.id, id))
        .returning() as unknown as Promise<Row[]>)

      if (!updated) return reply.code(404).send(apiError('Not found', 'NOT_FOUND'))
      return updated
    })

    // DELETE /:id  — hard delete
    app.delete('/:id', async (request, reply) => {
      const { id } = request.params as { id: string }

      const [deleted] = await db
        .delete(t as PgTable)
        .where(eq(t.id, id))
        .returning({ id: t.id })

      if (!deleted) return reply.code(404).send(apiError('Not found', 'NOT_FOUND'))
      return reply.code(204).send()
    })
  }
}

const adminDataRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', requireAdminAuth)

  await app.register(makeAdminEntityRoutes(enemies), { prefix: '/enemies' })
  await app.register(makeAdminEntityRoutes(abilities), { prefix: '/abilities' })
  await app.register(makeAdminEntityRoutes(affects), { prefix: '/affects' })
  await app.register(makeAdminEntityRoutes(items), { prefix: '/items' })
  await app.register(makeAdminEntityRoutes(classes), { prefix: '/classes' })
  await app.register(makeAdminEntityRoutes(gems), { prefix: '/gems' })
  await app.register(makeAdminEntityRoutes(dungeons), { prefix: '/dungeons' })
  await app.register(makeAdminEntityRoutes(overworldNodes), { prefix: '/overworld-nodes' })
  await app.register(makeAdminEntityRoutes(overworldMaps),  { prefix: '/overworld-maps' })
  await app.register(makeAdminEntityRoutes(npcs),           { prefix: '/npcs' })
  await app.register(makeAdminEntityRoutes(quests),         { prefix: '/quests' })
  await app.register(makeAdminEntityRoutes(consumables),    { prefix: '/consumables' })
  await app.register(makeAdminEntityRoutes(equipment),      { prefix: '/equipment' })
  await app.register(makeAdminEntityRoutes(materials),      { prefix: '/materials' })
}

export default adminDataRoutes
