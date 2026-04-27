import { pgTable, uuid, varchar, integer, jsonb, timestamp, unique } from 'drizzle-orm/pg-core'
import { accounts } from './accounts'

export const saves = pgTable('saves', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }),
  slot: integer('slot').notNull(),
  leaderName: varchar('leader_name', { length: 64 }).notNull(),
  leaderClass: varchar('leader_class', { length: 64 }).notNull(),
  playtimeSeconds: integer('playtime_seconds').notNull().default(0),
  data: jsonb('data').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => [
  unique().on(table.accountId, table.slot),
])
