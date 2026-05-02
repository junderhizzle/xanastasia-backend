import 'dotenv/config'
import { db } from '../db/index'
import { abilities } from '../db/schema/game-data'
import type { ActiveAbility } from '../types/ability'

// Demonstrates ResolvableDamageType: 'weapon' resolves to the acting character's
// equipped weapon damageType at runtime. A warrior wielding a blunt weapon deals
// blunt damage; the same ability with a sharp weapon deals sharp damage.
const testStrikeData: ActiveAbility = {
  type: 'active',
  scope: 'player',
  apCost: 3,
  target: 'single_enemy',
  rhythmNodes: 2,
  rhythmSpeed: 'slow',
  effects: [
    { kind: 'damage', formula: 'brawn * 1.5', damageType: 'weapon' },
  ],
}

await db
  .insert(abilities)
  .values({ id: 'test_strike', name: 'Test Strike', data: testStrikeData })
  .onConflictDoNothing()

console.log('Inserted ability: test_strike')
process.exit(0)
