import 'dotenv/config'
import { db } from '../db/index'
import { classes, abilities } from '../db/schema/game-data'
import type { ActiveAbility, PassiveAbility } from '../types/ability'

// ─── Ability data ─────────────────────────────────────────────────────────────

const abilityRows: { id: string; name: string; data: ActiveAbility | PassiveAbility }[] = [
  // ── Rogue base (tier 1, levels 1–32) ────────────────────────────────────────
  {
    id: 'stab',
    name: 'Stab',
    data: {
      type: 'active', scope: 'player', apCost: 2,
      target: 'single_enemy', rhythmNodes: 2, rhythmSpeed: 'medium',
      effects: [{ kind: 'damage', formula: 'cunning * 1.2', damageType: 'pierce' }],
    } satisfies ActiveAbility,
  },
  {
    id: 'cat_footed',
    name: 'Cat-Footed',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ stat: 'speed', value: 5 }],
      reactives: [],
    } satisfies PassiveAbility,
  },
  {
    id: 'envenom',
    name: 'Envenom',
    data: {
      type: 'active', scope: 'player', apCost: 3,
      target: 'single_enemy', rhythmNodes: 2, rhythmSpeed: 'medium',
      effects: [{ kind: 'damage', formula: 'cunning * 1.0', damageType: 'poison' }],
    } satisfies ActiveAbility,
  },
  {
    id: 'venom_affinity',
    name: 'Venom Affinity',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ damage: 'poison', value: 10 }, { resist: 'resist_poison', value: 5 }],
      reactives: [],
    } satisfies PassiveAbility,
  },
  {
    id: 'smoke_screen',
    name: 'Smoke Screen',
    data: {
      type: 'active', scope: 'player', apCost: 4,
      target: 'all_enemies', rhythmNodes: 3, rhythmSpeed: 'slow',
      effects: [{ kind: 'apply_affect', affectId: 'blinded', duration: 2 }],
    } satisfies ActiveAbility,
  },

  // ── Cutthroat / Blade Adept (tier 2, pierce branch) ─────────────────────────
  {
    id: 'blade_storm',
    name: 'Blade Storm',
    data: {
      type: 'active', scope: 'player', apCost: 5,
      target: 'all_enemies', rhythmNodes: 4, rhythmSpeed: 'fast',
      effects: [{ kind: 'damage', formula: 'cunning * 1.8', damageType: 'pierce' }],
    } satisfies ActiveAbility,
  },
  {
    id: 'blade_mastery',
    name: 'Blade Mastery',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ damage: 'pierce', value: 15 }, { stat: 'cunning', value: 8 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Toxicologist / Trickster (tier 2, poison branch) ────────────────────────
  {
    id: 'toxic_cloud',
    name: 'Toxic Cloud',
    data: {
      type: 'active', scope: 'player', apCost: 5,
      target: 'all_enemies', rhythmNodes: 3, rhythmSpeed: 'slow',
      effects: [
        { kind: 'damage', formula: 'cunning * 1.2', damageType: 'poison' },
        { kind: 'apply_affect', affectId: 'poisoned', duration: 3 },
      ],
    } satisfies ActiveAbility,
  },
  {
    id: 'slippery',
    name: 'Slippery',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ stat: 'speed', value: 10 }, { resist: 'resist_poison', value: 10 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Assassin (tier 3, from blade_adept) ─────────────────────────────────────
  {
    id: 'shadow_strike',
    name: 'Shadow Strike',
    data: {
      type: 'active', scope: 'player', apCost: 6,
      target: 'single_enemy', rhythmNodes: 3, rhythmSpeed: 'fast',
      effects: [{ kind: 'damage', formula: 'cunning * 3.5', damageType: 'pierce' }],
    } satisfies ActiveAbility,
  },
  {
    id: 'lethal_precision',
    name: 'Lethal Precision',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ damage: 'pierce', value: 25 }, { stat: 'cunning', value: 15 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Wraith Blade / Blade Dancer (tier 3, from blade_adept) ──────────────────
  {
    id: 'dance_of_blades',
    name: 'Dance of Blades',
    data: {
      type: 'active', scope: 'player', apCost: 7,
      target: 'all_enemies', rhythmNodes: 5, rhythmSpeed: 'fast',
      effects: [{ kind: 'damage', formula: 'cunning * 2.5', damageType: 'pierce' }],
    } satisfies ActiveAbility,
  },
  {
    id: 'flowing_form',
    name: 'Flowing Form',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ stat: 'speed', value: 20 }, { damage: 'pierce', value: 15 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Blight Weaver / Plaguemaster (tier 3, from trickster) ───────────────────
  {
    id: 'plague',
    name: 'Plague',
    data: {
      type: 'active', scope: 'player', apCost: 8,
      target: 'all_enemies', rhythmNodes: 4, rhythmSpeed: 'slow',
      effects: [
        { kind: 'damage', formula: 'cunning * 2.0', damageType: 'poison' },
        { kind: 'apply_affect', affectId: 'plagued', duration: 4 },
      ],
    } satisfies ActiveAbility,
  },
  {
    id: 'plague_immunity',
    name: 'Plague Immunity',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ resist: 'resist_poison', value: 30 }, { damage: 'poison', value: 20 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Serpent Lord / Deceiver (tier 3, from trickster) ────────────────────────
  {
    id: 'illusion',
    name: 'Illusion',
    data: {
      type: 'active', scope: 'player', apCost: 6,
      target: 'all_enemies', rhythmNodes: 3, rhythmSpeed: 'medium',
      effects: [{ kind: 'apply_affect', affectId: 'confused', duration: 3 }],
    } satisfies ActiveAbility,
  },
  {
    id: 'shadow_step',
    name: 'Shadow Step',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ stat: 'speed', value: 15 }, { stat: 'cunning', value: 10 }],
      reactives: [],
    } satisfies PassiveAbility,
  },
]

// ─── Class data ───────────────────────────────────────────────────────────────

const ZERO_RESISTS = {
  resist_sharp: 0, resist_blunt: 0, resist_pierce: 0,
  resist_holy: 0, resist_unholy: 0, resist_poison: 0,
  resist_fire: 0, resist_ice: 0,
}

const classRows = [
  // ── Cutthroat (blade_adept) — tier 2, pierce branch ─────────────────────────
  {
    id: 'blade_adept',
    name: 'Cutthroat',
    data: {
      tier: 2,
      primaryStat: 'cunning',
      parentClassId: 'rogue',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 0, cunning: 2, speed: 0 },
      promotionStats: { vitality: 20, brawn: 0, arcana: 0, piety: 0, cunning: 30, speed: 15 },
      promotionResistances: { ...ZERO_RESISTS, resist_sharp: 5, resist_pierce: 5 },
      abilities: [
        { abilityId: 'blade_storm', unlockLevel: 33 },
        { abilityId: 'blade_mastery', unlockLevel: 33 },
      ],
    },
  },

  // ── Toxicologist (trickster) — tier 2, poison branch ────────────────────────
  {
    id: 'trickster',
    name: 'Toxicologist',
    data: {
      tier: 2,
      primaryStat: 'cunning',
      parentClassId: 'rogue',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 0, cunning: 2, speed: 0 },
      promotionStats: { vitality: 15, brawn: 0, arcana: 0, piety: 0, cunning: 35, speed: 10 },
      promotionResistances: { ...ZERO_RESISTS, resist_poison: 15 },
      abilities: [
        { abilityId: 'toxic_cloud', unlockLevel: 33 },
        { abilityId: 'slippery', unlockLevel: 33 },
      ],
    },
  },

  // ── Assassin — tier 3, from blade_adept ─────────────────────────────────────
  {
    id: 'assassin',
    name: 'Assassin',
    data: {
      tier: 3,
      primaryStat: 'cunning',
      parentClassId: 'blade_adept',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 0, cunning: 3, speed: 0 },
      promotionStats: { vitality: 20, brawn: 0, arcana: 0, piety: 0, cunning: 60, speed: 25 },
      promotionResistances: { ...ZERO_RESISTS, resist_pierce: 10, resist_sharp: 10 },
      abilities: [
        { abilityId: 'shadow_strike', unlockLevel: 66 },
        { abilityId: 'lethal_precision', unlockLevel: 66 },
      ],
    },
  },

  // ── Wraith Blade (blade_dancer) — tier 3, from blade_adept ──────────────────
  {
    id: 'blade_dancer',
    name: 'Wraith Blade',
    data: {
      tier: 3,
      primaryStat: 'cunning',
      parentClassId: 'blade_adept',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 0, cunning: 2, speed: 1 },
      promotionStats: { vitality: 15, brawn: 0, arcana: 0, piety: 0, cunning: 40, speed: 40 },
      promotionResistances: { ...ZERO_RESISTS, resist_pierce: 5, resist_sharp: 5 },
      abilities: [
        { abilityId: 'dance_of_blades', unlockLevel: 66 },
        { abilityId: 'flowing_form', unlockLevel: 66 },
      ],
    },
  },

  // ── Blight Weaver (plaguemaster) — tier 3, from trickster ───────────────────
  {
    id: 'plaguemaster',
    name: 'Blight Weaver',
    data: {
      tier: 3,
      primaryStat: 'cunning',
      parentClassId: 'trickster',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 0, cunning: 3, speed: 0 },
      promotionStats: { vitality: 25, brawn: 0, arcana: 0, piety: 0, cunning: 50, speed: 10 },
      promotionResistances: { ...ZERO_RESISTS, resist_poison: 25 },
      abilities: [
        { abilityId: 'plague', unlockLevel: 66 },
        { abilityId: 'plague_immunity', unlockLevel: 66 },
      ],
    },
  },

  // ── Serpent Lord (deceiver) — tier 3, from trickster ────────────────────────
  {
    id: 'deceiver',
    name: 'Serpent Lord',
    data: {
      tier: 3,
      primaryStat: 'cunning',
      parentClassId: 'trickster',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 0, cunning: 2, speed: 1 },
      promotionStats: { vitality: 20, brawn: 0, arcana: 0, piety: 0, cunning: 45, speed: 20 },
      promotionResistances: { ...ZERO_RESISTS, resist_poison: 15 },
      abilities: [
        { abilityId: 'illusion', unlockLevel: 66 },
        { abilityId: 'shadow_step', unlockLevel: 66 },
      ],
    },
  },
]

