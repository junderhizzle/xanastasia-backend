import { pgTable, varchar, jsonb, boolean, timestamp } from 'drizzle-orm/pg-core'

const gameDataColumns = {
  id: varchar('id', { length: 64 }).primaryKey(),
  name: varchar('name', { length: 128 }).notNull(),
  data: jsonb('data').notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}

export const enemies = pgTable('enemies', gameDataColumns)
export const abilities = pgTable('abilities', gameDataColumns)
export const affects = pgTable('affects', gameDataColumns)
export const items = pgTable('items', gameDataColumns)
export const classes = pgTable('classes', gameDataColumns)
export const gems = pgTable('gems', gameDataColumns)
export const dungeons = pgTable('dungeons', gameDataColumns)
export const overworldNodes = pgTable('overworld_nodes', gameDataColumns)
export const overworldMaps = pgTable('overworld_maps', gameDataColumns)
export const npcs = pgTable('npcs', gameDataColumns)
export const quests = pgTable('quests', gameDataColumns)
export const consumables = pgTable('consumables', gameDataColumns)
export const equipment = pgTable('equipment', gameDataColumns)
export const materials = pgTable('materials', gameDataColumns)
