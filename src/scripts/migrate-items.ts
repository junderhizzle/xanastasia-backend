/**
 * One-time migration: moves rows from the legacy `items` table into their
 * dedicated tables, transforming the data shape along the way.
 *
 *   equipment  → equipment table  (new EquipmentDef schema)
 *   material   → materials table  (new MaterialDef schema)
 *   consumable → consumables table (new ConsumableDef schema)
 *   quest      → stays in items   (QuestItemDef, no change)
 *
 * Safe to re-run — each insert skips rows whose ID already exists in the
 * target table. Migrated rows are deleted from `items` after insertion.
 *
 * Data shape transformations:
 *   EquipmentDef:
 *     modifiers: PassiveModifier[]  → statBonuses / resistanceBonuses dicts
 *     abilityIds: string[]          → grantedAbilityId (first entry; warns if multiple)
 *     rarity: 'common'              → 'COMMON'
 *     description                   → loreText
 *     iconId / imageId / enhancementSlots / type  → dropped
 *     DamageModifiers               → dropped (no equivalent in new schema)
 *
 *   MaterialDef:
 *     description → loreText
 *     imageId     → kept
 *     iconId / type → dropped
 *
 *   ConsumableDef:
 *     description / materialCost → kept
 *     loreText: null added
 *     effects / iconId / imageId / rarity / type → dropped
 */

import 'dotenv/config'
import postgres from 'postgres'

const DATABASE_URL = process.env['DATABASE_URL']
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set')
  process.exit(1)
}

const sql = postgres(DATABASE_URL)

// ─── Equipment ───────────────────────────────────────────────────────────────

async function migrateEquipment() {
  const rows = await sql`
    SELECT id, name, active, created_at, updated_at, data
    FROM items
    WHERE data->>'type' = 'equipment'
  `
  let inserted = 0, skipped = 0, warnings = 0

  for (const row of rows) {
    const d = row.data as Record<string, unknown>

    // Check if already migrated
    const existing = await sql`SELECT id FROM equipment WHERE id = ${row.id}`
    if (existing.length > 0) {
      console.log(`  equipment ${row.id}: already in target table, skipping`)
      skipped++
      continue
    }

    // Split modifiers into statBonuses and resistanceBonuses
    const statBonuses:       Record<string, number> = {}
    const resistanceBonuses: Record<string, number> = {}

    for (const mod of (d['modifiers'] as Record<string, unknown>[] ?? [])) {
      if ('stat' in mod) {
        const k = mod['stat'] as string
        statBonuses[k] = ((statBonuses[k] ?? 0) as number) + (mod['value'] as number)
      } else if ('resist' in mod) {
        const k = mod['resist'] as string
        resistanceBonuses[k] = ((resistanceBonuses[k] ?? 0) as number) + (mod['value'] as number)
      } else if ('damage' in mod) {
        console.warn(`  ⚠  equipment ${row.id}: DamageModifier dropped (no equivalent in new schema)`)
        warnings++
      }
    }

    const abilityIds = (d['abilityIds'] as string[] ?? [])
    if (abilityIds.length > 1) {
      console.warn(`  ⚠  equipment ${row.id}: had ${abilityIds.length} abilityIds — only first kept as grantedAbilityId`)
      warnings++
    }

    const newData = {
      slot:               d['slot'],
      rarity:             String(d['rarity'] ?? 'COMMON').toUpperCase(),
      statBonuses,
      resistanceBonuses,
      damageType:         (d['damageType'] as string | undefined) ?? null,
      trialMod:           null,
      grantedAbilityId:   abilityIds[0] ?? null,
      loreText:           (d['description'] as string | undefined) || null,
    }

    await sql`
      INSERT INTO equipment (id, name, data, active, created_at, updated_at)
      VALUES (
        ${row.id}, ${row.name}, ${JSON.stringify(newData)}::jsonb,
        ${row.active}, ${row.created_at}, ${row.updated_at}
      )
    `
    await sql`DELETE FROM items WHERE id = ${row.id}`
    console.log(`  equipment ${row.id} (${row.name}): migrated`)
    inserted++
  }

  console.log(`  equipment: inserted=${inserted}  skipped=${skipped}  warnings=${warnings}`)
}

// ─── Materials ───────────────────────────────────────────────────────────────

async function migrateMaterials() {
  const rows = await sql`
    SELECT id, name, active, created_at, updated_at, data
    FROM items
    WHERE data->>'type' = 'material'
  `
  let inserted = 0, skipped = 0

  for (const row of rows) {
    const d = row.data as Record<string, unknown>

    const existing = await sql`SELECT id FROM materials WHERE id = ${row.id}`
    if (existing.length > 0) {
      console.log(`  material ${row.id}: already in target table, skipping`)
      skipped++
      continue
    }

    const newData = {
      loreText: (d['description'] as string | undefined) || null,
      imageId:  (d['imageId']    as string | undefined) ?? null,
    }

    await sql`
      INSERT INTO materials (id, name, data, active, created_at, updated_at)
      VALUES (
        ${row.id}, ${row.name}, ${JSON.stringify(newData)}::jsonb,
        ${row.active}, ${row.created_at}, ${row.updated_at}
      )
    `
    await sql`DELETE FROM items WHERE id = ${row.id}`
    console.log(`  material ${row.id} (${row.name}): migrated`)
    inserted++
  }

  console.log(`  materials: inserted=${inserted}  skipped=${skipped}`)
}

// ─── Consumables ─────────────────────────────────────────────────────────────

async function migrateConsumables() {
  const rows = await sql`
    SELECT id, name, active, created_at, updated_at, data
    FROM items
    WHERE data->>'type' = 'consumable'
  `
  let inserted = 0, skipped = 0

  for (const row of rows) {
    const d = row.data as Record<string, unknown>

    const existing = await sql`SELECT id FROM consumables WHERE id = ${row.id}`
    if (existing.length > 0) {
      console.log(`  consumable ${row.id}: already in consumables table, skipping`)
      skipped++
      continue
    }

    const newData = {
      description:  d['description'] ?? '',
      materialCost: d['materialCost'] ?? { materialId: '', quantity: 1 },
      loreText:     null,
    }

    await sql`
      INSERT INTO consumables (id, name, data, active, created_at, updated_at)
      VALUES (
        ${row.id}, ${row.name}, ${JSON.stringify(newData)}::jsonb,
        ${row.active}, ${row.created_at}, ${row.updated_at}
      )
    `
    await sql`DELETE FROM items WHERE id = ${row.id}`
    console.log(`  consumable ${row.id} (${row.name}): migrated`)
    inserted++
  }

  console.log(`  consumables: inserted=${inserted}  skipped=${skipped}`)
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const total = await sql`SELECT COUNT(*) FROM items`
console.log(`\nFound ${total[0]?.count ?? 0} rows in items table`)

console.log('\n── Equipment ──────────────────────────────────────')
await migrateEquipment()

console.log('\n── Materials ──────────────────────────────────────')
await migrateMaterials()

console.log('\n── Consumables ────────────────────────────────────')
await migrateConsumables()

const remaining = await sql`SELECT COUNT(*) FROM items`
console.log(`\n── Done ───────────────────────────────────────────`)
console.log(`${remaining[0]?.count ?? 0} rows remain in items (quest items)`)

await sql.end()
