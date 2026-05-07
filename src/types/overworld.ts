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
  /** Canvas x position (pixels, relative to 1280×720 game canvas) */
  x: number
  /** Canvas y position (pixels, relative to 1280×720 game canvas) */
  y: number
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
  /** Asset ID for the node's overworld map image (32×32 display) */
  imageId: string | null
}

export interface TownNodeDef extends OverworldNodeBase {
  nodeType: 'town'
  /** Item IDs of consumables that can be crafted at this town's Crafting Station */
  craftableConsumables: string[]
  /** Gem IDs that can be socketed at this town's Crafting Station */
  craftableGems: string[]
  /** Asset ID for the node's overworld map image (64×64 display) */
  imageId: string | null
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
  /** The node ID where the player begins a new game on this map */
  startNodeId: string
  edges: OverworldEdge[]
  /** Asset ID for the map's background image (1280×720 display) */
  backgroundId: string | null
}
