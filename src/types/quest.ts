// ─── Quest types ──────────────────────────────────────────────────────────────
// Shape stored in the `data` jsonb column of the quests table.

export type QuestItemKind = 'consumable' | 'equipment' | 'material' | 'quest_item'

export type QuestObjective =
  | { id: string; kind: 'kill';            enemyId: string;                             count: number; label: string }
  | { id: string; kind: 'collect_item';    itemKind: QuestItemKind; itemId: string;     count: number; label: string }
  | { id: string; kind: 'dungeon_cleared'; dungeonId: string;                                          label: string }

export type QuestReward =
  | { kind: 'item';   itemKind: QuestItemKind; itemId: string; quantity: number }
  | { kind: 'xp';     amount: number }
  | { kind: 'unlock'; description: string }

export interface QuestDef {
  /** NPC that gives and completes this quest */
  giverNpcId: string
  description: string
  objectives: QuestObjective[]
  rewards: QuestReward[]
  /** Quest IDs that must be completed before this quest becomes available */
  prerequisiteQuestIds: string[]
  completionDialogue: string
}
