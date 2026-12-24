// SKILL TREE (Dec 20, design doc https://claude.ai/artifact/RW7GnMSgXAJEPnQ9D5vbKR, owner picked look A "Crystal Tree").
// Every number for the tree lives here; the rules are js/skillTree.js (no drawing) and the screen is js/skillTreeUi.js.
//
// How an ability grows: 3 ranks (js/data/abilityUpgrades.js, unchanged), then an Awakening (pick 1 of 2, changes how it
// works), then an Apex (deepens the Awakening you picked). Passives are small always-on bonuses, 3 ranks each.
// Points: 1 per level from level 2 to 40, plus 1 the first time each zone's boss is beaten. Learning works anywhere;
// taking points back is free, in town only.
//
// Awakening / Apex fields:
//   set: values written over the ability's own numbers (like a rank patch), e.g. { selfShieldDamageMultiplier: 1.5 }
//   add: values added on top, e.g. { durationSeconds: 1 }
//   any other field is read by the game where the effect happens (js/main.js, tagged SKILLTREE:), e.g. bleedFraction.
// icon: file name in assets/icons/skills/ (owner's painted icons, Dec 20; made in Google Flow).

import { NEW } from './newLooks.js';

export const TREE_RULES = {
  firstPointLevel: 2,        // the first point comes at level 2
  lastPointLevel: 40,        // ...and the last at the level cap
  pointPerBossZone: 1,       // +1 the first time a zone's boss is beaten (any tier)
  awakenLevel: { Q: 6, W: 9, E: 12, S: 15 },   // Awakenings open at these levels and need rank 1
  apexLevel: { Q: 24, W: 27, E: 30 },          // Apex opens at these levels and needs rank 3 (no Apex for the dodge)
  passiveRanks: 3,
  takeBackInTown: true,
};

export const AWAKENINGS = {
  cleave: [
    { id: 'rendingCleave', name: 'Rending Cleave', icon: 'aw_rendingCleave', tags: ['bleed'],
      text: 'Enemies you hit bleed for 60% of the hit over 4 s.',
      bleedFraction: .6, bleedSeconds: 4,
      apex: { id: 'openWounds', name: 'Open Wounds', icon: 'ap_openWounds', text: 'Your hits on bleeding enemies do 30% more damage.', bleedingDamageBonus: .3 } },
    { id: 'tidalCleave', name: 'Tidal Cleave', icon: 'aw_tidalCleave', tags: ['projectile'],
      text: 'The swing also throws a wave 8 m forward for 70% damage.',
      waveDamageMultiplier: .7, waveRangeM: 8, waveWidthM: 2.4, waveSpeedMps: 16, waveKnockback: 2.5,
      apex: { id: 'undertow', name: 'Undertow', icon: 'ap_undertow', text: 'The wave drags the enemies it hits back toward you.', waveKnockback: -5 } },
  ],
  spinAttack: [
    { id: 'cyclone', name: 'Cyclone', icon: 'aw_cyclone', tags: ['area', 'control'],
      text: 'The spin pulls in enemies within 5 m.',
      pullRadiusM: 5, pullMps: 4.5,
      apex: { id: 'eyeOfTheStorm', name: 'Eye of the Storm', icon: 'ap_eyeOfTheStorm', text: 'The spin ends in a 150% burst that knocks everything away.', endBurstMultiplier: 1.5, endBurstRadiusM: 4.5, endBurstKnockback: 9 } },
    { id: 'ironWhirl', name: 'Iron Whirl', icon: 'aw_ironWhirl', tags: ['area', 'defense'],
      text: 'You take 30% less damage while spinning and heal 1% health per enemy hit.',
      spinDamageReduction: .3, spinHealPerHit: .01,
      apex: { id: 'unstoppable', name: 'Unstoppable', icon: 'ap_unstoppable', text: 'Nothing can slow or stun you while spinning, and it lasts 1 s longer.', spinUnstoppable: true, add: { durationSeconds: 1 } } },
  ],
  jumpAttack: [
    { id: 'earthshaker', name: 'Earthshaker', icon: 'aw_earthshaker', tags: ['area', 'control'],
      text: 'The landing cracks the ground for 4 s; enemies on it are slowed 40% and take damage.',
      crackSeconds: 4, crackRadiusM: 4, crackSlow: .4, crackDamagePerTick: .25, crackTickSeconds: .5,
      apex: { id: 'aftershock', name: 'Aftershock', icon: 'ap_aftershock', text: 'A second quake hits for 60% a second after you land.', aftershockMultiplier: .6, aftershockDelay: 1 } },
    { id: 'guardianLeap', name: 'Guardian Leap', icon: 'aw_guardianLeap', tags: ['shield'],
      text: 'Landing gives you a shield worth 150% of your damage for 3 s.',
      set: { selfShieldDamageMultiplier: 1.5, shieldSeconds: 3 },
      apex: { id: 'standTogether', name: 'Stand Together', icon: 'ap_standTogether', text: 'Your minions and pet get the shield too, and landing on 3 or more enemies cuts the cooldown by 3 s.', shareShield: true, refundSeconds: 3, refundMinHits: 3 } },
  ],
  dodge: [
    { id: 'doubleStep', name: 'Double Step', icon: 'aw_doubleStep', tags: ['movement'],
      text: 'You hold two dodges, and each recharges on its own.', charges: 2 },
    { id: 'riptideRoll', name: 'Riptide Roll', icon: 'aw_riptideRoll', tags: ['movement', 'control'],
      text: 'Rolling through enemies hits them for 80% of your damage and slows them 30% for 2 s.',
      rollDamageMultiplier: .8, rollSlow: .3, rollSlowSeconds: 2, rollRadiusM: 1.3 },
  ],
};

