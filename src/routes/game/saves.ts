import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { and, eq } from 'drizzle-orm'
import { db } from '../../db/index'
import { saves } from '../../db/schema/saves'
import { apiError } from '../../lib/errors'
import { requirePlayerAuth } from '../../lib/session'
import type { SaveData, SaveSlot } from '../../types/save'

const VALID_SLOTS = [1, 2, 3] as const

function parseSlot(raw: string): 1 | 2 | 3 | null {
  const n = Number(raw)
  if (n === 1 || n === 2 || n === 3) return n
  return null
}

const saveBodySchema = z.object({
  force: z.boolean().optional().default(false),
  metadata: z.object({
    leaderName: z.string().min(1).max(64),
    leaderClass: z.string().min(1).max(64),
    playtimeSeconds: z.number().int().min(0),
    savedAt: z.string(),
  }),
  data: z.object({
    party: z.array(z.unknown()),
    inventory: z.record(z.string(), z.unknown()),
    overworld: z.record(z.string(), z.unknown()),
    quests: z.record(z.string(), z.unknown()),
  }),
})

const saveRoutes: FastifyPluginAsync = async (app) => {

  app.addHook('preHandler', requirePlayerAuth)

  // GET /game/saves
  app.get('/', async (request) => {
    const accountId = request.session.accountId!

    const playerSaves = await db
      .select({
        slot: saves.slot,
        leaderName: saves.leaderName,
        leaderClass: saves.leaderClass,
        playtimeSeconds: saves.playtimeSeconds,
        updatedAt: saves.updatedAt,
      })
      .from(saves)
      .where(eq(saves.accountId, accountId))

    const saveMap = new Map(playerSaves.map(s => [s.slot, s]))

    const slots: SaveSlot[] = VALID_SLOTS.map(slot => {
      const s = saveMap.get(slot)
      if (!s) return { slot, empty: true as const }
      return {
        slot,
        empty: false as const,
        leaderName: s.leaderName,
        leaderClass: s.leaderClass,
        playtimeSeconds: s.playtimeSeconds,
        savedAt: s.updatedAt.toISOString(),
      }
    })

    return { slots }
  })

  // GET /game/saves/:slot
  app.get('/:slot', async (request, reply) => {
    const { slot: slotParam } = request.params as { slot: string }
    const slot = parseSlot(slotParam)
    if (!slot) return reply.code(400).send(apiError('Slot must be 1, 2, or 3', 'VALIDATION_ERROR'))

    const accountId = request.session.accountId!

    const [save] = await db
      .select()
      .from(saves)
      .where(and(eq(saves.accountId, accountId), eq(saves.slot, slot)))

    if (!save) return reply.code(404).send(apiError('Save slot is empty', 'NOT_FOUND'))

    return {
      slot: save.slot,
      metadata: {
        leaderName: save.leaderName,
        leaderClass: save.leaderClass,
        playtimeSeconds: save.playtimeSeconds,
        savedAt: save.updatedAt.toISOString(),
      },
      data: save.data as SaveData,
    }
  })

  // POST /game/saves/:slot
  app.post('/:slot', async (request, reply) => {
    const { slot: slotParam } = request.params as { slot: string }
    const slot = parseSlot(slotParam)
    if (!slot) return reply.code(400).send(apiError('Slot must be 1, 2, or 3', 'VALIDATION_ERROR'))

    const parsed = saveBodySchema.safeParse(request.body)
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? 'Validation error'
      return reply.code(422).send(apiError(message, 'VALIDATION_ERROR'))
    }
    const body = parsed.data
    const accountId = request.session.accountId!

    const [existing] = await db
      .select({ updatedAt: saves.updatedAt })
      .from(saves)
      .where(and(eq(saves.accountId, accountId), eq(saves.slot, slot)))

    if (existing && !body.force) {
      const incomingSavedAt = new Date(body.metadata.savedAt)
      if (incomingSavedAt < existing.updatedAt) {
        return reply.code(409).send({
          ...apiError('Save conflict: existing save is newer', 'CONFLICT'),
          existingSavedAt: existing.updatedAt.toISOString(),
        })
      }
    }

    const now = new Date()

    await db
      .insert(saves)
      .values({
        accountId,
        slot,
        leaderName: body.metadata.leaderName,
        leaderClass: body.metadata.leaderClass,
        playtimeSeconds: body.metadata.playtimeSeconds,
        data: body.data,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [saves.accountId, saves.slot],
        set: {
          leaderName: body.metadata.leaderName,
          leaderClass: body.metadata.leaderClass,
          playtimeSeconds: body.metadata.playtimeSeconds,
          data: body.data,
          updatedAt: now,
        },
      })

    return { savedAt: now.toISOString() }
  })

  // DELETE /game/saves/:slot
  app.delete('/:slot', async (request, reply) => {
    const { slot: slotParam } = request.params as { slot: string }
    const slot = parseSlot(slotParam)
    if (!slot) return reply.code(400).send(apiError('Slot must be 1, 2, or 3', 'VALIDATION_ERROR'))

    const accountId = request.session.accountId!

    const [deleted] = await db
      .delete(saves)
      .where(and(eq(saves.accountId, accountId), eq(saves.slot, slot)))
      .returning({ slot: saves.slot })

    if (!deleted) return reply.code(404).send(apiError('Save slot is already empty', 'NOT_FOUND'))

    return reply.code(204).send()
  })

}

export default saveRoutes
