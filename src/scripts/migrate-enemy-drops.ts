/**
 * One-time migration: normalises the `drops` array in each enemy's `data` JSONB
 * column to the discriminated DropEntry union shape.
 *
 * Old shape (flat material-only):
 *   { materialId: string; quantity: number; chance: number }
 *
 * New shape (discriminated):
 *   { type: 'material';  materialId: string;  quantity: number; chance: number }
 *   { type: 'equipment'; equipmentId: string;                   chance: number }
 *
 * Safe to re-run — entries that already have a `type` field are left unchanged.
 * Enemies with no drops array are skipped.
 */

import 'dotenv/config'
import postgres from 'postgres'

const DATABASE_URL = process.env['DATABASE_URL']
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set')
  process.exit(1)
}

const sql = postgres(DATABASE_URL)

const rows = await sql`SELECT id, name, data FROM enemies WHERE data ? 'drops'`

console.log(`\nFound ${rows.length} enemies with a drops array\n`)

let updated = 0, skipped = 0

for (const row of rows) {
  const drops = (row.data as Record<string, unknown>)['drops'] as Record<string, unknown>[]
  if (!Array.isArray(drops) || drops.length === 0) { skipped++; continue }

  const alreadyMigrated = drops.every(d => 'type' in d)
  if (alreadyMigrated) {
    console.log(`  ${row.id} (${row.name}): already migrated, skipping`)
    skipped++
    continue
  }

  const migrated = drops.map(d => {
    if ('type' in d) return d
    // Legacy flat material entry — add type discriminant
    return { type: 'material', materialId: d['materialId'] ?? '', quantity: d['quantity'] ?? 1, chance: d['chance'] ?? 0 }
  })

  const newData = { ...(row.data as object), drops: migrated }

  await sql`UPDATE enemies SET data = ${JSON.stringify(newData)}::jsonb WHERE id = ${row.id}`
  console.log(`  ${row.id} (${row.name}): migrated ${drops.length} drop(s)`)
  updated++
}

console.log(`\n── Done ───────────────────────────────────────────`)
console.log(`updated=${updated}  skipped=${skipped}`)

await sql.end()