// MAGE SPLITS (Dec 24, switch `mageSplits` in js/data/newLooks.js; rules js/mageTree.js). Same format as the Warrior's.
// ...Damage = share of the ability's own ranked damage; ...PerTick of Ember Trail = share of the hero's damage.
// Painted icons don't exist yet, so each wears its ability's picture (a name with a slash is a whole path).
const pic = id => `assets/icons/${id}.png`;
export const MAGE_SPLITS = {
  firebolt: [
    { id: 'cinderFan', name: 'Cinder Fan', icon: pic('firebolt'), tags: ['projectile', 'area'],
      text: 'Throws three smaller bolts in a fan.',
      fanBolts: 3, fanDegrees: 14, fanDamage: .37, fanSplash: .8, fanSplashM: 1.6,
      apex: { id: 'emberTrail', name: 'Ember Trail', icon: pic('firebolt'), text: 'Each bolt leaves a patch of fire where it lands.', trailSeconds: 2.5, trailRadiusM: 1.2, trailTickSeconds: .5, trailDamagePerTick: .06 } },
    { id: 'slowFuse', name: 'Slow Fuse', icon: pic('firebolt'), tags: ['projectile', 'area'],
      text: 'The bolt sticks to an enemy, then blows up.',
      stickDamage: .25, fuseSeconds: 1.2, fuseRadiusM: 3.2, fuseDamage: .95, fuseOthers: .34,
      apex: { id: 'passItOn', name: 'Pass It On', icon: pic('firebolt'), text: 'The blast sticks smaller embers to three more enemies.', passCount: 3, passReachM: 7, passFuseSeconds: .8, passDamage: .16, passRadiusM: 1.3 } },
  ],
  frostNova: [
    { id: 'deepFreeze', name: 'Deep Freeze', icon: pic('frostnova'), tags: ['area', 'control'],
      text: 'Freezes enemies solid for a moment instead of slowing them.',   // bosses can't be frozen: they get the normal slow
      freezeSeconds: 1.4,
      apex: { id: 'shatter', name: 'Shatter', icon: pic('frostnova'), text: 'Frozen enemies that die burst and hurt everyone around them.', shatterDamage: .6, shatterRadiusM: 2.6 } },
    { id: 'walkingWinter', name: 'Walking Winter', icon: pic('frostnova'), tags: ['area', 'control'],
      text: 'The cold stays around you and moves with you.',
      firstHit: .5, winterSeconds: 4, winterRadiusM: 3, winterTickSeconds: .5, winterDamagePerTick: .0875,
      apex: { id: 'snowedIn', name: 'Snowed In', icon: pic('frostnova'), text: 'You take 25% less damage while the cold is around you.', winterGuard: .25 } },
  ],
  arcStep: [
    { id: 'wayBack', name: 'Way Back', icon: pic('arcstep'), tags: ['movement'],
      text: 'Leaves a spark where you stood. Press again to jump back to it.',
      backSeconds: 3, backArrive: .85, backDamage: .4, backRadiusM: 2,
      apex: { id: 'liveWire', name: 'Live Wire', icon: pic('arcstep'), text: 'Jumping back sends lightning through everything between.', wireDamage: .4, wireWidthM: 1.6 } },
    { id: 'thunderLanding', name: 'Thunder Landing', icon: pic('arcstep'), tags: ['movement', 'area'],
      text: 'Lightning leaps from where you land to four more enemies.',
      chainCount: 4, chainReachM: 5, chainDamage: .6, chainGapSeconds: .07,
      apex: { id: 'quickStorm', name: 'Quick Storm', icon: pic('arcstep'), text: 'Every enemy the lightning hits makes this ready sooner.', soonerSeconds: .5, soonerMax: 2.5 } },
  ],
};
if (NEW.mageSplits) Object.assign(AWAKENINGS, MAGE_SPLITS);

