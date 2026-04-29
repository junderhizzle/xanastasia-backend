import type { Statistics, Resistances } from './save'

// ─── EnemyDef ─────────────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the enemies table.
// Read-only during gameplay; editable via admin console.

export interface EnemyDef {
  imageId: string | null
  level: number
  statistics: Statistics
  resistances: Resistances
  /** Ability IDs this enemy may use, referencing game data ability definitions */
  abilityIds: string[]
  xpReward: number
}
