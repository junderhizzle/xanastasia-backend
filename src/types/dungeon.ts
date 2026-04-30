// ─── Dungeon types ────────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the dungeons table.
// Keep in sync with xanastasia/src/types/dungeon.ts

import type { WheelEffectType } from './wheel-effect'

// ─── Nodes ───────────────────────────────────────────────────────────────────

export type DungeonNode =
  | { type: 'combat';       enemies: string[] }                                           // max 3 enemy IDs
  | { type: 'boss';         enemies: string[]; partyRecovery: boolean; entranceMessage: string }
  | { type: 'narrative';    message: string }
  | { type: 'loot';         itemId: string; message?: string }
  | { type: 'trap';         hpDamagePct: number; apDamagePct: number; message?: string }  // % of current values
  | { type: 'recovery';     hpRecoverPct: number; apRecoverPct: number; message?: string }
  | { type: 'wheel_effect'; effect: WheelEffectType; message?: string }                   // persists to dungeon end

// ─── DungeonDef ──────────────────────────────────────────────────────────────
// Invariant: nodes[nodes.length - 1].type === 'boss'

export interface DungeonDef {
  description: string
  recommendedLevel: number
  isRepeatable: boolean
  nodes: DungeonNode[]
}
