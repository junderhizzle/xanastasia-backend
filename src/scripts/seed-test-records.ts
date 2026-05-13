import 'dotenv/config'
import { db } from '../db/index'
import { items, npcs } from '../db/schema/game-data'

const itemRecords = [
  {
    id: 'test_equipment_01',
    name: 'TEST Iron Sword',
    active: false,
    data: {
      type: 'equipment',
      description: 'A basic iron sword used for testing.',
      iconId: null, imageId: null,
      rarity: 'common', slot: 'weapon', damageType: 'blunt',
      enhancementSlots: 0, modifiers: [], abilityIds: [],
    },
  },
  {
    id: 'test_consumable_01',
    name: 'TEST Health Potion',
    active: false,
    data: {
      type: 'consumable',
      description: 'Restores a small amount of HP.',
      iconId: null, imageId: null,
      rarity: 'common',
      effects: [{ kind: 'restore_hp', formula: '50' }],
      materialCost: { materialId: 'test_material_01', quantity: 5 },
    },
  },
  {
    id: 'test_quest_item_01',
    name: 'TEST Ancient Relic',
    active: false,
    data: {
      type: 'quest',
      description: 'A mysterious relic needed for a test quest.',
      iconId: null, imageId: null,
    },
  },
  {
    id: 'test_material_01',
    name: 'TEST Iron Ore',
    active: false,
    data: {
      type: 'material',
      description: 'Raw iron ore used in crafting.',
      iconId: null,
    },
  },
]

// NPC variants distinguished by capability profile (role is derived, not stored)
const npcRecords = [
  {
    id: 'test_npc_quest_giver',
    name: 'TEST Quest Giver',
    active: false,
    data: {
      portraitId: null,
      greeting: 'I have tasks that need doing. Will you help?',
      questIds: [],
      craftableItems: [],
      craftableGems: [],
    },
  },
  {
    id: 'test_npc_craftsman',
    name: 'TEST Craftsman',
    active: false,
    data: {
      portraitId: null,
      greeting: 'I can craft items if you bring me the right materials.',
      questIds: [],
      craftableItems: [{ id: 'test_consumable_01', requiredQuestId: null }],
      craftableGems: [],
    },
  },
  {
    id: 'test_npc_merchant',
    name: 'TEST Merchant',
    active: false,
    data: {
      portraitId: null,
      greeting: 'I both craft and give quests. A rare combination.',
      questIds: [],
      craftableItems: [{ id: 'test_consumable_01', requiredQuestId: null }],
      craftableGems: [],
    },
  },
]

for (const record of itemRecords) {
  await db.insert(items).values({ ...record, updatedAt: new Date() }).onConflictDoNothing()
  console.log(`item: ${record.id}`)
}

for (const record of npcRecords) {
  await db.insert(npcs).values({ ...record, updatedAt: new Date() }).onConflictDoNothing()
  console.log(`npc:  ${record.id}`)
}

console.log('Done.')
process.exit(0)