// ─── Also wire base rogue abilities into the existing rogue record ─────────────

// ─── Seed ─────────────────────────────────────────────────────────────────────

for (const row of abilityRows) {
  await db.insert(abilities).values(row).onConflictDoUpdate({
    target: abilities.id,
    set: { name: row.name, data: row.data, updatedAt: new Date() },
  })
  console.log(`ability: ${row.id}`)
}

for (const row of classRows) {
  await db.insert(classes).values({ ...row, updatedAt: new Date() }).onConflictDoUpdate({
    target: classes.id,
    set: { name: row.name, data: row.data, updatedAt: new Date() },
  })
  console.log(`class:   ${row.id} (${row.name})`)
}

// Patch rogue base class to wire up its base abilities
await db.insert(classes).values({
  id: 'rogue',
  name: 'Rogue',
  data: {
    tier: 1,
    primaryStat: 'cunning',
    parentClassId: null,
    spriteId: null,
    portraitId: null,
    statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 0, cunning: 1, speed: 0 },
    baseStatistics: { vitality: 15, brawn: 10, arcana: 10, piety: 10, cunning: 20, speed: 15 },
    baseResistances: { resist_sharp: 0, resist_blunt: 0, resist_pierce: 0, resist_holy: 0, resist_unholy: 0, resist_poison: 10, resist_fire: 0, resist_ice: 0 },
    abilities: [
      { abilityId: 'stab',           unlockLevel: 1  },
      { abilityId: 'cat_footed',     unlockLevel: 1  },
      { abilityId: 'envenom',        unlockLevel: 10 },
      { abilityId: 'venom_affinity', unlockLevel: 15 },
      { abilityId: 'smoke_screen',   unlockLevel: 25 },
    ],
  },
  updatedAt: new Date(),
}).onConflictDoUpdate({
  target: classes.id,
  set: {
    data: {
      tier: 1,
      primaryStat: 'cunning',
      parentClassId: null,
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 0, cunning: 1, speed: 0 },
      baseStatistics: { vitality: 15, brawn: 10, arcana: 10, piety: 10, cunning: 20, speed: 15 },
      baseResistances: { resist_sharp: 0, resist_blunt: 0, resist_pierce: 0, resist_holy: 0, resist_unholy: 0, resist_poison: 10, resist_fire: 0, resist_ice: 0 },
      abilities: [
        { abilityId: 'stab',           unlockLevel: 1  },
        { abilityId: 'cat_footed',     unlockLevel: 1  },
        { abilityId: 'envenom',        unlockLevel: 10 },
        { abilityId: 'venom_affinity', unlockLevel: 15 },
        { abilityId: 'smoke_screen',   unlockLevel: 25 },
      ],
    },
    updatedAt: new Date(),
  },
})
console.log('class:   rogue (Rogue) — abilities wired')

console.log('\nDone.')
process.exit(0)