// Passives per class. stat = what it changes (read by js/skillTree.js treeBonus and main.js); per = value at rank 1/2/3.
export const PASSIVES = {
  warrior: [
    { id: 'thickHide', name: 'Thick Hide', icon: 'p_thickHide', level: 3, stat: 'hpPct', per: [.04, .08, .12], text: '+4 / 8 / 12% health' },
    { id: 'heavyHands', name: 'Heavy Hands', icon: 'p_heavyHands', level: 3, stat: 'dmgPct', per: [.03, .06, .09], text: '+3 / 6 / 9% damage' },
    { id: 'momentum', name: 'Momentum', icon: 'p_momentum', level: 8, stat: 'momentum', per: [.05, .10, .15], seconds: 3, text: '+5 / 10 / 15% move speed for 3 s after an ability' },
    { id: 'secondWind', name: 'Second Wind', icon: 'p_secondWind', level: 8, stat: 'healOnKill', per: [.005, .01, .015], text: 'Heal 0.5 / 1 / 1.5% health on each kill' },
    { id: 'crusher', name: 'Crusher', icon: 'p_crusher', level: 14, stat: 'vsControlled', per: [.08, .16, .24], text: '+8 / 16 / 24% damage to slowed or stunned enemies' },
    { id: 'ironGuard', name: 'Iron Guard', icon: 'p_ironGuard', level: 14, stat: 'surroundedDr', per: [.03, .06, .09], near: 3, radiusM: 4, text: 'Take 3 / 6 / 9% less damage with 3 or more enemies close' },
    { id: 'battleRhythm', name: 'Battle Rhythm', icon: 'p_battleRhythm', level: 22, stat: 'cdr', per: [.03, .06, .09], text: 'Abilities recharge 3 / 6 / 9% faster' },
    { id: 'executioner', name: 'Executioner', icon: 'p_executioner', level: 22, stat: 'vsLow', per: [.08, .16, .24], below: .3, text: '+8 / 16 / 24% damage to enemies under 30% health' },
  ],
};

// The HUD and tree pictures for each ability (the owner's painted set). Abilities not listed keep their old icon.
export const SKILL_ICONS = { cleave: 'cleave', spinAttack: 'spin', jumpAttack: 'jump', warCry: 'warcry', dodge: 'dodge' };
export const skillIconUrl = name => name.includes('/') ? name : `assets/icons/skills/${name}.webp`;   // a whole path = a picture from somewhere else (MAGE SPLITS)

// The tree's light color per class line (warm brass for the Warrior, violet for the Mage, jade for the Summoner...).
export const TREE_COLORS = {
  warrior: { c: '#ffc46b', c2: '#ff9d3d', deep: '#5a3410', bg: '#1a0f08' },
  mage: { c: '#c7a6ff', c2: '#8f63ff', deep: '#2c1866', bg: '#0f0b22' },
  summoner: { c: '#7dffbf', c2: '#24d07e', deep: '#0c4a33', bg: '#06140f' },
  rogue: { c: '#ff8fb8', c2: '#e04a86', deep: '#4a1030', bg: '#170812' },
  ranger: { c: '#b8f07a', c2: '#6fc23a', deep: '#284a12', bg: '#0c1408' },
};
