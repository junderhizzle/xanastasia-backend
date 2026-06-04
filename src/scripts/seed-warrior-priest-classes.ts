import 'dotenv/config'
import { db } from '../db/index'
import { classes, abilities } from '../db/schema/game-data'
import type { ActiveAbility, PassiveAbility } from '../types/ability'

// ─── Ability data ─────────────────────────────────────────────────────────────

const abilityRows: { id: string; name: string; data: ActiveAbility | PassiveAbility }[] = [
  // ── Warrior base (tier 1, levels 1–32) ──────────────────────────────────────
  {
    id: 'shield_bash',
    name: 'Shield Bash',
    data: {
      type: 'active', scope: 'player', apCost: 2,
      target: 'single_enemy', rhythmNodes: 2, rhythmSpeed: 'slow',
      effects: [
        { kind: 'damage', formula: 'brawn * 1.0', damageType: 'blunt' },
        { kind: 'apply_affect', affectId: 'stunned', duration: 1 },
      ],
    } satisfies ActiveAbility,
  },
  {
    id: 'iron_constitution',
    name: 'Iron Constitution',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ stat: 'vitality', value: 10 }],
      reactives: [],
    } satisfies PassiveAbility,
  },
  {
    id: 'battle_cry',
    name: 'Battle Cry',
    data: {
      type: 'active', scope: 'player', apCost: 3,
      target: 'all_allies', rhythmNodes: 2, rhythmSpeed: 'slow',
      effects: [{ kind: 'apply_affect', affectId: 'emboldened', duration: 2 }],
    } satisfies ActiveAbility,
  },
  {
    id: 'weapon_mastery',
    name: 'Weapon Mastery',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ damage: 'blunt', value: 10 }, { damage: 'sharp', value: 10 }],
      reactives: [],
    } satisfies PassiveAbility,
  },
  {
    id: 'cleave',
    name: 'Cleave',
    data: {
      type: 'active', scope: 'player', apCost: 4,
      target: 'all_enemies', rhythmNodes: 3, rhythmSpeed: 'medium',
      effects: [{ kind: 'damage', formula: 'brawn * 1.4', damageType: 'sharp' }],
    } satisfies ActiveAbility,
  },

  // ── Reaver (tier 2, levels 33–65) ───────────────────────────────────────────
  {
    id: 'battle_surge',
    name: 'Battle Surge',
    data: {
      type: 'active', scope: 'player', apCost: 5,
      target: 'single_enemy', rhythmNodes: 3, rhythmSpeed: 'fast',
      effects: [{ kind: 'damage', formula: 'brawn * 2.5', damageType: 'sharp' }],
    } satisfies ActiveAbility,
  },
  {
    id: 'champions_might',
    name: "Champion's Might",
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ stat: 'brawn', value: 10 }, { damage: 'sharp', value: 15 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Breaker (tier 2, levels 33–65) ──────────────────────────────────────────
  {
    id: 'fortify',
    name: 'Fortify',
    data: {
      type: 'active', scope: 'player', apCost: 3,
      target: 'self', rhythmNodes: 2, rhythmSpeed: 'slow',
      effects: [{ kind: 'apply_affect', affectId: 'fortified', duration: 3 }],
    } satisfies ActiveAbility,
  },
  {
    id: 'defenders_resolve',
    name: "Defender's Resolve",
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ stat: 'vitality', value: 15 }, { resist: 'resist_blunt', value: 10 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Void Edge (tier 3, from reaver) ─────────────────────────────────────────
  {
    id: 'gladiators_edge',
    name: "Gladiator's Edge",
    data: {
      type: 'active', scope: 'player', apCost: 6,
      target: 'single_enemy', rhythmNodes: 3, rhythmSpeed: 'fast',
      effects: [{ kind: 'damage', formula: 'brawn * 4.0', damageType: 'sharp' }],
    } satisfies ActiveAbility,
  },
  {
    id: 'killing_blow',
    name: 'Killing Blow',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ damage: 'sharp', value: 25 }, { stat: 'brawn', value: 15 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Blood Rager (tier 3, from reaver) ───────────────────────────────────────
  {
    id: 'berserker_rage',
    name: 'Berserker Rage',
    data: {
      type: 'active', scope: 'player', apCost: 6,
      target: 'all_enemies', rhythmNodes: 4, rhythmSpeed: 'fast',
      effects: [
        { kind: 'damage', formula: 'brawn * 2.8', damageType: 'blunt' },
        { kind: 'apply_affect', affectId: 'berserk', duration: 2 },
      ],
    } satisfies ActiveAbility,
  },
  {
    id: 'blood_fury',
    name: 'Blood Fury',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ damage: 'blunt', value: 20 }, { stat: 'brawn', value: 10 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Doom Hammer (tier 3, from breaker) ──────────────────────────────────────
  {
    id: 'fortress_stance',
    name: 'Fortress Stance',
    data: {
      type: 'active', scope: 'player', apCost: 4,
      target: 'self', rhythmNodes: 2, rhythmSpeed: 'slow',
      effects: [{ kind: 'apply_affect', affectId: 'fortress', duration: 3 }],
    } satisfies ActiveAbility,
  },
  {
    id: 'mountain_stance',
    name: 'Mountain Stance',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [
        { resist: 'resist_blunt', value: 20 },
        { resist: 'resist_sharp', value: 10 },
        { stat: 'vitality', value: 20 },
      ],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Skull Crusher (tier 3, from breaker) ─────────────────────────────────────
  {
    id: 'sentinel_ward',
    name: 'Sentinel Ward',
    data: {
      type: 'active', scope: 'player', apCost: 5,
      target: 'all_allies', rhythmNodes: 3, rhythmSpeed: 'slow',
      effects: [{ kind: 'apply_affect', affectId: 'warded', duration: 3 }],
    } satisfies ActiveAbility,
  },
  {
    id: 'iron_bulwark',
    name: 'Iron Bulwark',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [
        { resist: 'resist_blunt', value: 15 },
        { resist: 'resist_sharp', value: 15 },
        { stat: 'vitality', value: 25 },
      ],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Priest base (tier 1, levels 1–32) ───────────────────────────────────────
  {
    id: 'heal',
    name: 'Heal',
    data: {
      type: 'active', scope: 'player', apCost: 3,
      target: 'single_ally', rhythmNodes: 2, rhythmSpeed: 'slow',
      effects: [{ kind: 'heal', formula: 'piety * 2.0' }],
    } satisfies ActiveAbility,
  },
  {
    id: 'holy_attunement',
    name: 'Holy Attunement',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ resist: 'resist_holy', value: 10 }, { stat: 'piety', value: 5 }],
      reactives: [],
    } satisfies PassiveAbility,
  },
  {
    id: 'fire_resistant',
    name: 'Fire Resistant',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ resist: 'resist_fire', value: 15 }],
      reactives: [],
    } satisfies PassiveAbility,
  },
  {
    id: 'smite',
    name: 'Smite',
    data: {
      type: 'active', scope: 'player', apCost: 3,
      target: 'single_enemy', rhythmNodes: 2, rhythmSpeed: 'medium',
      effects: [{ kind: 'damage', formula: 'piety * 1.5', damageType: 'holy' }],
    } satisfies ActiveAbility,
  },
  {
    id: 'divine_barrier',
    name: 'Divine Barrier',
    data: {
      type: 'active', scope: 'player', apCost: 4,
      target: 'single_ally', rhythmNodes: 2, rhythmSpeed: 'slow',
      effects: [{ kind: 'apply_affect', affectId: 'divine_barrier', duration: 2 }],
    } satisfies ActiveAbility,
  },
  {
    id: 'divine_grace',
    name: 'Divine Grace',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ stat: 'piety', value: 8 }, { stat: 'vitality', value: 5 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Holy Adept (tier 2, levels 33–65) ───────────────────────────────────────
  {
    id: 'holy_nova',
    name: 'Holy Nova',
    data: {
      type: 'active', scope: 'player', apCost: 5,
      target: 'all_enemies', rhythmNodes: 3, rhythmSpeed: 'slow',
      effects: [{ kind: 'damage', formula: 'piety * 2.0', damageType: 'holy' }],
    } satisfies ActiveAbility,
  },
  {
    id: 'piety_surge',
    name: 'Piety Surge',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ stat: 'piety', value: 12 }, { damage: 'holy', value: 15 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Unholy Adept (tier 2, levels 33–65) ─────────────────────────────────────
  {
    id: 'drain_life',
    name: 'Drain Life',
    data: {
      type: 'active', scope: 'player', apCost: 5,
      target: 'single_enemy', rhythmNodes: 3, rhythmSpeed: 'medium',
      effects: [
        { kind: 'damage', formula: 'piety * 1.8', damageType: 'unholy' },
        { kind: 'heal', formula: 'piety * 0.9' },
      ],
    } satisfies ActiveAbility,
  },
  {
    id: 'corruption_affinity',
    name: 'Corruption Affinity',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ damage: 'unholy', value: 15 }, { resist: 'resist_unholy', value: 10 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Saint (tier 3, from holy_adept) ─────────────────────────────────────────
  {
    id: 'divine_judgment',
    name: 'Divine Judgment',
    data: {
      type: 'active', scope: 'player', apCost: 7,
      target: 'all_enemies', rhythmNodes: 4, rhythmSpeed: 'slow',
      effects: [{ kind: 'damage', formula: 'piety * 3.5', damageType: 'holy' }],
    } satisfies ActiveAbility,
  },
  {
    id: 'martyrs_blessing',
    name: "Martyr's Blessing",
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ damage: 'holy', value: 25 }, { stat: 'piety', value: 20 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Judicator (tier 3, from holy_adept) ─────────────────────────────────────
  {
    id: 'verdict',
    name: 'Verdict',
    data: {
      type: 'active', scope: 'player', apCost: 6,
      target: 'single_enemy', rhythmNodes: 3, rhythmSpeed: 'fast',
      effects: [
        { kind: 'damage', formula: 'piety * 4.0', damageType: 'holy' },
        { kind: 'apply_affect', affectId: 'condemned', duration: 2 },
      ],
    } satisfies ActiveAbility,
  },
  {
    id: 'divine_law',
    name: 'Divine Law',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ resist: 'resist_holy', value: 20 }, { resist: 'resist_unholy', value: 15 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Necromancer (tier 3, from unholy_adept) ──────────────────────────────────
  {
    id: 'death_coil',
    name: 'Death Coil',
    data: {
      type: 'active', scope: 'player', apCost: 7,
      target: 'single_enemy', rhythmNodes: 3, rhythmSpeed: 'medium',
      effects: [
        { kind: 'damage', formula: 'piety * 3.0', damageType: 'unholy' },
        { kind: 'apply_affect', affectId: 'withered', duration: 3 },
      ],
    } satisfies ActiveAbility,
  },
  {
    id: 'death_sense',
    name: 'Death Sense',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ damage: 'unholy', value: 20 }, { resist: 'resist_unholy', value: 20 }],
      reactives: [],
    } satisfies PassiveAbility,
  },

  // ── Demonologist (tier 3, from unholy_adept) ─────────────────────────────────
  {
    id: 'dark_rituals',
    name: 'Dark Rituals',
    data: {
      type: 'active', scope: 'player', apCost: 8,
      target: 'all_enemies', rhythmNodes: 4, rhythmSpeed: 'slow',
      effects: [
        { kind: 'damage', formula: 'piety * 2.5', damageType: 'unholy' },
        { kind: 'apply_affect', affectId: 'cursed', duration: 4 },
      ],
    } satisfies ActiveAbility,
  },
  {
    id: 'dark_arts',
    name: 'Dark Arts',
    data: {
      type: 'passive', scope: 'player',
      modifiers: [{ damage: 'unholy', value: 25 }, { stat: 'piety', value: 15 }],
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
  // ── Reaver (tier 2, sharp/offensive branch) ──────────────────────────────────
  {
    id: 'reaver',
    name: 'Reaver',
    data: {
      tier: 2,
      primaryStat: 'brawn',
      parentClassId: 'warrior',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 2, arcana: 0, piety: 0, cunning: 0, speed: 0 },
      promotionStats: { vitality: 20, brawn: 40, arcana: 0, piety: 0, cunning: 0, speed: 10 },
      promotionResistances: { ...ZERO_RESISTS, resist_sharp: 10 },
      abilities: [
        { abilityId: 'battle_surge',    unlockLevel: 33 },
        { abilityId: 'champions_might', unlockLevel: 33 },
      ],
    },
  },

  // ── Breaker (tier 2, blunt/defensive branch) ─────────────────────────────────
  {
    id: 'breaker',
    name: 'Breaker',
    data: {
      tier: 2,
      primaryStat: 'brawn',
      parentClassId: 'warrior',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 2, brawn: 1, arcana: 0, piety: 0, cunning: 0, speed: 0 },
      promotionStats: { vitality: 40, brawn: 20, arcana: 0, piety: 0, cunning: 0, speed: 5 },
      promotionResistances: { ...ZERO_RESISTS, resist_blunt: 15, resist_sharp: 5 },
      abilities: [
        { abilityId: 'fortify',           unlockLevel: 33 },
        { abilityId: 'defenders_resolve', unlockLevel: 33 },
      ],
    },
  },

  // ── Void Edge (tier 3, from reaver) ─────────────────────────────────────────
  {
    id: 'void_edge',
    name: 'Void Edge',
    data: {
      tier: 3,
      primaryStat: 'brawn',
      parentClassId: 'reaver',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 3, arcana: 0, piety: 0, cunning: 0, speed: 0 },
      promotionStats: { vitality: 20, brawn: 70, arcana: 0, piety: 0, cunning: 0, speed: 15 },
      promotionResistances: { ...ZERO_RESISTS, resist_sharp: 15 },
      abilities: [
        { abilityId: 'gladiators_edge', unlockLevel: 66 },
        { abilityId: 'killing_blow',    unlockLevel: 66 },
      ],
    },
  },

  // ── Blood Rager (tier 3, from reaver) ───────────────────────────────────────
  {
    id: 'blood_rager',
    name: 'Blood Rager',
    data: {
      tier: 3,
      primaryStat: 'brawn',
      parentClassId: 'reaver',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 3, arcana: 0, piety: 0, cunning: 0, speed: 0 },
      promotionStats: { vitality: 30, brawn: 60, arcana: 0, piety: 0, cunning: 0, speed: 10 },
      promotionResistances: { ...ZERO_RESISTS, resist_blunt: 10, resist_sharp: 5 },
      abilities: [
        { abilityId: 'berserker_rage', unlockLevel: 66 },
        { abilityId: 'blood_fury',     unlockLevel: 66 },
      ],
    },
  },

  // ── Doom Hammer (tier 3, from breaker) ───────────────────────────────────────
  {
    id: 'doom_hammer',
    name: 'Doom Hammer',
    data: {
      tier: 3,
      primaryStat: 'brawn',
      parentClassId: 'breaker',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 2, brawn: 2, arcana: 0, piety: 0, cunning: 0, speed: 0 },
      promotionStats: { vitality: 40, brawn: 50, arcana: 0, piety: 0, cunning: 0, speed: 5 },
      promotionResistances: { ...ZERO_RESISTS, resist_blunt: 20, resist_sharp: 10 },
      abilities: [
        { abilityId: 'fortress_stance', unlockLevel: 66 },
        { abilityId: 'mountain_stance', unlockLevel: 66 },
      ],
    },
  },

  // ── Skull Crusher (tier 3, from breaker) ─────────────────────────────────────
  {
    id: 'skull_crusher',
    name: 'Skull Crusher',
    data: {
      tier: 3,
      primaryStat: 'brawn',
      parentClassId: 'breaker',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 3, brawn: 1, arcana: 0, piety: 0, cunning: 0, speed: 0 },
      promotionStats: { vitality: 60, brawn: 30, arcana: 0, piety: 0, cunning: 0, speed: 0 },
      promotionResistances: { ...ZERO_RESISTS, resist_blunt: 25, resist_sharp: 15 },
      abilities: [
        { abilityId: 'sentinel_ward', unlockLevel: 66 },
        { abilityId: 'iron_bulwark',  unlockLevel: 66 },
      ],
    },
  },

  // ── Holy Adept (tier 2, holy branch) ─────────────────────────────────────────
  {
    id: 'holy_adept',
    name: 'Holy Adept',
    data: {
      tier: 2,
      primaryStat: 'piety',
      parentClassId: 'priest',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 2, cunning: 0, speed: 0 },
      promotionStats: { vitality: 15, brawn: 0, arcana: 0, piety: 40, cunning: 0, speed: 10 },
      promotionResistances: { ...ZERO_RESISTS, resist_holy: 15 },
      abilities: [
        { abilityId: 'holy_nova',   unlockLevel: 33 },
        { abilityId: 'piety_surge', unlockLevel: 33 },
      ],
    },
  },

  // ── Unholy Adept (tier 2, unholy branch) ─────────────────────────────────────
  {
    id: 'unholy_adept',
    name: 'Unholy Adept',
    data: {
      tier: 2,
      primaryStat: 'piety',
      parentClassId: 'priest',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 2, cunning: 0, speed: 0 },
      promotionStats: { vitality: 20, brawn: 0, arcana: 0, piety: 35, cunning: 0, speed: 5 },
      promotionResistances: { ...ZERO_RESISTS, resist_unholy: 15 },
      abilities: [
        { abilityId: 'drain_life',          unlockLevel: 33 },
        { abilityId: 'corruption_affinity', unlockLevel: 33 },
      ],
    },
  },

  // ── Saint (tier 3, from holy_adept) ─────────────────────────────────────────
  {
    id: 'saint',
    name: 'Saint',
    data: {
      tier: 3,
      primaryStat: 'piety',
      parentClassId: 'holy_adept',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 3, cunning: 0, speed: 0 },
      promotionStats: { vitality: 20, brawn: 0, arcana: 0, piety: 70, cunning: 0, speed: 10 },
      promotionResistances: { ...ZERO_RESISTS, resist_holy: 25, resist_unholy: 10 },
      abilities: [
        { abilityId: 'divine_judgment', unlockLevel: 66 },
        { abilityId: 'martyrs_blessing', unlockLevel: 66 },
      ],
    },
  },

  // ── Judicator (tier 3, from holy_adept) ──────────────────────────────────────
  {
    id: 'judicator',
    name: 'Judicator',
    data: {
      tier: 3,
      primaryStat: 'piety',
      parentClassId: 'holy_adept',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 3, cunning: 0, speed: 0 },
      promotionStats: { vitality: 15, brawn: 0, arcana: 0, piety: 65, cunning: 0, speed: 15 },
      promotionResistances: { ...ZERO_RESISTS, resist_holy: 20, resist_unholy: 15 },
      abilities: [
        { abilityId: 'verdict',     unlockLevel: 66 },
        { abilityId: 'divine_law',  unlockLevel: 66 },
      ],
    },
  },

  // ── Necromancer (tier 3, from unholy_adept) ───────────────────────────────────
  {
    id: 'necromancer',
    name: 'Necromancer',
    data: {
      tier: 3,
      primaryStat: 'piety',
      parentClassId: 'unholy_adept',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 3, cunning: 0, speed: 0 },
      promotionStats: { vitality: 20, brawn: 0, arcana: 0, piety: 60, cunning: 0, speed: 10 },
      promotionResistances: { ...ZERO_RESISTS, resist_unholy: 25, resist_poison: 10 },
      abilities: [
        { abilityId: 'death_coil',  unlockLevel: 66 },
        { abilityId: 'death_sense', unlockLevel: 66 },
      ],
    },
  },

  // ── Demonologist (tier 3, from unholy_adept) ──────────────────────────────────
  {
    id: 'demonologist',
    name: 'Demonologist',
    data: {
      tier: 3,
      primaryStat: 'piety',
      parentClassId: 'unholy_adept',
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 2, cunning: 1, speed: 0 },
      promotionStats: { vitality: 25, brawn: 0, arcana: 0, piety: 55, cunning: 10, speed: 5 },
      promotionResistances: { ...ZERO_RESISTS, resist_unholy: 20, resist_fire: 10 },
      abilities: [
        { abilityId: 'dark_rituals', unlockLevel: 66 },
        { abilityId: 'dark_arts',    unlockLevel: 66 },
      ],
    },
  },
]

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

