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
  /** When true, the node becomes non-interactive once its dungeon is in clearedDungeonIds */
  oneTimeOnly: boolean
  /** R2 asset ID for the node's map icon. null = not yet assigned; render a placeholder. */
  imageId: string | null
}

export interface TownNodeDef extends OverworldNodeBase {
  nodeType: 'town'
  /** Flavour text shown in the town header */
  description: string
  npcIds: string[]
  /** R2 asset ID for the town's map icon (128×128 stored). null = not yet assigned. */
  imageId: string | null
}

export type OverworldNodeType = 'dungeon' | 'town'
export type OverworldNodeDef  = DungeonNodeDef | TownNodeDef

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
  /** 1 = first map, always unlocked. Higher values unlock when the previous map's terminal dungeon is cleared. */
  order: number
  /** Node ID of the final boss dungeon on this map; clearing it unlocks the next map */
  terminalNodeId: string
  /** Shown in a modal the first time this map becomes accessible */
  welcomeMessage: string
  /** R2 asset ID for the full-canvas background (1280×720 display). null = use fallback color. */
  backgroundId: string | null
}
