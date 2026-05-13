import type { EquipmentSlot } from './save'
import type { DamageType, PassiveModifier } from './ability'

// ─── Rarity ───────────────────────────────────────────────────────────────────

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythical'

// ─── Equipment ────────────────────────────────────────────────────────────────

export interface EquipmentDef {
  type: 'equipment'
  description: string
  iconId: string | null
  imageId: string | null
  rarity: ItemRarity
  slot: EquipmentSlot
  /**
   * Damage type dealt by this item's basic attack. Only meaningful for slot: 'weapon'.
   * Abilities with damageType: 'weapon' resolve to this value at runtime.
   * Unarmed fallback (no weapon equipped): 'blunt' — to be implemented in the game client.
   */
  damageType?: DamageType
  /** Number of gem enhancement slots on this item */
  enhancementSlots: number
  modifiers: PassiveModifier[]
  /**
   * Ability IDs granted while this item is equipped; bypasses class progression.
   * Only player- or any-scoped abilities should be referenced here.
   * Enemy-scoped abilities are not enforced at write time but will misbehave at runtime.
   */
  abilityIds: string[]
}

// ─── Consumable ───────────────────────────────────────────────────────────────
// Always self-targeted. Destroyed on use.
// formula: expression string evaluated by the game engine (e.g. "arcana * 2 + 20")

export type ConsumableEffect =
  | { kind: 'restore_hp'; formula: string }
  | { kind: 'restore_ap'; formula: string }

export interface ConsumableDef {
  type: 'consumable'
  description: string
  iconId: string | null
  imageId: string | null
  rarity: ItemRarity
  effects: ConsumableEffect[]
  /** Material required to craft this consumable at a town Crafting Station */
  materialCost: {
    materialId: string
    quantity: number
  }
}

// ─── Quest item ───────────────────────────────────────────────────────────────
// Cannot be destroyed by players. Consumed only by game events (e.g. class promotion).

export interface QuestItemDef {
  type: 'quest'
  description: string
  iconId: string | null
  imageId: string | null
}

// ─── Material ─────────────────────────────────────────────────────────────────
// Crafting ingredient dropped by monsters. Not equippable, not consumable in battle.
// All materials share a universal stack cap of INVENTORY_LIMITS.MATERIAL_STACK (999).

export interface MaterialDef {
  type: 'material'
  description: string
  iconId: string | null
  imageId: string | null
}

// ─── ItemDef ──────────────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the items table.
// Discriminated on `type`. Read-only during gameplay; editable via admin console.

export type ItemDef = EquipmentDef | ConsumableDef | QuestItemDef | MaterialDef
