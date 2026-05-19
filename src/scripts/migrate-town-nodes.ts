/**
 * One-time migration: cleans up town node `data` JSONB to match the new TownNodeDef shape.
 *
 * Changes applied to every row where data->>'nodeType' = 'town':
 *   - Remove: imageId, craftableConsumables, craftableGems, questIds (stale pre-NPC-refactor fields)
 *   - Ensure: description (string, default '') and npcIds (string[], default []) are present
 *
 * Dungeon nodes are not touched.
 * Safe to re-run — rows already in the correct shape are left unchanged (logged as skipped).
 */

import 'dotenv/config'
import postgres from 'postgres'

const DATABASE_URL = process.env['DATABASE_URL']
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set')
  process.exit(1)
}

const sql = postgres(DATABASE_URL)

const STALE_FIELDS = ['imageId', 'craftableConsumables', 'craftableGems', 'questIds']

const rows = await sql`SELECT id, name, data FROM overworld_nodes WHERE data->>'nodeType' = 'town'`

console.log(`\nFound ${rows.length} town node(s)\n`)

let updated = 0, skipped = 0

for (const row of rows) {
  const d = row.data as Record<string, unknown>

  const hasStale   = STALE_FIELDS.some(f => f in d)
  const missingNew = !('description' in d) || !('npcIds' in d)

  if (!hasStale && !missingNew) {
    console.log(`  ${row.id} (${row.name}): already clean, skipping`)
    skipped++
    continue
  }

  const cleaned: Record<string, unknown> = { ...d }
  for (const f of STALE_FIELDS) delete cleaned[f]
  if (!('description' in cleaned)) cleaned['description'] = ''
  if (!('npcIds' in cleaned))      cleaned['npcIds']      = []

  await sql`UPDATE overworld_nodes SET data = ${JSON.stringify(cleaned)}::jsonb WHERE id = ${row.id}`

  const removed = STALE_FIELDS.filter(f => f in d)
  console.log(`  ${row.id} (${row.name}): updated${removed.length ? ` (removed: ${removed.join(', ')})` : ''}`)
  updated++
}

console.log(`\n── Done ───────────────────────────────────────────`)
console.log(`updated=${updated}  skipped=${skipped}`)

await sql.end()
