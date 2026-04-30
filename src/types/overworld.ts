// ─── Overworld node types ─────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the overworld_nodes table.
// Keep in sync with xanastasia/src/types/overworld.ts

// ─── Unlock conditions ───────────────────────────────────────────────────────

export type UnlockCondition =
  | { type: 'dungeon_cleared';  dungeonId: string }
  | { type: 'quest_complete';   questId: string }
  | { type: 'quest_available';  questId: string }

// ─── OverworldNodeDef ────────────────────────────────────────────────────────

export type OverworldNodeType = 'dungeon' | 'town' | 'hidden'

export interface OverworldNodeDef {
  nodeType: OverworldNodeType
  /** Hidden nodes are invisible until all unlockConditions are satisfied */
  hidden: boolean
  unlockConditions: UnlockCondition[]
  /** Displayed in a modal when the node first becomes visible */
  unlockMessage: string | null
  /** Set when nodeType === 'dungeon'; null otherwise */
  dungeonId: string | null
}

// ─── OverworldMapDef ─────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the overworld_maps table.
// A single record owns the full graph topology. Edges are undirected.
// Keep in sync with xanastasia/src/types/overworld.ts

export interface OverworldEdge {
  from: string
  to: string
}

export interface OverworldMapDef {
  edges: OverworldEdge[]
}
