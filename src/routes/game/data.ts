import type { FastifyPluginAsync } from 'fastify'
import { eq } from 'drizzle-orm'
import type { PgTable } from 'drizzle-orm/pg-core'
import { db } from '../../db/index'
import { enemies, abilities, affects, items, classes, gems, dungeons, overworldNodes, overworldMaps, npcs, quests, consumables, equipment, materials } from '../../db/schema/game-data'
import { apiError } from '../../lib/errors'

type GameDataTable = typeof enemies | typeof abilities | typeof affects | typeof items | typeof classes | typeof gems | typeof dungeons | typeof overworldNodes | typeof overworldMaps | typeof npcs | typeof quests | typeof consumables | typeof equipment | typeof materials

function makeEntityRoutes(table: GameDataTable): FastifyPluginAsync {
  return async (app) => {
    // GET /  — list all active records (id + name only)
    app.get('/', async () => {
      return db
        .select({ id: table.id, name: table.name })
        .from(table as PgTable)
        .where(eq(table.active, true))
    })

    // GET /all  — all active records with full data (used by game startup fetch)
    app.get('/all', async () => {
      return db
        .select()
        .from(table as PgTable)
        .where(eq(table.active, true))
    })

    // GET /:id  — full record
    app.get('/:id', async (request, reply) => {
      const { id } = request.params as { id: string }

      const [row] = await db
        .select()
        .from(table as PgTable)
        .where(eq(table.id, id))

      if (!row) return reply.code(404).send(apiError('Not found', 'NOT_FOUND'))
      if (!row.active) return reply.code(404).send(apiError('Not found', 'NOT_FOUND'))

      return row
    })
  }
}

const gameDataRoutes: FastifyPluginAsync = async (app) => {
  await app.register(makeEntityRoutes(enemies), { prefix: '/enemies' })
  await app.register(makeEntityRoutes(abilities), { prefix: '/abilities' })
  await app.register(makeEntityRoutes(affects), { prefix: '/affects' })
  await app.register(makeEntityRoutes(items), { prefix: '/items' })
  await app.register(makeEntityRoutes(classes), { prefix: '/classes' })
  await app.register(makeEntityRoutes(gems), { prefix: '/gems' })
  await app.register(makeEntityRoutes(dungeons), { prefix: '/dungeons' })
  await app.register(makeEntityRoutes(overworldNodes), { prefix: '/overworld-nodes' })
  await app.register(makeEntityRoutes(overworldMaps),  { prefix: '/overworld-maps' })
  await app.register(makeEntityRoutes(npcs),           { prefix: '/npcs' })
  await app.register(makeEntityRoutes(quests),         { prefix: '/quests' })
  await app.register(makeEntityRoutes(consumables),    { prefix: '/consumables' })
  await app.register(makeEntityRoutes(equipment),      { prefix: '/equipment' })
  await app.register(makeEntityRoutes(materials),      { prefix: '/materials' })
}

export default gameDataRoutes
