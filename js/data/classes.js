// Proposed class catalog. The existing menu/runtime stays unchanged until integration.
// ids match saved hero.cls; loadout references ABILITIES (abilityUpgrades.js).
// All classes keep hold-to-move/attack, Q/W/E/R, shared Space dodge and 2 potion.
export const CLASSES = {
  warrior: {
    name: 'Warrior', status: 'live', role: 'frontline melee / tank',
    identity: 'Charge into a pack, sweep enemies aside and rally for a burst of damage.',
    weapons: ['sword', 'mace', 'axe'], armor: 'heavy',
    // Off-hand kinds this class can hold (see OFFHAND in items.js) and powers it starts with (POWER_NAMES).
    offhand: ['shield'], powers: [],
    basicAttack: { rangeM: 1.9, hitRangeM: 2.4, intervalSeconds: .48, damageMultiplier: 1 },
    loadout: { Q: 'cleave', W: 'spinAttack', E: 'jumpAttack', R: 'warCry' },
    companion: { maxActive: 1, outputBudget: 1 },
  },
  ranger: {
    name: 'Ranger', status: 'live', role: 'ranged damage / control',
    identity: 'Slow packs with Arrow Rain, dash clear and line up piercing shots.',
    weapons: ['bow'], armor: 'medium',
    heldWeapon: 'longbow',
    castPose: true,         // holds the bow up by its middle and raises it to shoot
    // Off-hand kinds this class can hold (see OFFHAND in items.js) and powers it starts with (POWER_NAMES).
    offhand: [], powers: [],
    basicAttack: { rangeM: 8, hitRangeM: 8.5, intervalSeconds: .56, damageMultiplier: 1,
      bolt: { speedMps: 24, hitRadiusM: .45, knockback: .5, look: { travel: 'arrowShot', sound: 'arrow', impactSound: 'hit' } } },
    loadout: { Q: 'piercingShot', W: 'arrowRain', E: 'quickstep', R: 'starVolley' },
    companion: { maxActive: 1, outputBudget: 1 },
  },
  mage: {
    name: 'Mage', status: 'planned', role: 'elemental area damage / support',
    identity: 'Cast elemental spells, slow crowds and blink to safety; specialize into a battle healer.',
    weapons: ['staff', 'wand'], armor: 'cloth',
    heldWeapon: 'staff',   // the 3D weapon in the hero's hand (WEAPONS in js/weapons.js)
    castPose: true,        // raises the staff to cast instead of the sword slash (js/heroModel.js CAST),
    // Off-hand kinds this class can hold (see OFFHAND in items.js) and powers it starts with (POWER_NAMES).
    offhand: ['orb', 'skull', 'tome'], powers: [],
    // bolt = a ranged basic attack: a projectile the ability engine flies (same rules as Firebolt, no splash).
    basicAttack: { rangeM: 7, hitRangeM: 7.5, intervalSeconds: .65, damageMultiplier: 1,
      bolt: { speedMps: 18, hitRadiusM: .5, knockback: .6, look: { travel: 'arcaneBolt', impact: 'arcanePop', sound: 'arrow', impactSound: 'hit' } } },
    loadout: { Q: 'firebolt', W: 'frostNova', E: 'arcStep', R: 'stormfall' },
    companion: { maxActive: 1, outputBudget: 1 },
  },
  rogue: {
    name: 'Rogue', status: 'live', role: 'mobile melee / poison damage',
    identity: 'Shadowstep into a pack, poison it and finish with Nightfall.',
    weapons: ['daggers'], armor: 'light',
    heldWeapon: 'dagger',
    // Off-hand kinds this class can hold (see OFFHAND in items.js) and powers it starts with (POWER_NAMES).
    offhand: [], powers: ['dualWield'],
    basicAttack: { rangeM: 1.8, hitRangeM: 2.2, intervalSeconds: .40, damageMultiplier: 1 },
    loadout: { Q: 'twinStrike', W: 'venomCloud', E: 'shadowstep', R: 'nightfall' },
    companion: { maxActive: 1, outputBudget: 1 },
  },
  // Summoner (was Keeper until the class lines redesign; old saves convert in js/looks/heroLooks.js). Keeps the
  // Keeper's abilities for now; branch kits (Elementalist, Necromancer) come later (js/data/classLines.js).
  summoner: {
    name: 'Summoner', status: 'live', role: 'companion support / flexible damage',
    identity: 'Bind enemies with briars, call a spirit to fight and recover behind a healing ward.',
    weapons: ['totemStaff', 'staff'], armor: 'medium', castPose: true,
    // Off-hand kinds this class can hold (see OFFHAND in items.js) and powers it starts with (POWER_NAMES).
    offhand: ['orb', 'skull', 'tome'], powers: [],
    basicAttack: { rangeM: 5.5, hitRangeM: 6, intervalSeconds: .60, damageMultiplier: 1,
      bolt: { speedMps: 18, hitRadiusM: .5, knockback: .6, look: { travel: 'arcaneBolt', impact: 'arcanePop', sound: 'arrow', impactSound: 'hit' } } },
    loadout: { Q: 'briarLash', W: 'packSignal', E: 'guardianBond', R: 'wildheartBloom' },
    // Matches docs/design/pets.md. Divide output, never clone it per companion.
    companion: { maxActive: 3, outputBudget: 1.2 },
  },
};

export const CLASS_RULES = {
  defaultClass: 'warrior',
  primarySlots: ['Q', 'W', 'E', 'R'],
  sharedSlots: { S: 'dodge' }, // S is the legacy cooldown key; UI displays Space.
  potionKey: '2',
  cooldownsOnly: true,
  startingPetChoices: ['pip', 'bud'],
  classLockedAfterCreation: true,
  partySize: { min: 1, max: 4 },
  // Health, damage and the other stats per class and per level: js/data/classStats.js (BALANCE).
};
