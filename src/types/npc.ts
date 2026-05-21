// ─── NPC types ────────────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the npcs table.

export interface CraftableEntry {
  /** consumableId or gemId */
  id: string
  /** Quest that must be completed before this recipe is visible. null = always available. */
  requiredQuestId: string | null
}

export interface NpcDef {
  portraitId: string | null
  greeting: string
  /** Quest IDs this NPC offers to the player */
  questIds: string[]
  /** Consumable items craftable at this NPC (recipe cost is on the item) */
  craftableItems: CraftableEntry[]
  /** Gems socketable at this NPC (recipe cost is on the gem) */
  craftableGems: CraftableEntry[]
}
