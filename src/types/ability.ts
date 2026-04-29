import type { StatKey, ResistKey } from './save'

// ─── Targeting ────────────────────────────────────────────────────────────────

export type TargetType =
  | 'self'
  | 'single_ally'
  | 'all_allies'
  | 'single_enemy'
  | 'all_enemies'
  | 'all'

// ─── Damage types ─────────────────────────────────────────────────────────────
// Keep in sync with ResistKey in save.ts (strips 'resist_' prefix)

export type DamageType = 'sharp' | 'blunt' | 'holy' | 'unholy' | 'poison' | 'fire' | 'ice'

// ─── Effects ──────────────────────────────────────────────────────────────────
// formula: expression string evaluated by the game engine (e.g. "brawn * 2 + 10")

export type AbilityEffect =
  | { kind: 'damage';        formula: string; damageType: DamageType }
  | { kind: 'heal';          formula: string }
  | { kind: 'restore_ap';    formula: string }
  | { kind: 'apply_affect';  affectId: string; duration: number | null }
  | { kind: 'remove_affect'; affectId: string }

// ─── Active ability ───────────────────────────────────────────────────────────

export interface ActiveAbility {
  type: 'active'
  apCost: number
  target: TargetType
  effects: AbilityEffect[]
}

// ─── Passive ability ──────────────────────────────────────────────────────────

export interface StatModifier {
  stat: StatKey
  /** Flat additive bonus to the stat value */
  value: number
}

export interface ResistModifier {
  resist: ResistKey
  /** Additive percentage points (e.g., +10 on 50% resist = 60%, not 55%) */
  value: number
}

export interface DamageModifier {
  damage: DamageType
  /** Additive percentage bonus to outgoing damage of this type (e.g., 5 = +5%) */
  value: number
}

export type PassiveModifier = StatModifier | ResistModifier | DamageModifier

// Trigger events for reactive passives
export type TriggerEvent =
  | 'on_take_damage'
  | 'on_deal_damage'
  | 'on_heal'
  | 'on_ally_ko'
  | 'on_ko'

export interface TrialOfFate {
  /** Probability of success: 0.0 – 1.0 */
  chance: number
  onSuccess: AbilityEffect[]
  /** Optional effects applied when the trial fails */
  onFailure?: AbilityEffect[]
}

export interface ReactivePassive {
  trigger: TriggerEvent
  trial: TrialOfFate
}

export interface PassiveAbility {
  type: 'passive'
  /** Permanent stat and resist bonuses applied while ability is known */
  modifiers: PassiveModifier[]
  /** Trigger-based reactions resolved via TrialOfFate */
  reactives: ReactivePassive[]
}

// ─── AbilityDef ───────────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the abilities table.
// Read-only during gameplay; editable via admin console.

export type AbilityDef = ActiveAbility | PassiveAbility
