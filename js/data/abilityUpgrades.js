// One definition per ability, including its three earned rank patches.
// Warrior cooldowns reuse the existing live CD table. Other Warrior base combat numbers
// are transcribed from main.js until Claude moves the literals into this catalog.
// Units: seconds, metres, fractions (0.15 = 15%), multipliers of current hero damage.
// weight = how heavy its hits feel: light, medium, heavy or ultimate (js/data/hitFeel.js).
// Each rank's set is an absolute replacement, applied cumulatively in rank order.
import { CD } from './abilities.js';
import { NEW } from './newLooks.js';

export const ABILITY_RANK_RULES = {
  rankLevels: [4, 10, 18],
  pointPerLevels: 1,   // SKILLTREE (Dec 20, owner): 1 point per level; the full count is js/skillTree.js treePoints
  firstPointLevel: 2,
  lastPointLevel: 40,
  pointPerRank: 1,
  maxRank: 3,
  refundAt: 'town',
  refundReturnsAllSpentPoints: true,
};

export const ABILITIES = {
  // Warrior: rank zero matches the live prototype.
  cleave: {
    name: 'Cleave', icon: 'cleave', owner: 'warrior', slot: 'Q', effect: 'arcDamage', weight: 'medium',
    base: { cooldownSeconds: CD.Q, damageMultiplier: 1.8, rangeM: 3.4, arcDegrees: 120, knockback: 4 },
    ranks: [
      { set: { damageMultiplier: 2.0 } }, // 180% -> 200% damage
      { set: { rangeM: 3.8, arcDegrees: 140 } },
      { set: { cooldownSeconds: 2.6, damageMultiplier: 2.2 } },
    ],
  },
  spinAttack: {
    name: 'Spin Attack', icon: 'spin', owner: 'warrior', slot: 'W', effect: 'movingPulseDamage', weight: 'medium',
    base: { cooldownSeconds: CD.W, damageMultiplierPerTick: .7, durationSeconds: 2, tickSeconds: .25, radiusM: 3, knockback: 2, moveSpeedMps: 5 },
    ranks: [
      { set: { damageMultiplierPerTick: .76 } },
      { set: { radiusM: 3.4 } },
      { set: { durationSeconds: 2.25, cooldownSeconds: 7.5 } },
    ],
  },
  jumpAttack: {
    name: 'Jump Attack', icon: 'jump', owner: 'warrior', slot: 'E', effect: 'leapImpact', weight: 'heavy',
    base: { cooldownSeconds: CD.E, damageMultiplier: 2.2, rangeM: 9, radiusM: 4, durationSeconds: .45, heightM: 2.6, knockback: 7, stunSeconds: .6, crabFlipSeconds: 3, selfShieldDamageMultiplier: 0, shieldSeconds: 3 },
    ranks: [
      { set: { damageMultiplier: 2.4 } },
      { set: { radiusM: 4.5, rangeM: 10 } },
      { set: { cooldownSeconds: 9, damageMultiplier: 2.6 } },
    ],
  },
  warCry: {
    name: 'War Cry', icon: 'warcry', owner: 'warrior', slot: 'R', effect: 'rallyImpact', weight: 'ultimate',
    base: { cooldownSeconds: CD.R, damageMultiplier: 2.6, radiusM: 7.5, knockback: 6, stunSeconds: 2, selfBuffSeconds: 8, selfDamageMultiplier: 2, allyShieldMaxHpFraction: 0, allyShieldSeconds: 4 },
    ranks: [
      { set: { damageMultiplier: 2.9 } },
      { set: { selfBuffSeconds: 9, radiusM: 8 } },
      { set: { cooldownSeconds: 55, selfBuffSeconds: 10 } },
    ],
  },
  // Ranger: pin a pack in Arrow Rain, reposition and fire through the line.
  piercingShot: {
    name: 'Piercing Shot', icon: 'piercingshot', owner: 'ranger', slot: 'Q', effect: 'lineProjectile', weight: 'medium',
    // look = Animation Library ids: travel (the flying part), impact (on each hit). Sounds are optional.
    look: { travel: 'arrowShot', impact: null, sound: 'arrow' },
    marbleLook: { travel: 'longShot', impact: 'punchThrough', sound: 'pierceShot' },   // SKILLS
    base: { cooldownSeconds: 3, damageMultiplier: 1.65, rangeM: 12, widthM: .9, maxTargets: 3, speedMps: 26, knockback: 1 },
    ranks: [
      { set: { damageMultiplier: 1.85 } },
      { set: { widthM: 1.2, maxTargets: 4 } },
      { set: { cooldownSeconds: 2.7, damageMultiplier: 2.05 } },
    ],
  },
  arrowRain: {
    name: 'Arrow Rain', icon: 'arrowrain', owner: 'ranger', slot: 'W', effect: 'groundPulseDamage', weight: 'medium',
    look: { area: 'wave', tick: 'volley', sound: 'arrow', tickSound: 'arrow' },
    base: { cooldownSeconds: 8, castRangeM: 10, radiusM: 3, durationSeconds: 3, tickSeconds: .5, damageMultiplierPerTick: .65, slowFraction: .35, slowSeconds: .8 },
    ranks: [
      { set: { radiusM: 3.4 } },
      { set: { damageMultiplierPerTick: .75 } },
      { set: { durationSeconds: 3.5, cooldownSeconds: 7.5 } },
    ],
  },
  quickstep: {
    name: 'Quickstep', icon: 'quickstep', owner: 'ranger', slot: 'E', effect: 'blinkImpact', weight: 'heavy',
    look: { cast: 'dodge', arrive: 'wind', sound: 'dodge' },
    base: { cooldownSeconds: 10, rangeM: 5, radiusM: 1.6, damageMultiplier: .6, knockback: 4 },
    ranks: [
      { set: { rangeM: 5.8 } },
      { set: { radiusM: 2, knockback: 5 } },
      { set: { cooldownSeconds: 8.5 } },
    ],
  },
  starVolley: {
    name: 'Star Volley', icon: 'starvolley', owner: 'ranger', slot: 'R', effect: 'groundPulseDamage', weight: 'ultimate',
    look: { area: 'starRain', tick: 'starStrike', sound: 'warcry', tickSound: 'arrow' },
    base: { cooldownSeconds: 60, castRangeM: 12, radiusM: 5, durationSeconds: 2, tickSeconds: .5, damageMultiplierPerTick: 1.35, stunSeconds: .2 },
    ranks: [
      { set: { damageMultiplierPerTick: 1.55 } },
      { set: { radiusM: 5.8 } },
      { set: { durationSeconds: 2.5, cooldownSeconds: 55 } },
    ],
  },
  // Mage: base fire/ice/lightning identities with a healing path available.
  firebolt: {
    name: 'Firebolt', icon: 'firebolt', owner: 'mage', slot: 'Q', effect: 'projectileSplash', weight: 'medium',
    // look = Animation Library ids: travel (the flying orb), impact (the burst). A Poison Bolt = copy this, new name, new looks, burn numbers.
    look: { travel: 'fireOrb', impact: 'fire', sound: 'arrow', impactSound: 'slam' },
    base: { cooldownSeconds: 3, rangeM: 11, damageMultiplier: 1.65, splashRadiusM: 1.8, splashDamageMultiplier: .5, burnDamageMultiplierPerTick: 0, burnSeconds: 0, burnTickSeconds: 1, speedMps: 16, hitRadiusM: .6, knockback: 2 },
    ranks: [
      { set: { damageMultiplier: 1.85 } },
      { set: { splashRadiusM: 2.3, splashDamageMultiplier: .6 } },
      { set: { cooldownSeconds: 2.7, damageMultiplier: 2.05 } },
    ],
  },
  frostNova: {
    name: 'Frost Nova', icon: 'frostnova', owner: 'mage', slot: 'W', effect: 'radialDamageSlow', weight: 'medium',
    look: { cast: 'ice', ring: 'wave', impact: null, sound: 'slam' },
    base: { cooldownSeconds: 8, damageMultiplier: 1.55, radiusM: 4, slowFraction: .30, slowSeconds: 3, allyHealDamageMultiplier: 0 },
    ranks: [
      { set: { radiusM: 4.5 } },
      { set: { damageMultiplier: 1.8, slowSeconds: 3.5 } },
      { set: { cooldownSeconds: 7, slowFraction: .4 } },
    ],
  },
  arcStep: {
    name: 'Arc Step', icon: 'arcstep', owner: 'mage', slot: 'E', effect: 'blinkImpact', weight: 'heavy',
    look: { cast: null, arrive: 'bolt', impact: null, sound: 'jump' },
    base: { cooldownSeconds: 10, rangeM: 6, radiusM: 2, damageMultiplier: 1.1, selfShieldDamageMultiplier: .8, shieldSeconds: 3 },
    ranks: [
      { set: { rangeM: 7 } },
      { set: { selfShieldDamageMultiplier: 1.1, radiusM: 2.4 } },
      { set: { cooldownSeconds: 8.5, damageMultiplier: 1.35 } },
    ],
  },
  stormfall: {
    name: 'Stormfall', icon: 'stormfall', owner: 'mage', slot: 'R', effect: 'groundPulseDamage', weight: 'ultimate',
    look: { area: 'wave', tick: 'bolt', sound: 'warcry', tickSound: 'slam' },
    base: { cooldownSeconds: 60, castRangeM: 10, radiusM: 5, durationSeconds: 4, tickSeconds: .5, damageMultiplierPerTick: .75, allyHealDamageMultiplierPerTick: 0 },
    ranks: [
      { set: { damageMultiplierPerTick: .85 } },
      { set: { radiusM: 6 } },
      { set: { durationSeconds: 4.5, cooldownSeconds: 55 } },
    ],
  },
  // Rogue: manual strike, poison area, mobility and a burst ultimate.
  twinStrike: {
    name: 'Twin Strike', icon: 'twinstrike', owner: 'rogue', slot: 'Q', effect: 'arcMultiHit', weight: 'medium',
    look: { cast: 'trail', sound: 'swing' },
    base: { cooldownSeconds: 3, rangeM: 2.8, arcDegrees: 100, hits: 2, intervalSeconds: .13, damageMultiplierPerHit: .95 },
    ranks: [
      { set: { damageMultiplierPerHit: 1.08 } },
      { set: { rangeM: 3.1, arcDegrees: 120 } },
      { set: { cooldownSeconds: 2.6, damageMultiplierPerHit: 1.18 } },
    ],
  },
  venomCloud: {
    name: 'Venom Cloud', icon: 'venomcloud', owner: 'rogue', slot: 'W', effect: 'groundPulseDamage', weight: 'medium',
    look: { area: 'smoke', tick: 'smoke', sound: 'spin' },
    marbleLook: { area: 'venomVial', thrown: true, sound: 'vialSmash' },   // SKILLS: thrown = the look is told where the caster stands
    base: { cooldownSeconds: 8, castRangeM: 5, radiusM: 3, durationSeconds: 4, tickSeconds: 1, damageMultiplierPerTick: .9, slowFraction: .15, slowSeconds: 1.2 },
    ranks: [
      { set: { damageMultiplierPerTick: 1.05 } },
      { set: { radiusM: 3.6, slowFraction: .20 } },
      { set: { durationSeconds: 5, cooldownSeconds: 7.5 } },
    ],
  },
  shadowstep: {
    name: 'Shadowstep', icon: 'shadowstep', owner: 'rogue', slot: 'E', effect: 'blinkImpact', weight: 'heavy',
    look: { cast: 'smoke', arrive: 'trail', impact: null, sound: 'dodge' },
    base: { cooldownSeconds: 10, rangeM: 6, radiusM: 2, damageMultiplier: 1.25, selfShieldDamageMultiplier: 0, shieldSeconds: 0 },
    ranks: [
      { set: { rangeM: 7 } },
      { set: { damageMultiplier: 1.55, radiusM: 2.5 } },
      { set: { cooldownSeconds: 8.5 } },
    ],
  },
  nightfall: {
    name: 'Nightfall', icon: 'nightfall', owner: 'rogue', slot: 'R', effect: 'groundPulseDamage', weight: 'ultimate',
    look: { area: 'smoke', tick: 'trail', sound: 'warcry', tickSound: 'cleave' },
    base: { cooldownSeconds: 60, castRangeM: 0, radiusM: 5, durationSeconds: 1, tickSeconds: .25, damageMultiplierPerTick: 1.25 },
    ranks: [
      { set: { damageMultiplierPerTick: 1.4 } },
      { set: { radiusM: 5.8 } },
      { set: { durationSeconds: 1.25, cooldownSeconds: 55 } },
    ],
  },
  // Summoner (was Keeper): pet-themed effects are one hero-owned cast, NOT one copy per pet.
  briarLash: {
    name: 'Briar Lash', icon: 'briarlash', owner: 'summoner', slot: 'Q', effect: 'lineProjectile', weight: 'medium',
    look: { travel: 'briar', impact: 'roots', sound: 'arrow' },
    marbleLook: { travel: 'vineWhip', impact: 'vineCoil', sound: 'whipCrack' },   // SKILLS: with the switch `skillEffects`
    base: { cooldownSeconds: 3, speedMps: 18, stunSeconds: .55, knockback: 0, rangeM: 8, widthM: 1.2, damageMultiplier: 1.65, maxTargets: 3 },
    ranks: [
      { set: { damageMultiplier: 1.85 } },
      { set: { widthM: 1.5, maxTargets: 4 } },
      { set: { cooldownSeconds: 2.7, damageMultiplier: 2.05 } },
    ],
  },
  packSignal: {
    name: 'Pack Signal', icon: 'packsignal', owner: 'summoner', slot: 'W', effect: 'projectileSplash', weight: 'medium',
    look: { travel: 'packSpirit', impact: 'wave', sound: 'packHowl', impactSound: 'slam' },
    marbleLook: { travel: 'wolfRun', impact: 'pawStamp', sound: 'packHowl', impactSound: 'slam' },   // SKILLS
    base: { cooldownSeconds: 8, rangeM: 8, splashRadiusM: 3.5, damageMultiplier: 2.4, splashDamageMultiplier: 1.4, speedMps: 13, hitRadiusM: .7, knockback: 2, stunSeconds: .8 },
    ranks: [
      { set: { damageMultiplier: 2.7 } },
      { set: { splashRadiusM: 4.2, splashDamageMultiplier: 1.7 } },
      { set: { cooldownSeconds: 7, damageMultiplier: 3 } },
    ],
  },
  guardianBond: {
    name: 'Guardian Bond', icon: 'guardianbond', owner: 'summoner', slot: 'E', effect: 'blinkImpact', weight: 'heavy',
    look: { cast: 'heal', arrive: 'wave', sound: 'potion' },
    base: { cooldownSeconds: 10, rangeM: 0, radiusM: 3, damageMultiplier: .5, knockback: 5, shieldSeconds: 4, selfShieldDamageMultiplier: 1.4, selfHealDamageMultiplier: 1 },
    ranks: [
      { set: { selfShieldDamageMultiplier: 1.65, selfHealDamageMultiplier: 1.2 } },
      { set: { radiusM: 4, shieldSeconds: 5 } },
      { set: { cooldownSeconds: 9, selfHealDamageMultiplier: 1.4 } },
    ],
  },
  wildheartBloom: {
    name: 'Wildheart Bloom', icon: 'wildheartbloom', owner: 'summoner', slot: 'R', effect: 'blinkImpact', weight: 'ultimate',
    look: { cast: 'wildBloom', arrive: 'heal', sound: 'warcry' },
    base: { cooldownSeconds: 60, rangeM: 0, radiusM: 6, damageMultiplier: 3.5, selfHealDamageMultiplier: 2.1, selfShieldDamageMultiplier: 1, shieldSeconds: 4, slowFraction: .6, slowSeconds: 3 },
    ranks: [
      { set: { damageMultiplier: 3.9 } },
      { set: { radiusM: 7, selfHealDamageMultiplier: 2.5 } },
      { set: { cooldownSeconds: 55, damageMultiplier: 4.4 } },
    ],
  },
  // MINIONS: Necromancer kit (Summoner line, Necromancer branch; js/data/classLines.js `kit`). Placeholder names.
  // Effects run in js/minions/necroKit.js; minion stats in js/data/minions.js.
  raiseSkeleton: {
    name: 'Raise Skeleton', icon: 'raiseskeleton', owner: 'necromancer', slot: 'Q', effect: 'raiseMinions',
    base: { cooldownSeconds: 1.6, minion: 'skeletonWarrior', perCast: 2, maxMinions: 3, castRangeM: 7, healOnRecast: .3 },
    ranks: [
      { set: { maxMinions: 4 } },
      { set: { maxMinions: 5, healOnRecast: .4 } },
      { set: { maxMinions: 6, cooldownSeconds: 1.2 } },
    ],
  },
  boneRush: {
    name: 'Bone Rush', icon: 'bonerush', owner: 'necromancer', slot: 'W', effect: 'commandMinions',
    base: { cooldownSeconds: 7, rangeM: 14, durationSeconds: 4, speedMultiplier: 1.6, damageMultiplier: 1.5 },
    ranks: [
      { set: { damageMultiplier: 1.7 } },
      { set: { durationSeconds: 5, speedMultiplier: 1.8 } },
      { set: { cooldownSeconds: 6, damageMultiplier: 1.9 } },
    ],
  },
  boneArmor: {
    name: 'Bone Armor', icon: 'bonearmor', owner: 'necromancer', slot: 'E', effect: 'boneArmor',
    base: { cooldownSeconds: 12, shieldMaxHpFraction: .2, shieldSeconds: 6, minionShieldFraction: .25 },
    ranks: [
      { set: { shieldMaxHpFraction: .22 } },
      { set: { shieldSeconds: 8, minionShieldFraction: .35 } },
      { set: { cooldownSeconds: 10, shieldMaxHpFraction: .25 } },
    ],
  },
  armyOfTheDead: {
    name: 'Army of the Dead', icon: 'armyofthedead', owner: 'necromancer', slot: 'R', effect: 'armyOfDead', weight: 'ultimate',
    base: { cooldownSeconds: 60, minion: 'armySkeleton', count: 5, durationSeconds: 12, radiusM: 4.5, riseDamageMultiplier: 1.2, riseRadiusM: 1.6, knockback: 3 },
    ranks: [
      { set: { count: 6, riseDamageMultiplier: 1.4 } },
      { set: { count: 7, durationSeconds: 14 } },
      { set: { count: 8, cooldownSeconds: 50, riseDamageMultiplier: 1.6 } },
    ],
  },
  dodge: {
    name: 'Dodge', owner: 'shared', slot: 'S', effect: 'dodge',
    base: { cooldownSeconds: CD.S, durationSeconds: .3, moveSpeedMps: 16 },
    ranks: [
      { set: { moveSpeedMps: 17 } }, // nominal distance 4.8 -> 5.1 m, collisions still apply
      { set: { cooldownSeconds: 2.8 } },
      { set: { durationSeconds: .32, cooldownSeconds: 2.6 } },
    ],
  },
};

// SKILLS: marbleLook = the look that matches the skill's marble button. One switch for all of them: `skillEffects` in js/data/newLooks.js.
// The Necromancer's three are drawn by js/minions/minionView.js and js/game/statusLooks.js, with the same switch.
if (NEW.skillEffects) for (const a of Object.values(ABILITIES)) if (a.marbleLook) a.look = a.marbleLook;

// Convenience view derived from the catalog: do not create another independent rank table.
export const ABILITY_UPGRADES = Object.fromEntries(
  Object.entries(ABILITIES).map(([id, ability]) => [id, ability.ranks]),
);
