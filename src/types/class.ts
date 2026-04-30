import type { StatKey, Statistics, Resistances } from './save'

// ─── Class progression ────────────────────────────────────────────────────────

export interface ClassAbility {
  abilityId: string
  unlockLevel: number
}

// ─── ClassDef ─────────────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the classes table.
// Read-only during gameplay; editable via admin console.

export interface ClassDef {
  spriteId: string | null
  portraitId: string | null
  primaryStat: StatKey
  baseStatistics: Statistics
  baseResistances: Resistances
  /** Flat stat bonuses applied each level-up */
  statGrowth: Partial<Record<StatKey, number>>
  abilities: ClassAbility[]
}
