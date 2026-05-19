import type { Statistics, Resistances } from './save'

// ─── BehaviorRole ─────────────────────────────────────────────────────────────
// Controls battle AI priority for targeting and ability selection.
// The engine will implement full heuristics later; these values define intent.
//
// TARGETING NOTE: ability TargetType values ('single_enemy', 'all_enemies', etc.)
// are always resolved from the *acting unit's* perspective. When an enemy uses an
// ability targeting 'single_enemy', the engine must resolve that as a player-party
// member — never a fellow enemy. Likewise 'single_ally' resolves to another enemy
// in the same encounter group.

export type BehaviorRole =
  | 'support'    // Favors healing and buff abilities targeting allies.
                 // Always prioritizes healing any ally below 50% HP.
  | 'striker'    // Favors sharp and blunt damage abilities.
                 // Will heal self (only) when own HP drops below 50%.
  | 'assassin'  // Favors poison and sharp damage abilities.
                 // Focuses on the weakest player character by remaining HP.
  | 'disruptor'  // Favors debuff/modifier abilities that target player characters,
                 // especially abilities with TrialOfFate effects.
  | 'nuker'      // Favors ice and fire damage abilities.
                 // Prefers the highest AP-cost ability available each turn.

export const BEHAVIOR_ROLE_DESCRIPTIONS: Record<BehaviorRole, string> = {
  support:   'Heals and buffs allies. Always heals any ally below 50% HP first.',
  striker:   'Sharp and blunt damage focus. Heals self only when below 50% HP.',
  assassin:  'Poison and sharp damage focus. Targets the weakest party member by HP.',
  disruptor: 'Applies debuffs and TrialOfFate modifiers to party members.',
  nuker:     'Ice and fire damage focus. Prefers highest AP-cost abilities first.',
}

// ─── EnemyDef ─────────────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the enemies table.
// Read-only during gameplay; editable via admin console.

export type DropEntry =
  | { type: 'material';  materialId: string;  quantity: number; chance: number }
  | { type: 'equipment'; equipmentId: string;                   chance: number }

export interface EnemyDef {
  imageId: string | null
  level: number
  statistics: Statistics
  resistances: Resistances
  /** Ability IDs this enemy may use, referencing game data ability definitions */
  abilityIds: string[]
  xpReward: number
  /** Controls battle AI targeting and ability-selection priorities */
  behaviorRole: BehaviorRole
  /** Loot table evaluated at end of combat. chance is 0.0–1.0 per entry. */
  drops?: DropEntry[]
}
