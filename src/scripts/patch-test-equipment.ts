import 'dotenv/config'
import { db } from '../db/index'
import { items } from '../db/schema/game-data'
import { eq } from 'drizzle-orm'

await db.update(items)
  .set({
    data: {
      type: 'equipment',
      description: 'A basic iron sword used for testing.',
      iconId: null,
      imageId: null,
      rarity: 'common',
      slot: 'weapon',
      damageType: 'blunt',
      enhancementSlots: 2,
      modifiers: [
        { stat: 'brawn',         value: 10 },  // StatModifier
        { resist: 'resist_fire', value: 15 },  // ResistModifier
        { damage: 'blunt',       value: 5  },  // DamageModifier
      ],
      abilityIds: [],
    },
    updatedAt: new Date(),
  })
  .where(eq(items.id, 'test_equipment_01'))

console.log('Updated test_equipment_01.')
process.exit(0)
