// ─── Stat & Resist key literals ──────────────────────────────────────────────
// Keep in sync with xanastasia/src/constants/StatKeys.ts

export type StatKey = 'vitality' | 'brawn' | 'arcana' | 'piety' | 'cunning' | 'speed'
export type ResistKey = 'resist_sharp' | 'resist_blunt' | 'resist_holy' | 'resist_unholy' | 'resist_poison' | 'resist_fire' | 'resist_ice'
export type EquipmentSlot = 'head' | 'necklace' | 'cloak' | 'arms' | 'hands' | 'body' | 'waist' | 'legs' | 'feet' | 'weapon'

// ─── Statistics & Resistances ────────────────────────────────────────────────

export type Statistics = Record<StatKey, number>
export type Resistances = Record<ResistKey, number>

// ─── Affects ─────────────────────────────────────────────────────────────────

export interface AffectState {
  /** References an affect definition in game data config */
  affectId: string
  /** Turns remaining. null = persists until explicitly cleared */
  remainingTurns: number | null
}

// ─── Inventory ───────────────────────────────────────────────────────────────

export interface EquipmentEntry {
  itemId: string
  /**
   * Gem IDs socketed into each enhancement slot. null = slot is empty.
   * Length must equal the item definition's enhancementSlots value.
   * Initialize as Array(enhancementSlots).fill(null) when equipping.
   */
  socketedGemIds: (string | null)[]
}

// ─── Character ───────────────────────────────────────────────────────────────

export interface CharacterState {
  name: string
  /** ID of the character's current class from game data config */
  classId: string
  level: number
  xp: number
  currentHp: number
  currentAp: number
  statistics: Statistics
  /** Equipped gear in each slot. null = slot is empty */
  equippedItems: Record<EquipmentSlot, EquipmentEntry | null>
  activeAffects: AffectState[]
  /** Ability IDs known by this character, referencing game data ability definitions */
  abilityIds: string[]
}

export interface MaterialEntry {
  materialId: string
  quantity: number  // 1 – 999
}

export interface ConsumableEntry {
  itemId: string
  quantity: number // 1 – 99
}

export interface InventoryState {
  /** Unequipped gear. Max 99 entries */
  equipment: EquipmentEntry[]
  /** Stackable crafting materials */
  materials: MaterialEntry[]
  /** Consumable items. Max 10 slots */
  consumables: ConsumableEntry[]
  /** Key/quest items. Unlimited */
  questItems: string[]
}

export const INVENTORY_LIMITS = {
  EQUIPMENT: 99,
  MATERIAL_STACK: 999,
  CONSUMABLE_SLOTS: 10,
  CONSUMABLE_STACK: 99,
} as const

// ─── Overworld ───────────────────────────────────────────────────────────────

export interface OverworldState {
  currentNodeId: string
  unlockedNodeIds: string[]
  clearedDungeonIds: string[]
  /** Set when the party is inside a dungeon. null = party is on the overworld */
  activeDungeonId: string | null
}

// ─── Quests ──────────────────────────────────────────────────────────────────

export interface ActiveQuest {
  questId: string
  /** Keyed by objective ID, value is current progress count */
  objectives: Record<string, number>
}

export interface QuestState {
  activeQuests: ActiveQuest[]
  completedQuestIds: string[]
  /** Reserved for future use — quests cannot currently be failed in prototype */
  failedQuestIds: string[]
}

// ─── Save Payload (full shape sent to / received from the API) ───────────────

export interface SaveMetadata {
  leaderName: string
  leaderClass: string
  playtimeSeconds: number
  savedAt: string // ISO 8601
}

export interface SaveData {
  party: CharacterState[]       // always 3 characters
  inventory: InventoryState
  overworld: OverworldState
  quests: QuestState
}

export interface SavePayload {
  slot: 1 | 2 | 3
  metadata: SaveMetadata
  data: SaveData
}

export interface SaveSlotSummary {
  slot: 1 | 2 | 3
  empty: true
}

export interface SaveSlotOccupied {
  slot: 1 | 2 | 3
  empty: false
  leaderName: string
  leaderClass: string
  playtimeSeconds: number
  savedAt: string
}

export type SaveSlot = SaveSlotSummary | SaveSlotOccupied
