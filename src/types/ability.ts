import type { StatKey, ResistKey } from './save'

// ─── Scope ────────────────────────────────────────────────────────────────────
// Controls who can use this ability and how the admin UI filters it.
// 'player'  — designed for player classes; rhythm fields apply; only shown in
//             class ability assignment
// 'enemy'   — designed for enemy AI; rhythm fields are ignored by the engine;
//             only shown in enemy ability assignment
// 'any'     — usable by both (e.g. a shared "Basic Attack", or a Blue Mage
//             situation where a player learns an enemy ability)
//
// TARGETING PERSPECTIVE: TargetType values are always resolved from the acting
// unit's point of view. When an enemy uses 'single_enemy', the engine resolves
// that as a player-party member, not a fellow enemy. 'single_ally' from an
// enemy resolves to another enemy in the same encounter group.

export type AbilityScope = 'player' | 'enemy' | 'any'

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

export type DamageType = 'sharp' | 'blunt' | 'pierce' | 'holy' | 'unholy' | 'poison' | 'fire' | 'ice'

// 'weapon' is a meta-type used only in ability effect definitions.
// The engine resolves it to the acting character's equipped weapon damageType before resistance lookup.
// Unarmed fallback (no weapon equipped): 'blunt' — to be implemented in the game client.
export type ResolvableDamageType = DamageType | 'weapon'

// ─── Effects ──────────────────────────────────────────────────────────────────
// formula: expression string evaluated by the game engine (e.g. "brawn * 2 + 10")
// Valid variables: vitality, brawn, arcana, piety, cunning, speed, primaryStat

export type AbilityEffect =
  | { kind: 'damage';        formula: string; damageType: ResolvableDamageType }
  | { kind: 'heal';          formula: string }
  | { kind: 'restore_ap';    formula: string }
  | { kind: 'apply_affect';  affectId: string; duration: number | null }
  | { kind: 'remove_affect'; affectId: string }

// ─── Active ability ───────────────────────────────────────────────────────────

export type RhythmSpeed = 'slow' | 'medium' | 'fast'

export interface ActiveAbility {
  type: 'active'
  scope: AbilityScope
  apCost: number
  target: TargetType
  /** Number of hit zones on the Trial of Fate dial (1–5). Ignored for enemy-scoped abilities. */
  rhythmNodes: 1 | 2 | 3 | 4 | 5
  /** Speed of the Trial of Fate dial. Ignored for enemy-scoped abilities. */
  rhythmSpeed: RhythmSpeed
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
  scope: AbilityScope
  /** Permanent stat and resist bonuses applied while ability is known */
  modifiers: PassiveModifier[]
  /** Trigger-based reactions resolved via TrialOfFate */
  reactives: ReactivePassive[]
}

// ─── AbilityDef ───────────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the abilities table.
// Read-only during gameplay; editable via admin console.

export type AbilityDef = ActiveAbility | PassiveAbility
