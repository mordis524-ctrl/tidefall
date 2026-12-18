// Exactly one primary path at 20 and one distinct supporting path at 40.
// Each modifier adds to a numeric ability field after the three rank patches.
// No new skills/slots or duplicate kits; classPaths references ABILITIES by stable id.
export const CLASS_PATH_RULES = {
  unlockLevels: { primary: 20, secondary: 40 },
  shieldCap: .25,
  distinctPaths: true,
  selectAt: 'town',
  firstSelectionFree: true,
  freeRepicksPerHero: 1,
  // Only normal earned gold; one fee per confirmed re-pick transaction.
  repickGold: { primary: 250, secondary: 500 },
  simultaneousChangeFee: 'highestChangedTier',
  sameSelectionIsNoop: true,
  preserveAbilityRanks: true,
  preserveGearAndPets: true,
};

export const CLASS_PATHS = {
  warrior: {
    paladin: {
      name: 'Paladin', role: 'protective frontline',
      identity: 'Turn War Cry into a protective rally for nearby heroes; leap with a brief personal ward.',
      primary: [
        { ability: 'warCry', field: 'allyShieldMaxHpFraction', add: .12 },
        { ability: 'jumpAttack', field: 'selfShieldDamageMultiplier', add: 1.2 },
      ],
      secondary: [{ ability: 'warCry', field: 'allyShieldMaxHpFraction', add: .06 }],
    },
    gladiator: {
      name: 'Gladiator', role: 'melee damage',
      // Powers this path gives while it is the hero's main (primary) path.
      powers: ['dualWield', 'titanGrip'],
      identity: 'Lean into sweeping attacks and relentless spinning pressure.',
      primary: [
        { ability: 'cleave', field: 'damageMultiplier', add: .35 },
        { ability: 'spinAttack', field: 'damageMultiplierPerTick', add: .14 },
      ],
      secondary: [{ ability: 'cleave', field: 'damageMultiplier', add: .18 }],
    },
    vanguard: {
      name: 'Vanguard', role: 'crowd control / engage',
      identity: 'Lead the charge, land a broader impact and interrupt enemy packs.',
      primary: [
        { ability: 'jumpAttack', field: 'radiusM', add: .6 },
        { ability: 'jumpAttack', field: 'stunSeconds', add: .3 },
        { ability: 'jumpAttack', field: 'cooldownSeconds', add: -.5 },
      ],
      secondary: [{ ability: 'jumpAttack', field: 'radiusM', add: .3 }],
    },
  },
  ranger: {
    marksman: {
      name: 'Marksman', role: 'precision ranged damage',
      identity: 'A stronger line shot rewards positioning and long sightlines.',
      primary: [
        { ability: 'piercingShot', field: 'damageMultiplier', add: .35 },
        { ability: 'piercingShot', field: 'rangeM', add: 2 },
      ],
      secondary: [{ ability: 'piercingShot', field: 'damageMultiplier', add: .18 }],
    },
    stormArcher: {
      name: 'Storm Archer', role: 'ranged area damage',
      identity: 'Blanket crowded fields with sustained arrows and wider volleys.',
      primary: [
        { ability: 'arrowRain', field: 'damageMultiplierPerTick', add: .15 },
        { ability: 'starVolley', field: 'radiusM', add: .7 },
      ],
      secondary: [{ ability: 'arrowRain', field: 'damageMultiplierPerTick', add: .08 }],
    },
    trailwarden: {
      name: 'Trailwarden', role: 'kiting / group control',
      identity: 'Slow enemies in arrow fields, then take a longer, quicker retreat route.',
      primary: [
        { ability: 'arrowRain', field: 'slowFraction', add: .25 },
        { ability: 'arrowRain', field: 'slowSeconds', add: 1.2 },
        { ability: 'quickstep', field: 'cooldownSeconds', add: -1 },
      ],
      secondary: [
        { ability: 'arrowRain', field: 'slowFraction', add: .12 },
        { ability: 'arrowRain', field: 'slowSeconds', add: 1 },
      ],
    },
  },
  mage: {
    pyromancer: {
      name: 'Pyromancer', role: 'fire sustained damage',
      identity: 'Make Firebolt ignite its direct target and spread a larger splash.',
      primary: [
        { ability: 'firebolt', field: 'burnDamageMultiplierPerTick', add: .22 },
        { ability: 'firebolt', field: 'burnSeconds', add: 3 },
        { ability: 'firebolt', field: 'splashRadiusM', add: .4 },
      ],
      secondary: [
        { ability: 'firebolt', field: 'burnDamageMultiplierPerTick', add: .12 },
        { ability: 'firebolt', field: 'burnSeconds', add: 3 },
      ],
    },
    frostweaver: {
      name: 'Frostweaver', role: 'area control / survival',
      identity: 'Keep packs slowed and leave danger with a sturdier arc ward.',
      primary: [
        { ability: 'frostNova', field: 'slowFraction', add: .15 },
        { ability: 'frostNova', field: 'slowSeconds', add: 1 },
        { ability: 'arcStep', field: 'selfShieldDamageMultiplier', add: .5 },
      ],
      secondary: [{ ability: 'frostNova', field: 'slowFraction', add: .07 }],
    },
    lightkeeper: {
      name: 'Lightkeeper', role: 'battle healer',
      identity: 'Frost Nova restores nearby heroes and Stormfall becomes a healing field while still attacking.',
      primary: [
        { ability: 'frostNova', field: 'allyHealDamageMultiplier', add: 1.4 },
        { ability: 'stormfall', field: 'allyHealDamageMultiplierPerTick', add: .25 },
      ],
      secondary: [{ ability: 'frostNova', field: 'allyHealDamageMultiplier', add: .7 }],
    },
  },
  rogue: {
    assassin: {
      name: 'Assassin', role: 'mobile burst damage',
      identity: 'Follow a quick reposition with powerful close-range twin strikes.',
      primary: [
        { ability: 'twinStrike', field: 'damageMultiplierPerHit', add: .18 },
        { ability: 'shadowstep', field: 'damageMultiplier', add: .3 },
      ],
      secondary: [{ ability: 'twinStrike', field: 'damageMultiplierPerHit', add: .09 }],
    },
    poisonblade: {
      name: 'Poisonblade', role: 'area poison damage',
      identity: 'Poison a wider area for longer; enemies must move out of the cloud.',
      primary: [
        { ability: 'venomCloud', field: 'damageMultiplierPerTick', add: .2 },
        { ability: 'venomCloud', field: 'radiusM', add: .5 },
      ],
      secondary: [{ ability: 'venomCloud', field: 'damageMultiplierPerTick', add: .1 }],
    },
    duelist: {
      name: 'Duelist', role: 'skirmish / defense',
      identity: 'Earn breathing room with a shield after Shadowstep and more frequent dodges.',
      primary: [
        { ability: 'shadowstep', field: 'selfShieldDamageMultiplier', add: 1.2 },
        { ability: 'shadowstep', field: 'shieldSeconds', add: 3 },
        { ability: 'dodge', field: 'cooldownSeconds', add: -.25 },
      ],
      secondary: [
        { ability: 'shadowstep', field: 'selfShieldDamageMultiplier', add: .6 },
        { ability: 'shadowstep', field: 'shieldSeconds', add: 3 },
      ],
    },
  },
  keeper: {
    wildcaller: {
      name: 'Wildcaller', role: 'pack-themed damage',
      identity: 'Direct a heavier command pulse and cast a broader briar lash; the companion budget stays fixed.',
      primary: [
        { ability: 'packSignal', field: 'damageMultiplier', add: .5 },
        { ability: 'briarLash', field: 'maxTargets', add: 1 },
      ],
      secondary: [{ ability: 'packSignal', field: 'damageMultiplier', add: .25 }],
    },
    beastwarden: {
      name: 'Beastwarden', role: 'party protection',
      identity: 'Keep nearby allies safe with a stronger Guardian Bond while pets share the same output budget.',
      primary: [
        { ability: 'guardianBond', field: 'allyShieldDamageMultiplier', add: .45 },
        { ability: 'guardianBond', field: 'shieldSeconds', add: 1 },
      ],
      secondary: [{ ability: 'guardianBond', field: 'allyShieldDamageMultiplier', add: .22 }],
    },
    lifebinder: {
      name: 'Lifebinder', role: 'healing / utility',
      identity: 'Heal the group with an expanded Wildheart Bloom while the pack follows and protects.',
      primary: [
        { ability: 'wildheartBloom', field: 'allyHealDamageMultiplier', add: .9 },
        { ability: 'wildheartBloom', field: 'radiusM', add: 1 },
      ],
      secondary: [{ ability: 'wildheartBloom', field: 'allyHealDamageMultiplier', add: .45 }],
    },
  },
};
