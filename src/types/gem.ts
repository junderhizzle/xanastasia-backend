import type { EquipmentSlot } from './save'
import type { PassiveModifier, DamageType } from './ability'

// ─── Gem color palette ────────────────────────────────────────────────────────
// Aligned with DamageType + HP/AP UI colors

export type GemColor = DamageType | 'hp' | 'ap'

// ─── GemDef ───────────────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the gems table.
// Not inventory items — gems have no drop table and cannot be held by players.
// Socketed into equipment enhancement slots via the crafting system.

export interface GemDef {
  color: GemColor
  /** Stat, resist, or damage modifier applied while this gem is socketed */
  modifier: PassiveModifier
  materialCost: {
    materialId: string
    quantity: number
  }
  /** Equipment slot types this gem may be socketed into */
  equipmentSlots: EquipmentSlot[]
  /** Optional ability granted while socketed. Has an AP cost; bypasses class assignment */
  abilityId?: string | null
}
