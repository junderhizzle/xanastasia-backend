import type { StatKey, Statistics, Resistances } from './save'

// ─── Class progression ────────────────────────────────────────────────────────

export interface ClassAbility {
  abilityId: string
  unlockLevel: number
}

// ─── Shared class fields ──────────────────────────────────────────────────────

interface ClassDefBase {
  primaryStat: StatKey
  spriteId: string | null
  portraitId: string | null
  /** Flat stat bonuses applied each level-up within this tier */
  statGrowth: Partial<Record<StatKey, number>>
  abilities: ClassAbility[]
}

// ─── Tier 1 (base class, levels 1–33) ────────────────────────────────────────

export interface Tier1ClassDef extends ClassDefBase {
  tier: 1
  parentClassId: null
  baseStatistics: Statistics
  baseResistances: Resistances
}

// ─── Tier 2/3 (promoted class, levels 34–66 / 67–99) ─────────────────────────
// baseStatistics / baseResistances do not apply — the character's stats are
// carried forward from Tier 1. Instead, promoted classes grant one-time
// additive bonuses immediately on promotion.

export interface PromotedClassDef extends ClassDefBase {
  tier: 2 | 3
  parentClassId: string   // required — promoted classes always have a parent
  /** One-time additive stat bonuses applied at the moment of promotion */
  promotionStats: Partial<Statistics>
  /** One-time additive resistance bonuses applied at the moment of promotion */
  promotionResistances: Partial<Resistances>
}

// ─── ClassDef ─────────────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the classes table.
// Read-only during gameplay; editable via admin console.

export type ClassDef = Tier1ClassDef | PromotedClassDef
