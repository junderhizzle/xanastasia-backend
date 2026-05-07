import { pgTable, varchar, text, jsonb, timestamp } from 'drizzle-orm/pg-core'

export type AssetType = 'item_icon' | 'item_image' | 'class_sprite' | 'class_portrait' | 'enemy'
  | 'town' | 'dungeon' | 'background'

export const assets = pgTable('assets', {
  id:        varchar('id', { length: 128 }).primaryKey(),
  type:      varchar('type', { length: 32 }).notNull().$type<AssetType>(),
  tags:      jsonb('tags').notNull().default([]).$type<string[]>(),
  prompt:    text('prompt'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})
