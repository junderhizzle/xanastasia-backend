import type { StatKey, ResistKey } from './save'

export type EquipmentSlot = 'head' | 'necklace' | 'cloak' | 'arms' | 'hands' | 'body' | 'waist' | 'legs' | 'feet' | 'weapon'
export type EquipmentRarity = 'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHICAL'

export interface TrialMod {
  rhythmNodesBonus?:   number
  hitWindowBonus?:     number
  perfectWindowBonus?: number
  speedMultiplier?:    number
  /** WheelEffectType override; weapons should avoid this */
  override?:           string
}

/** Shape stored in the `data` jsonb column of the equipment table. */
export interface EquipmentDef {
  slot:               EquipmentSlot
  rarity:             EquipmentRarity
  /** ClassId; non-affinity characters receive 50% of bonuses. Omit for universal gear. */
  classAffinity?:     string
  statBonuses:        Partial<Record<StatKey, number>>
  resistanceBonuses:  Partial<Record<ResistKey, number>>
  /** DamageType for basic attacks; null for non-weapon slots. */
  damageType:         string | null
  trialMod:           TrialMod | null
  grantedAbilityId:   string | null
  loreText:           string | null
  imageId:            string | null
}