// Patch warrior base class to wire up its base abilities
await db.insert(classes).values({
  id: 'warrior',
  name: 'Warrior',
  data: {
    tier: 1,
    primaryStat: 'brawn',
    parentClassId: null,
    spriteId: null,
    portraitId: null,
    statGrowth: { vitality: 2, brawn: 1, arcana: 0, piety: 0, cunning: 0, speed: 0 },
    baseStatistics: { vitality: 20, brawn: 20, arcana: 10, piety: 10, cunning: 10, speed: 10 },
    baseResistances: { resist_sharp: 10, resist_blunt: 10, resist_pierce: 0, resist_holy: 0, resist_unholy: 0, resist_poison: 0, resist_fire: 0, resist_ice: 0 },
    abilities: [
      { abilityId: 'shield_bash',       unlockLevel: 1  },
      { abilityId: 'iron_constitution', unlockLevel: 1  },
      { abilityId: 'battle_cry',        unlockLevel: 10 },
      { abilityId: 'weapon_mastery',    unlockLevel: 15 },
      { abilityId: 'cleave',            unlockLevel: 25 },
    ],
  },
  updatedAt: new Date(),
}).onConflictDoUpdate({
  target: classes.id,
  set: {
    data: {
      tier: 1,
      primaryStat: 'brawn',
      parentClassId: null,
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 2, brawn: 1, arcana: 0, piety: 0, cunning: 0, speed: 0 },
      baseStatistics: { vitality: 20, brawn: 20, arcana: 10, piety: 10, cunning: 10, speed: 10 },
      baseResistances: { resist_sharp: 10, resist_blunt: 10, resist_pierce: 0, resist_holy: 0, resist_unholy: 0, resist_poison: 0, resist_fire: 0, resist_ice: 0 },
      abilities: [
        { abilityId: 'shield_bash',       unlockLevel: 1  },
        { abilityId: 'iron_constitution', unlockLevel: 1  },
        { abilityId: 'battle_cry',        unlockLevel: 10 },
        { abilityId: 'weapon_mastery',    unlockLevel: 15 },
        { abilityId: 'cleave',            unlockLevel: 25 },
      ],
    },
    updatedAt: new Date(),
  },
})
console.log('class:   warrior (Warrior) — abilities wired')

