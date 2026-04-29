import type { EquipmentSlot } from './save'
import type { PassiveModifier } from './ability'

// ─── Rarity ───────────────────────────────────────────────────────────────────

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythical'

// ─── Equipment ────────────────────────────────────────────────────────────────

export interface EquipmentDef {
  type: 'equipment'
  iconId: string | null
  imageId: string | null
  rarity: ItemRarity
  slot: EquipmentSlot
  /** Number of gem enhancement slots on this item */
  enhancementSlots: number
  modifiers: PassiveModifier[]
  /** Unique ability IDs granted while this item is equipped; bypasses class progression */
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
  iconId: string | null
  imageId: string | null
  rarity: ItemRarity
  /** 1–2 effects (restore HP, restore AP, or both) */
  effects: ConsumableEffect[]
}

// ─── Quest item ───────────────────────────────────────────────────────────────
// Cannot be destroyed by players. Consumed only by game events (e.g. class promotion).
// id and name from the DB record are sufficient — no additional data payload.

export interface QuestItemDef {
  type: 'quest'
  iconId: string | null
  imageId: string | null
}

// ─── ItemDef ──────────────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the items table.
// Discriminated on `type`. Read-only during gameplay; editable via admin console.

export type ItemDef = EquipmentDef | ConsumableDef | QuestItemDef
