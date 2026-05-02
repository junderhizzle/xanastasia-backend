// ─── Overworld node types ─────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the overworld_nodes table.
// Keep in sync with xanastasia/src/types/overworld.ts

// ─── Unlock conditions ───────────────────────────────────────────────────────

export type UnlockCondition =
  | { type: 'dungeon_cleared';  dungeonId: string }
  | { type: 'quest_complete';   questId: string }
  | { type: 'quest_available';  questId: string }

// ─── Shared base ─────────────────────────────────────────────────────────────

interface OverworldNodeBase {
  /** When true, the node is invisible on the map until all unlockConditions are satisfied */
  hidden: boolean
  unlockConditions: UnlockCondition[]
  /** Displayed in a modal when the node first becomes visible */
  unlockMessage: string | null
}

// ─── OverworldNodeDef ────────────────────────────────────────────────────────

export interface DungeonNodeDef extends OverworldNodeBase {
  nodeType: 'dungeon'
  dungeonId: string
}

export interface TownNodeDef extends OverworldNodeBase {
  nodeType: 'town'
  /** Item IDs of consumables that can be crafted at this town's Crafting Station */
  craftableConsumables: string[]
  /** Gem IDs that can be socketed at this town's Crafting Station */
  craftableGems: string[]
}

export type OverworldNodeDef = DungeonNodeDef | TownNodeDef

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