// Patch priest base class to wire up its base abilities
await db.insert(classes).values({
  id: 'priest',
  name: 'Priest',
  data: {
    tier: 1,
    primaryStat: 'piety',
    parentClassId: null,
    spriteId: null,
    portraitId: null,
    statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 1, cunning: 0, speed: 0 },
    baseStatistics: { vitality: 15, brawn: 10, arcana: 10, piety: 25, cunning: 10, speed: 10 },
    baseResistances: { resist_sharp: 0, resist_blunt: 0, resist_pierce: 0, resist_holy: 10, resist_unholy: 10, resist_poison: 0, resist_fire: 0, resist_ice: 0 },
    abilities: [
      { abilityId: 'heal',           unlockLevel: 1  },
      { abilityId: 'holy_attunement', unlockLevel: 1  },
      { abilityId: 'fire_resistant', unlockLevel: 10 },
      { abilityId: 'smite',          unlockLevel: 15 },
      { abilityId: 'divine_barrier', unlockLevel: 20 },
      { abilityId: 'divine_grace',   unlockLevel: 28 },
    ],
  },
  updatedAt: new Date(),
}).onConflictDoUpdate({
  target: classes.id,
  set: {
    data: {
      tier: 1,
      primaryStat: 'piety',
      parentClassId: null,
      spriteId: null,
      portraitId: null,
      statGrowth: { vitality: 1, brawn: 0, arcana: 0, piety: 1, cunning: 0, speed: 0 },
      baseStatistics: { vitality: 15, brawn: 10, arcana: 10, piety: 25, cunning: 10, speed: 10 },
      baseResistances: { resist_sharp: 0, resist_blunt: 0, resist_pierce: 0, resist_holy: 10, resist_unholy: 10, resist_poison: 0, resist_fire: 0, resist_ice: 0 },
      abilities: [
        { abilityId: 'heal',            unlockLevel: 1  },
        { abilityId: 'holy_attunement', unlockLevel: 1  },
        { abilityId: 'fire_resistant',  unlockLevel: 10 },
        { abilityId: 'smite',           unlockLevel: 15 },
        { abilityId: 'divine_barrier',  unlockLevel: 20 },
        { abilityId: 'divine_grace',    unlockLevel: 28 },
      ],
    },
    updatedAt: new Date(),
  },
})
console.log('class:   priest (Priest) — abilities wired')

console.log('\nDone.')
process.exit(0)
