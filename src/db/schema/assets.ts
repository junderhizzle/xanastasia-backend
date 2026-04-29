import { pgTable, varchar, text, jsonb, timestamp } from 'drizzle-orm/pg-core'

export type AssetType = 'item_icon' | 'item_image' | 'class_sprite' | 'class_portrait' | 'enemy'

export const assets = pgTable('assets', {
  id:        varchar('id', { length: 128 }).primaryKey(),
  type:      varchar('type', { length: 32 }).notNull().$type<AssetType>(),
  r2Key:     varchar('r2_key', { length: 512 }).notNull(),
  url:       varchar('url', { length: 1024 }).notNull(),
  tags:      jsonb('tags').notNull().default([]).$type<string[]>(),
  prompt:    text('prompt'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})
