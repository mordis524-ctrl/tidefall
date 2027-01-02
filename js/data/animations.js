import { ABILITIES } from './abilityUpgrades.js';
import { COMBOS } from './combos.js';
import { ULTIMATE_ANIMATIONS } from './animationsUltimates.js';
import { SKILL_ANIMATIONS } from './animationsSkills.js';   // SKILLS

import { BIG_SPIN } from './flySlash.js'; import { NEW } from './newLooks.js'; const B = NEW.flySlash ? BIG_SPIN : { radius: 1, glow: 1, thickness: 1 };          // FLYSLASH

// RGB in linear light (values above one catch bloom). Dimensions in metres, time in seconds.
const ice = [.16, 1.3, 2.9];
const white = [2.4, 2.6, 3];
const gold = [2.7, 1.14, .19];
const slash = { color: ice, edge: white, glow: 1, thickness: .29, echoWidth: .09,
  echoScale: .78, height: .85, sweep: .38, rise: .48 };
const sparks = { size: .45, duration: .7, gravity: 9, speed: [2, 5] };

export const ANIMATIONS = [
  { id: 'strike', name: 'Sword strike', draw: 'slash', levels: {
    2: { glow: 1.25, thickness: .33, radius: 2.15, echoWidth: .11 },
    3: { glow: 1.45, thickness: .36, radius: 2.3, echoes: 2, echoWidth: .13 },
    4: { glow: 1.7, thickness: .4, radius: 2.45, echoes: 3, echoWidth: .14, edge: [3, 2.7, 2],
      extraSparks: { ...sparks, color: [.7, 1.8, 3], height: .9, count: 10, size: .4, duration: .9, gravity: -.4, speed: [.8, 2] } } }, settings: {
    ...slash, radius: 2, span: 1.55, duration: .2
  } },
  { id: 'cleave', name: 'Cleave', draw: 'slash', levels: {
    2: { glow: 1.25, thickness: .33, radius: 3.65, echoes: 2, echoWidth: .11 },
    3: { glow: 1.45, thickness: .37, radius: 3.9, span: 2.3, echoes: 2, echoWidth: .13,
      extraSparks: { ...sparks, color: [1.4, 2.2, 3], height: .9, count: 18, size: .42, duration: .8, gravity: 5, speed: [2.5, 5] } },
    4: { glow: 1.7, thickness: .41, radius: 4.15, span: 2.45, echoes: 3, echoWidth: .15, edge: [3, 2.7, 2],
      extraSparks: { ...sparks, color: [.6, 1.7, 3], height: .7, count: 34, size: .4, duration: 1.7, gravity: -.6, speed: [1, 2.6] } } }, settings: {
    ...slash, radius: 3.4, span: Math.PI * 2 / 3, duration: .32
  } },
  // NEAR (switch `nearWarrior`): the small wave in front of the new Warrior when his slash comes up. radius and span come from the ability itself
  { id: 'riseWave', name: 'Rising slash wave', draw: 'riseWave', levels: { 2: { glow: 1.08 }, 3: { glow: 1.16, tall: 1.05 }, 4: { glow: 1.26, tall: 1.15, edge: [2.6, 2.4, 1.9] } }, settings: {
    color: ice, edge: [1.9, 2.2, 2.6], glow: 1, radius: 3.4, span: 2.09, start: .7, tall: .95, dust: [.80, .70, .52], dustCount: 14, dustSize: .62, dustOpacity: .5, duration: .42 } },
  // FLYSLASH: the crescent off his blade. wide, slant, height in meters and radians; `flies` and `duration` come from js/game/heroMoves.js
  { id: 'flyCrescent', name: 'Flying crescent', draw: 'flyCrescent', levels: { 2: { glow: 1.08 }, 3: { glow: 1.16, wide: 4.1 }, 4: { glow: 1.25, wide: 4.3, edge: [3, 2.7, 2] } }, settings: {
    color: [.10, 1.15, 2.9], edge: [2.6, 2.9, 3.2], glow: 1.1, wide: 3.9, span: 2.3, deep: 1.25, thick: .24, slant: .62, nose: .16, height: 1.15, apart: .55, tail: 1.9, streaks: 15, flies: .36, linger: .17, dust: [.80, .70, .52], dustCount: 9, dustSize: .55, dustOpacity: .45, duration: .36 } },
  { id: 'spin', name: 'Spinning blades', draw: 'spin', levels: {
    2: { glow: 1.15 * B.glow, thickness: .46 * B.thickness },
    3: { glow: 1.3 * B.glow, thickness: .48 * B.thickness, count: 4 },
    4: { glow: 1.5 * B.glow, thickness: .5 * B.thickness, count: 5, edge: [3, 2.7, 2],
      extraSparks: { ...sparks, color: [.6, 1.7, 3], height: .8, count: 18, size: .3, duration: 1.3, gravity: -.5, speed: [1, 2.5] } } }, settings: {
    color: ice, edge: white, glow: B.glow, radius: 3 * B.radius, count: 3, span: 2.6, thickness: .42 * B.thickness,
    rise: .48, height: .42, spacing: .29, inset: .16, opacity: .84,
    duration: ABILITIES.spinAttack.base.durationSeconds, speed: 18
  } },
  { id: 'impact', name: 'Jump impact', draw: 'impact', levels: {
    2: { glow: 1.15, count: 14, shardLength: 1.15, burst: { ...sparks, color: [1.6, 1.4, 1.1], height: .4, count: 26 } },
    3: { glow: 1.3, count: 16, shardLength: 1.3, lift: .55, burst: { ...sparks, color: [1.6, 1.4, 1.1], height: .4, count: 32 },
      also: [{ id: 'wave', inherit: 1.2, overrides: { color: ice, count: 1, duration: .6 } }] },
    4: { glow: 1.5, count: 20, shardLength: 1.5, lift: .65, burst: { ...sparks, color: [1.8, 1.6, 1.2], height: .4, count: 40 },
      also: [{ id: 'wave', inherit: 1.3, overrides: { color: ice, count: 2, duration: .75 } },
        { id: 'wave', inherit: .9, overrides: { color: gold, edge: [4, 3.1, 1.5], count: 1, duration: .5 } }] } }, settings: {
    color: ice, edge: white, glow: 1, count: 12, thickness: .26, rise: .48, span: 5.8,
    radius: ABILITIES.jumpAttack.base.radiusM, duration: .48, height: .2,
    shardWidth: .105, shardLength: 1, lift: .43,
    burst: { ...sparks, color: [1.6, 1.4, 1.1], height: .4, count: 20 }
  } },
  { id: 'warCry', name: 'War Cry', draw: 'warCry', levels: {
    2: { glow: 1.45, count: 40, dustCount: 30 },
    3: { glow: 1.6, count: 48, dustCount: 34, flashSize: 7,
      extraSparks: { ...sparks, color: gold, height: 1.6, count: 14, size: .38, duration: 1, gravity: -1, speed: [1, 2.4] } },
    4: { glow: 1.8, count: 56, dustCount: 40, flashSize: 8,
      extraSparks: { ...sparks, color: gold, height: 2.2, count: 28, size: .42, duration: 1.3, gravity: -1.2, speed: [1, 3] },
      also: [{ id: 'wave', inherit: 1, overrides: { color: gold, edge: [4, 3.1, 1.5], count: 2, duration: .7 } }] } }, settings: {
    radius: ABILITIES.warCry.base.radiusM, duration: .74, color: gold, edge: [4, 3.1, 1.5],
    glow: 1.3, thickness: .14, echoDelay: .09, flashSize: 6, flashDuration: .15,
    dust: [1, .58, .29], dustCount: 26, dustSize: 1.7, debris: [.48, .21, .1],
    count: 34, size: .14, lift: 2, shakePerMetre: .024, shakeDuration: .21
  } },
  { id: 'dodge', name: 'Dodge sparks', draw: 'dodge', levels: {}, settings: {
    duration: ABILITIES.dodge.base.durationSeconds, chance: .5,
    burst: { ...sparks, color: [1.2, 1.8, 2.4], height: .3, count: 3 }
  } },
  { id: 'potion', name: 'Potion ripple', draw: 'potion', levels: {}, settings: {
    color: [2.4, .6, .8], glow: 1, duration: .5, radius: 2.2, start: .4, thickness: .15,
    height: .1, burst: { ...sparks, color: [2.4, .6, .8], height: 1.2, count: 18 }
  } },
  { id: 'fire', name: 'Fire burst', draw: 'fire', levels: {}, settings: {
    color: [3, .21, .03], edge: [4, 2, .18], glow: 1.4, radius: 3.6, duration: .62,
    count: 24, size: .48, length: 2.2, lift: 2.4
  } },
  { id: 'ice', name: 'Ice shatter', draw: 'ice', levels: {}, settings: {
    color: [.09, 1.6, 2.7], edge: white, glow: 1.1, radius: 3, duration: .86,
    count: 14, thickness: .34, length: 2.8, lift: 1.2
  } },
  { id: 'bolt', name: 'Lightning strike', draw: 'bolt', levels: {}, settings: {
    color: [.38, .31, 3], edge: white, glow: 1.7, duration: .46, thickness: .09,
    length: 8, spread: 1.6, count: 3, flashSize: 4
  } },
  { id: 'wave', name: 'Shockwave ring', draw: 'wave', levels: {}, settings: {
    color: [.02, 1.8, 1.5], edge: white, radius: 5, thickness: .13, glow: 1.1,
    duration: .85, delay: .12, count: 3
  } },
  { id: 'trail', name: 'Crimson slash trail', draw: 'trail', levels: {}, settings: {
    color: [2.8, .04, .28], edge: [3, 1.6, .65], glow: 1.3, radius: 3.2,
    thickness: .55, span: 2.8, rise: 2.6, duration: .47, delay: .11, sweep: 1.2
  } },
  { id: 'heal', name: 'Healing bloom', draw: 'heal', levels: {}, settings: {
    color: [.14, 2, .65], edge: [2, 3, .6], glow: 1, radius: 1.8, duration: 1.25,
    count: 10, size: .32, lift: 3, flashSize: 4
  } },
  { id: 'smoke', name: 'Shadow smoke', draw: 'smoke', levels: {}, settings: {
    color: [.045, .012, .11], edge: [.69, .15, 1.6], glow: 1, radius: 2.4, duration: 1.35,
    count: 18, size: .94, lift: 2.5, speed: 1.7
  } },
  { id: 'volley', name: 'Arrow volley', draw: 'volley', levels: {}, settings: {
    color: gold, edge: [1.8, 2.6, .35], glow: 1, radius: 3, duration: .95, count: 9,
    delay: .055, length: 2, thickness: .045, speed: 21, height: 7
  } },
  { id: 'wind', name: 'Whirlwind', draw: 'wind', levels: {}, settings: {
    color: [.14, 1.4, 2], edge: white, glow: 1, radius: 2.9, duration: 1.15,
    count: 5, thickness: .48, span: 4.9, rise: 1.7, height: 3.5, speed: 10
  } },
  // Projectiles: the ability engine (js/abilityEngine.js) moves them; these only draw the flying part.
  // levels: what changes at ability rank 1, 2, 3 (level 2, 3, 4), so a ranked-up Firebolt looks stronger.
  { id: 'fireOrb', name: 'Fire orb (projectile)', draw: 'orb', levels: {
    2: { size: .38, count: 9 }, 3: { size: .44, count: 11, flashSize: 6 }, 4: { size: .52, count: 14, flashSize: 7, glow: 1.6 }
  }, settings: {
    color: [3, .45, .04], edge: [4, 2.6, .6], glow: 1.3, size: .32, height: .95, count: 7, flashSize: 5, spin: 14, duration: 1
  } },
  { id: 'briar', name: 'Briar thorn', draw: 'orb', levels: {}, settings: {
    color: [.2, 1.8, .14], edge: [2, 3, .45], glow: 1, size: .22, height: .9, count: 8, flashSize: 3, spin: 12, duration: 1
  } },
  { id: 'roots', name: 'Snaring roots', draw: 'ice', levels: {}, settings: {
    color: [.12, .85, .08], edge: [1.6, 2.4, .3], glow: .8, radius: .85, duration: .55,
    count: 6, thickness: .14, length: 1.2, lift: .4
  } },
  { id: 'packSpirit', name: 'Pack spirit', draw: 'orb', levels: {}, settings: {
    color: [.05, 2, 1.5], edge: white, glow: 1.4, size: .46, height: 1, count: 16, flashSize: 6, spin: 8, duration: 1
  } },
  { id: 'arrowShot', name: 'Piercing arrow (projectile)', draw: 'orb', levels: {}, settings: {
    color: [2.4, 1.7, .45], edge: [3, 3, 2.2], glow: 1, size: .14, height: 1, count: 10, flashSize: 3, spin: 0, duration: 1
  } },
  // Mage basic attack (classes.js mage.basicAttack.bolt): a small arcane orb and a little burst where it lands.
  { id: 'arcaneBolt', name: 'Arcane bolt (projectile)', draw: 'orb', levels: {}, settings: {
    color: [1.5, .45, 3], edge: [2.2, 2.8, 3], glow: 1.1, size: .2, height: 1, count: 6, flashSize: 3, spin: 10, duration: 1
  } },
  { id: 'arcanePop', name: 'Arcane burst (small)', draw: 'fire', levels: {}, settings: {
    color: [1.3, .35, 2.8], edge: [2.2, 2.6, 3], glow: 1.1, radius: 1, duration: .38,
    count: 10, size: .24, length: .9, lift: 1.1
  } },
  // SKILLTREE: Warrior Awakenings (js/data/skillTree.js): Tidal Cleave's wave and Earthshaker's cracked ground.
  { id: 'tideWave', name: 'Tidal wave (Tidal Cleave projectile)', draw: 'orb', levels: {}, settings: {
    color: [.1, 1.6, 2.4], edge: [2.4, 3, 3], glow: 1.2, size: .62, height: .7, count: 18, flashSize: 5, spin: 6, duration: 1
  } },
  { id: 'groundCrack', name: 'Cracked ground (Earthshaker)', draw: 'fire', levels: {}, settings: {
    color: [2.6, .9, .12], edge: [3.2, 1.8, .4], glow: 1, radius: 4, duration: .9, count: 18, size: .5, length: .8, lift: .5
  } },
  { id: 'pillar', name: 'Holy light pillar', draw: 'pillar', levels: {}, settings: {
    color: gold, edge: [3, 2.7, 1.6], glow: 1.2, radius: 1.5, duration: 1.15,
    height: 8, count: 8, thickness: .09, flashSize: 5
  } },
  // Star Volley (Ranger R): real stars fall at a slant over the area, each with a twinkling trail and a little star burst on landing.
  // The area version spreads `count` stars across the whole cast; the strike version is one bigger star on the enemy each hit lands on.
  { id: 'starRain', name: 'Star rain (Star Volley area)', draw: 'stars', levels: {}, settings: {
    color: [1.5, .8, .12], edge: [1.7, 1.4, .6], glow: .75, radius: 5, duration: 2, count: 12, size: .42,
    height: 9, slant: .5, fall: .5, trail: 12, trailGap: .022, burst: 6, burstSpread: 1.1, burstTime: .45
  } },
  { id: 'starStrike', name: 'Falling star (Star Volley hit)', draw: 'stars', levels: {}, settings: {
    color: [1.5, .8, .12], edge: [1.7, 1.4, .6], glow: .8, radius: 0, duration: 1, count: 1, size: .65,
    height: 10, slant: .5, fall: .42, trail: 16, trailGap: .02, burst: 8, burstSpread: 1.6, burstTime: .5
  } },
  // Wildheart Bloom (Summoner R): a big flower grows up out of the ground, opens, and its petals drift up and fade.
  { id: 'wildBloom', name: 'Wildheart flower', draw: 'bloom', levels: {}, settings: {
    radius: 6, petal: .42, duration: 2.6, glow: .9, open: .22, drift: .5, lift: 5,
    leaves: 7, petals: 8, innerPetals: 6, pollen: 30,
    leafBase: [.05, .25, .06], leafTip: [.25, .75, .2],
    petalBase: [.5, .06, .3], petalTip: [.95, .42, .68], innerTip: [1, .75, .55], heart: [1.6, 1.15, .25]
  } }
];


// Boss looks have independent draw ids. Increase intensity without changing
// attack footprints or timing. The fight supplies those as play() overrides.
function boss(id, name, options, second = {}, third = {}) {
  const settings = {
    color: [.018, .43, 1.67], edge: [.82, 1.47, 1.92], shadow: [.004, .012, .082],
    glow: 1, haloStrength: .44, ...options
  };
  return { id, name, draw: id, settings, levels: {
    1: {}, 2: { glow: 1.09, ...second }, 3: { glow: 1.18, ...third }
  } };
}
const sanctuary = { color: [2.1, .86, .08], edge: [3, 2.55, 1.34], shadow: [.27, .083, .01] };
const fracture = { count: 24, spread: 2.2, lift: 1.8, shardSize: .14, thickness: .072 };
const fog = { puffs: 42, puffSize: 1.85, drift: 1.7, opacity: .58, mistColor: [.39, .79, 1.05] };
ANIMATIONS.push(
  boss('bossTelegraph', 'Boss ground warning', {
    shape: 'circle', duration: 1, radius: 3.4, innerRadius: 2, length: 7, width: 2.3,
    span: 1.45, thickness: .15, opacity: .8, pulse: 8, ticks: 12, hot: [1.5, .2, .11]
  }, { ticks: 16 }, { ticks: 20 }),
  boss('iceFrostCreep', 'Frost creep', {
    duration: 1.14, length: 7.5, width: 1.68, thickness: .14, count: 38, size: .105, branches: 16, travel: .8
  }, { count: 52, branches: 20 }, { count: 72, branches: 26 }),
  boss('iceSpike', 'Ice spike', {
    ...fracture, duration: 1.38, radius: .78, height: 4.3, rise: .16, breakAt: .57, facets: 6
  }, { height: 4.9, count: 31 }, { height: 5.45, count: 40 }),
  boss('iceHammerRunes', 'Hammer runes', {
    duration: 1.3, radius: 1.54, height: 2.55, count: 8, size: .42, thickness: .069, speed: 2.7, tilt: .42
  }, { count: 10, speed: 3.2 }, { count: 12, speed: 4 }),
  boss('iceCrack', 'Hammer slam crack', {
    ...fog, duration: 1.35, radius: 5.3, thickness: .091, count: 9, segments: 7,
    shake: .21, shakeDuration: .26, lift: 1.3, burst: .21
  }, { count: 11, puffs: 52 }, { count: 14, puffs: 64 }),
  boss('iceMistRing', 'Frost mist wall', {
    ...fog, duration: 2.4, speed: 5, maxRadius: 12, height: 1.72,
    thickness: .16, puffs: 84, count: 78, size: .075
  }, { height: 2, puffs: 98 }, { height: 2.32, puffs: 118 }),
  boss('icicleMark', 'Icicle shadow', {
    duration: 1, radius: 1.52, thickness: .085, opacity: .81, ticks: 4, pulse: 6
  }, { ticks: 6 }, { ticks: 8 }),
  boss('icicleBurst', 'Icicle impact', {
    ...fracture, duration: 1.08, radius: .52, height: 3.6, altitude: 10, fall: .34,
    facets: 6, splash: 2.3
  }, { count: 32, height: 4.3 }, { count: 45, height: 5.1 }),
  boss('iceChunk', 'Ice chunk', {
    duration: 4, radius: 1.07, height: 1.86, facets: 6, meltAt: .68,
    count: 6, thickness: .05, segments: 4, puddle: 1.6, crackStart: .24
  }, { count: 8, height: 2.1 }, { count: 10, height: 2.4 }),
  boss('glacierDrop', 'Avalanche glacier', {
    ...fracture, ...fog, duration: 2.3, radius: 1.9, height: 4.6, facets: 7,
    clearHero:true, altitude: 17, fall: .23, meltAt: .42, wave: 11, shake: .42, shakeDuration: .52,
    peaks: 9, count: 72, spread: 7, lift: 4.5, shardSize: .26, puffs: 78, puffSize: 3.25
  }, { peaks: 12, count: 88 }, { peaks: 15, count: 108 }),
  boss('safeCircle', 'Safe zone', {
    ...sanctuary, duration: 3, radius: 2.7, thickness: .14, opacity: .58, pulse: 4,
    count: 22, size: .12, height: 1.25, ticks: 8
  }, { count: 30 }, { count: 38 }),
  boss('frozenSolid', 'Frozen solid', {
    ...fracture, clearHero:true, duration: 2, radius: 1.08, height: 2.55, breakAt: .82, rise: .1, facets: 5, opacity: .43
  }, { count: 32 }, { count: 44 }),
  boss('blizzardCrust', 'Blizzard edge', {
    duration: 5, radius: 9, innerRadius: 5.6, thickness: .18, height: 2.5,
    speed: 1.12, count: 205, size: .105, teeth: 90, opacity: .57
  }, { count: 265, speed: 1.35 }, { count: 330, speed: 1.65 }),
  boss('freeHitShine', 'Free hits shine', {
    ...sanctuary, duration: 3, radius: 2.13, height: 4.2, count: 30,
    size: .23, pulse: 4, speed: .54, thickness: .075, opacity: .58
  }, { count: 36 }, { count: 42 }),
  boss('bossDizzy', 'Dizzy', {
    ...sanctuary, duration: 3, radius: 1.38, height: 5.1, count: 4,
    size: .39, speed: 3.25, thickness: .055, tilt: .22
  }, { count: 5 }, { count: 6 }),
  boss('arenaTint', 'Arena mood', {
    duration: 3, color: [.015, .049, .24], strength: .52, fadeIn: .52, hold: 1.74, fadeOut: .74
  }, { strength: .59 }, { strength: .66 })
);

// THE DROWNED CAPTAIN (js/fx/captainFx.js + two of the Ice Giant's draws recolored). Sea green and lantern gold.
// Same shape as boss(): settings, then phase 2 and phase 3 changes. `draw` picks the drawing code.
function captain(id, name, draw, options, second = {}, third = {}) {
  const settings = {
    color: [.03, 1.05, .82], edge: [1.6, 1.45, .62], shadow: [.004, .05, .05],
    glow: 1, haloStrength: .44, ...options
  };
  return { id, name, draw, settings, levels: { 1: {}, 2: { glow: 1.09, ...second }, 3: { glow: 1.18, ...third } } };
}
const brine = { mistColor: [.25, .75, .7], puffs: 40, puffSize: 1.7, drift: 1.4, opacity: .5 };
const chips = { count: 22, spread: 2.4, lift: 1.9, shardSize: .15, thickness: .07 };
ANIMATIONS.push(
  captain('tideTelegraph', 'Captain ground warning', 'bossTelegraph', { sign: 'sea' /* BOSS SIGNS */,
    shape: 'circle', duration: 1, radius: 3, innerRadius: 2, length: 7, width: 2.2,
    span: 1.45, thickness: .15, opacity: .86, pulse: 8, ticks: 12, hot: [1.5, .22, .07]
  }, { ticks: 16 }, { ticks: 20 }),
  captain('anchorCrash', 'Anchor crash', 'iceCrack', {
    ...brine, edge: [1.9, 1.6, .7], duration: 1.2, radius: 3, thickness: .085, count: 8, segments: 6,
    shake: .2, shakeDuration: .24, lift: 1.1, burst: .2
  }, { count: 10 }, { count: 12 }),
  captain('tideWave', 'Tide surge wave', 'tideWave', {
    ...brine, color: [.03, .5, .56], edge: [1.05, 1.25, 1.2], shadow: [.005, .09, .14], mistColor: [.16, .42, .42],
    duration: 4.2, width: 40, height: 2.1, curl: .55, travel: 38, trail: 7, opacity: .88,
    count: 120, size: .16, puffSize: 1.3, puffs: 36
  }, { height: 2.35, count: 140 }, { height: 2.6, count: 170 }),
  captain('ghostShip', 'Ghost ship', 'ghostShip', {
    ...brine, sail: [.25, .95, .8], lantern: [2.2, 1.5, .45], duration: 8,
    length: 12, hullHeight: 2.4, beam: 3, mastHeight: 6.5, ports: 7, depthBelow: 9,
    riseAt: .2, sinkAt: .86, puffSize: 1.6, puffs: 24, float: 2.6
  }, { length: 12.8 }, { length: 13.6, mastHeight: 7 }),
  captain('cannonShot', 'Cannonball', 'cannonShot', {
    color: [.15, 1.6, 1.1], shadow: [.03, .04, .05], duration: 1.1, radius: .32, arc: 6, count: 14
  }),
  captain('cannonBlast', 'Cannon blast', 'cannonBlast', {
    ...brine, ...chips, clearHero:true, lantern: [1.5, .95, .3], shadow: [.03, .04, .05], color: [.04, .75, .5], edge: [1.4, 1.2, .5],
    mistColor: [.1, .24, .24], haloStrength: .3, duration: .95, radius: 2, flames: 10, flameHeight: 2.2,
    shake: .16, shakeDuration: .2, puffs: 14
  }, { flames: 12 }, { flames: 14 }),
  captain('tideSplash', 'Tide pool splash', 'tideSplash', {
    ...chips, color: [.1, 1.2, 1.1], edge: [2.2, 2.5, 2.4], duration: .9, radius: 1, height: 2.6, count: 16, spread: 1.8, lift: 2.2, shardSize: .12
  })
);

// THE TOLLKEEPER (js/fx/tollFx.js + the shared warnings). Deep sea green, old brass, foam.
const tollSea = { color: [.03, .46, .50], edge: [1.25, .92, .38], shadow: [.004, .05, .09], foam: [.82, 1, .95] };
ANIMATIONS.push(
  captain('tollTelegraph', 'Tollkeeper ground warning', 'bossTelegraph', { sign: 'bell' /* BOSS SIGNS */, ...tollSea, color: [.02, .36, .40], edge: [1.5, 1.2, .5], shape: 'circle', duration: 1, radius: 3, innerRadius: 2, length: 7, width: 2.2, span: 1.45, thickness: .15, opacity: .88, pulse: 8, ticks: 11, hot: [1.5, .22, .07] }),
  captain('tollSafe', 'Toll stone, safe', 'dryStone', { color: [1.05, .62, .12], edge: [1.5, 1.22, .55], shadow: [.10, .06, .01], duration: 3.2, radius: 2.35, lift: .72, height: 1.7 }),
  captain('tollRing', 'The bell rings', 'bellRing', { ...tollSea, duration: 1.7, radius: 15, halo: 5, height: 4.7, count: 5 }),
  captain('tollBlaze', 'Light gathers in the crack', 'blaze', { ...tollSea, color: [.02, .62, .56], edge: [.55, 1.25, 1.1], duration: 1.34, radius: 3.1, height: 4.5, count: 15 }),
  captain('tollNote', 'One stroke of the bell', 'bellRing', { ...tollSea, duration: .6, radius: 3.4, halo: 3.4, height: 4.7, count: 2 }),
  captain('tollThread', 'The order of the bells', 'thread', { ...tollSea, duration: 9.6 }),
  captain('tollMark', 'A circle that will ring', 'bellMark', { ...tollSea, edge: [1.2, .82, .30], hot: [1.5, .30, .08], duration: 3.4, radius: 3, soon: 1.4 }),
  captain('tollBurst', 'A bell of light', 'bellBurst', { ...tollSea, color: [.05, .62, .62], duration: .85, radius: 3, height: 3.7, count: 18, spread: 3.2, lift: 2.6, shardSize: .13 }),
  captain('tollWave', 'Ring of water', 'tollWave', { ...tollSea, color: [.03, .40, .48], duration: 1.5, from: 1.6, radius: 12.5, height: 1.15, width: 1.5 }),
  captain('tollCrown', 'Crown of water', 'crown', { ...tollSea, color: [.04, .44, .52], duration: .9, radius: 1.5, height: 2.4, teeth: 11, count: 20, spread: 2.6, lift: 2.8, shardSize: .11 }),
  captain('tollSurge', 'The tide breaks on a stone', 'crown', { ...tollSea, color: [.04, .44, .52], duration: 1, radius: 2.95, height: 1.15, teeth: 23, skirt: .22, drops: false }),
  captain('tollSweep', 'The club sweeps', 'sweep', { ...tollSea, color: [.04, .46, .54], duration: .5, radius: 4.7, span: 2.6, height: 2, side: 1 }),
  captain('tollCrash', 'The club lands', 'clubFall', { ...tollSea, color: [.05, .60, .62], duration: 1.3, radius: 3, count: 9, splash: 1.5, spread: 2.2, lift: 2.4, shardSize: .11, shake: .2, shakeDuration: .24 }, { count: 11 }, { count: 13 }),
  captain('tollCatch', 'The chain bites', 'bellRing', { ...tollSea, edge: [1.3, .9, .35], duration: .55, radius: 2.4, halo: 1.6, height: 1.2, count: 3 }),
);

// THE HUSH (js/fx/hushFx.js). Black ice, white frost, one cold light. Hot = the rim of a warning in its last moment.
const hushIce = { color: [.055, .085, .30], edge: [.42, .92, 1.28], shadow: [.012, .010, .060], foam: [.80, .95, 1.04], hot: [1.45, .20, .30] };
ANIMATIONS.push(
  captain('hushTelegraph', 'The Hush: black ice, a blow is coming', 'blackIce', { ...hushIce, shape: 'circle', duration: 1, radius: 3, length: 7, width: 2.2, span: 1.45 }),
  captain('hushLoom', 'The shadow of her blade grows over her: a great blow is coming', 'loom', { ...hushIce, color: [.05, .30, .95], edge: [.40, .98, 1.32], duration: 1.4, radius: 5, height: 5 }),
  captain('hushOpen', 'Free hits shine, dim enough to see her black ice', 'freeHitShine', { ...sanctuary, duration: 3, radius: 2.3, height: 5, count: 18, size: .25, pulse: 4, speed: .54, thickness: .085, opacity: .012 }),
  captain('hushMark', 'A feather will fall here', 'blackIce', { ...hushIce, shape: 'circle', duration: 2, radius: 1.6, soon: .6 }),
  captain('hushSweep', 'The glaive passes', 'bladeSweep', { ...hushIce, color: [.10, .26, .72], duration: .46, radius: 5, span: 2.6, height: 1.2, side: 1 }),
  captain('hushChop', 'The glaive comes down', 'iceFall', { ...hushIce, color: [.09, .22, .66], duration: 1.5, radius: 2.5, count: 11, shards: 20, shardSize: 1.75, flakes: 34, flake: .22, spread: 4.2, lift: .9, shake: .2, shakeDuration: .24 }, { count: 11 }, { count: 13, shards: 16 }),
  captain('hushCut', 'Clean Cut', 'cutLine', { ...hushIce, color: [.09, .22, .66], duration: 1.25, length: 24, width: 2.2, height: .5, every: .62, shardSize: .85 }),
  captain('hushGreat', 'Silence: a cut as wide as a street', 'greatCut', { ...hushIce, color: [.09, .22, .66], duration: 1.6, length: 34, width: 3.7, height: .6, every: .50, shardSize: 1.25, moon: 8.5 }),
  captain('hushFrost', 'The cut stays frozen', 'frostLane', { ...hushIce, color: [.16, .36, .82], duration: 5, length: 24, width: 2 }),
  captain('hushReap', 'Out of nothing: a full circle', 'reap', { ...hushIce, color: [.10, .26, .72], duration: 1.05, radius: 4.5, height: 1.7, lift: .5, count: 34, shardSize: .8 }),
  captain('hushShatter', 'A feather lands', 'iceFall', { ...hushIce, color: [.09, .22, .66], duration: .95, radius: 1.75, count: 7, shards: 7, shardSize: .7, flakes: 8, flake: .12, spread: 1.7, lift: .5 }),
  captain('hushPuff', 'She is gone', 'puff', { ...hushIce, color: [.20, .42, .85], duration: .95, radius: 1.35, height: 4.6, flakes: 22, flake: .22, spread: 2.6, lift: .8, way: 1 }),
  captain('hushWake', 'The mask lights up', 'wake', { ...hushIce, color: [.08, .42, .92], edge: [.35, 1.0, 1.35], duration: .7, radius: 1.5, height: 4.6 }),
  captain('hushMaskHit', 'Her own feather in her mask', 'maskHit', { ...hushIce, color: [.08, .42, .92], duration: .8, radius: 3.0, height: 4.6, flakes: 26, flake: .2, spread: 3.2, lift: .5, shake: .3, shakeDuration: .3 }),
);

// THE FORGE TYRANT (js/fx/fireFx.js + the Captain's cannonball and blast drawings in fire colors). Orange and molten gold.
const forge = { color: [2.2, .55, .06], edge: [2.6, 1.7, .4], shadow: [.07, .02, .01], mistColor: [.16, .12, .12] };
ANIMATIONS.push(
  // Warnings are amber/yellow with a near-black outline (not red), so they read against the red lava. Fill stays under
  // the bloom threshold (~0.88) so it doesn't wash to white; the edge goes just over it to glow.
  captain('emberTelegraph', 'Forge ground warning', 'bossTelegraph', {
    ...forge, color: [1, .58, .03], edge: [1.05, .74, .08], shadow: [.03, .012, .004],
    shape: 'circle', duration: 1, radius: 3, innerRadius: 2, length: 7, width: 2.2, span: 1.9, thickness: .16, opacity: .75, pulse: 9, ticks: 12, hot: [1.6, .16, .05]
  }, { ticks: 16 }, { ticks: 20 }),
  // Cataclysm safe tiles: cool cyan-white with a bright rim and a slow, gentle pulse (the opposite of the lava's colors).
  captain('forgeSafe', 'Forge safe tile', 'safeCircle', {
    color: [.12, .68, 1], edge: [.8, 1.12, 1.25], shadow: [.01, .04, .12], haloStrength: .3,
    duration: 3, radius: 1.5, thickness: .14, opacity: .72, pulse: 3, count: 14, size: .12, height: 1.4, ticks: 8, speed: .45
  }, { count: 16 }, { count: 18 }),
  captain('magmaLob', 'Magma blob', 'cannonShot', { color: [2.4, .7, .08], shadow: [.25, .05, .01], duration: 1.1, radius: .42, arc: 5, count: 16 }),
  captain('meteor', 'Ember meteor', 'cannonShot', { color: [2.6, .9, .12], shadow: [.12, .04, .02], duration: .95, radius: .55, arc: .5, count: 20 }),
  captain('magmaSplash', 'Magma splash', 'cannonBlast', {
    ...forge, lantern: [1.1, .45, .08], color: [1.3, .32, .04], edge: [1.5, .85, .22], haloStrength: .2,
    count: 20, spread: 2, lift: 1.7, shardSize: .15, thickness: .07, puffs: 12, puffSize: 1.4, drift: 1.2, opacity: .45,
    duration: .9, radius: 1.7, flames: 12, flameHeight: 2, shake: .12, shakeDuration: .18
  }, { flames: 14 }, { flames: 16 }),
  captain('magmaPuddle', 'Burning puddle', 'magmaPuddle', {
    ...forge, color: [1.7, .42, .04], edge: [2.4, 1.5, .3], shadow: [.12, .04, .03], thickness: .09,
    duration: 5, radius: 1.35, count: 7, size: .12, flames: 6, flameHeight: .8, haloStrength: .3
  }),
  captain('flameSweep', 'Flame sweep', 'flameSweep', {
    ...forge, duration: .75, radius: 7.5, span: 1.92, count: 22, thickness: .55, embers: 40, size: .2, puffs: 14, puffSize: 1.6, haloStrength: .35
  }, { count: 26 }, { count: 30 }),
  captain('steamBurst', 'Steam burst', 'steamBurst', {
    color: [.75, .78, .8], edge: [1.4, 1.1, .7], thickness: .08, duration: 1.6, radius: 1.8, height: 5, count: 22, size: 1.6, haloStrength: .25
  })
);

// THE WORLD BOSSES OF BELLWAKE (js/fx/valeGiantFx.js + the shared warning). hit = seconds of warning before the blow, stand = how long it stays afterwards.
// Which move plays which look, and its size: `look` in js/data/valeGiants.js. dust = [dark side, middle, lit side].
// Brasscap: plum basalt, old brass, one glow (molten amber). turf = the grass that is torn up with it.
const brass = { color: [.135, .060, .165], edge: [.46, .25, .37], shadow: [.030, .010, .055], foam: [1.45, .52, .07], metal: [.78, .33, .045], shine: [1.2, .84, .32], turf: [.15, .52, .15], dust: [[.27, .115, .10], [.62, .36, .22], [1.0, .74, .47]] };
// Mistralune: lilac night, ivory light, one glow (moonlight). rock = the ground her stars dig up.
const moon = { color: [.33, .17, .92], edge: [.98, .74, .42], shadow: [.045, .018, .17], foam: [1.10, 1.0, .74], turf: [.40, .40, .09], shade: [.25, .205, .06], rock: [[.035, .014, .10], [.17, .095, .33], [.52, .38, .76]], dust: [[.15, .075, .38], [.42, .27, .80], [.86, .72, 1.12]] };
ANIMATIONS.push(
  captain('brassTelegraph', 'Brasscap ground warning', 'bossTelegraph', { color: [.62, .22, .04], edge: [1.35, .92, .30], shadow: [.05, .012, .03], hot: [1.5, .13, .05], shape: 'circle', duration: 1.3, radius: 4.6, innerRadius: 3.4, length: 7, width: 2.2, span: 1.45, thickness: .17, opacity: .78, pulse: 9, ticks: 12 }),
  captain('moonTelegraph', 'Mistralune ground warning', 'bossTelegraph', { sign: 'star' /* BOSS SIGNS */, color: [.42, .16, .85], edge: [1.3, 1.12, .82], shadow: [.04, .012, .13], hot: [1.5, .10, .32], shape: 'circle', duration: 1.1, radius: 3.7, innerRadius: 3.2, length: 7, width: 2.2, span: 1.45, thickness: .17, opacity: .78, pulse: 9, ticks: 14 }),
  captain('brassSpikes', 'Spikes burst out of the floor', 'giantSpikes', { ...brass, duration: 3.2, hit: 1.3, radius: 4.6, stand: .85 }),
  captain('brassMound', 'He digs toward you', 'giantMound', { ...brass, duration: 2.7, hit: 1.45, dive: .5, from: .6, to: 1.25, radius: 1.75, height: 1.35 }),
  captain('brassBreakout', 'He bursts out of the ground', 'giantBreakout', { ...brass, duration: 3.4, hit: 1.45, radius: 3.5, height: 1.7, stand: 1.1 }),
  captain('brassPlates', 'The floor lifts in a ring', 'giantPlates', { ...brass, duration: 3, hit: 1.35, inner: 3.4, radius: 9, height: 1.7, stand: .26 }),
  captain('brassSwipe', 'His claws tear across the ground', 'giantSwipe', { ...brass, duration: 2.1, hit: .85, radius: 4.4, half: 1.08, way: 1, reachT: .11, stand: .7, claws: 1, puff: .8 }),   // SWINGS
  captain('moonSwipe', 'His antlers sweep over the grass', 'giantSwipe', { ...moon, duration: 2.6, hit: 1.3, radius: 9.3, half: .87, way: -1, reachT: .20, stand: .55, claws: 0, puff: 1.5 }),
  captain('moonStar', 'A star falls', 'giantStar', { ...moon, duration: 3, hit: 1.1, lit: .32, radius: 3.7, size: 1.6, stand: 1.1, from: [-7.4, 9.4, -1.6] }),
  captain('moonHalo', 'A ring of moonlight closes', 'giantHalo', { ...moon, edge: [.66, .48, 1.05], foam: [1.16, 1.06, .92], duration: 2.9, hit: 1.4, inner: 3.2, radius: 9, height: 8.5, stand: .6 }),
);

// VESPERLOCK (js/fx/vesperFx.js + the shared warnings). Mint light, stained glass, old brass; plum ink under the warnings.
const dusk = { color: [.02, .50, .47], edge: [.62, 1.42, 1.22], shadow: [.05, .008, .11] };
ANIMATIONS.push(
  captain('vesperTelegraph', 'Vesperlock ground warning', 'bossTelegraph', { ...dusk, shape: 'circle', duration: 1, radius: 3, innerRadius: 2, length: 7, width: 2.2, span: 1.45, thickness: .15, opacity: .88, pulse: 8, ticks: 13, hot: [1.0, .03, .11] }),
  captain('vesperSafe', 'Safe behind your door', 'safeCircle', { color: [.85, .52, .10], edge: [1.2, .92, .35], shadow: [.10, .05, .01], haloStrength: .3, duration: 1.4, radius: 1.3, thickness: .12, opacity: .72, pulse: 3, count: 14, size: .12, height: 1.6, ticks: 8, speed: .45 }),
  captain('vesperRoad', 'The way of the wall', 'vesperRoad', { duration: 1.25, length: 28, width: 15 }),
  captain('vesperKey', 'The key turns', 'vesperKey', { duration: 1.65, hit: .76, radius: 7.4, turn: -.73, span: 3.6 }),
  captain('vesperSweep', 'Talons', 'vesperSweep', { duration: .8, radius: 7.4, turn: -.73, span: 3.6 }),
  captain('vesperStab', 'Claw', 'vesperStab', { duration: .75, radius: 5.2 }),
  captain('vesperBars', 'Two doors slam', 'vesperBars', { duration: 2.4, hit: .52, half: 4.3, length: 8, height: 3.6 }),
  captain('vesperLatch', 'The lock springs', 'vesperLatch', { duration: .9, height: 4.4, radius: 9 }),
  captain('vesperRing', 'A ring of light runs out', 'vesperRing', { duration: .7, radius: 6.5 }),
  captain('vesperShards', 'Glass flies', 'vesperShards', { duration: 1, count: 30, size: .38, radius: 2.5, height: 1.4, spread: 6, lift: 5 }),
  captain('vesperStamp', 'The ground splits', 'vesperCracks', { duration: 4.2, radius: 3.2, count: 9 }, { count: 9 }, { count: 11 })
);

// ORREN, the guardian of the castle gate (js/data/duskGuardian.js): the shared warnings in the colors of a sunset on a violet floor. The second
// one belongs to the evenings he leaves behind: cold violet, so nobody mixes the two up.
ANIMATIONS.push(
  captain('duskTelegraph', 'Orren ground warning', 'bossTelegraph', { sign: 'cage' /* BOSS SIGNS */, color: [.80, .16, .05], edge: [1.45, .92, .36], shadow: [.05, .008, .09], hot: [1.5, .10, .05], shape: 'circle', duration: 1.2, radius: 3, innerRadius: 2, length: 7, width: 2.2, span: 1.45, thickness: .15, opacity: .84, pulse: 8, ticks: 12 }),
  captain('eveningTelegraph', 'Warning of an evening left behind', 'bossTelegraph', { sign: 'cageCold' /* BOSS SIGNS */, color: [.34, .13, .95], edge: [1.05, .86, 1.6], shadow: [.03, .006, .12], hot: [.80, .22, 1.5], shape: 'circle', duration: 1.2, radius: 3, innerRadius: 2, length: 7, width: 2.2, span: 1.45, thickness: .15, opacity: .84, pulse: 5, ticks: 12 }),
  captain('auraDawnChorus', 'Aura: The Dawn Chorus', 'auraLarks', { duration: 6, glow: 1, color: [1.2, .8, .3], edge: [1.3, 1.1, .7], count: 7, radius: .95, height: 1.15 })
);

// AURAS (js/fx/auraFx.js, worn through js/looks/auras.js; catalog in js/data/auras.js). Looping cosmetic looks around
// the hero. `duration` is only for previews in the Animation Library; worn auras loop forever.
ANIMATIONS.push(
  { id: 'auraPetalDrift', name: 'Aura: Petal Drift', draw: 'auraPetals', settings: {
    duration: 6, glow: 1, color: [1, .2, .5], edge: [1, .5, .68], sparkle: [1.15, .85, .3],
    count: 18, size: .23, radius: 1, height: 2.3, speed: .55, opacity: 1, sparkles: 10, sparkleSize: .2 } },
  { id: 'auraHomewardWings', name: 'Aura: Homeward Wings', draw: 'auraWings', settings: { duration: 6, glow: 1, color: [.06, .86, .76], edge: [.62, 1.35, 1.2], width: .66, tall: 1.34, height: .52, back: .27, motes: 9 } },
  { id: 'auraRuneOrbit', name: 'Aura: Rune Orbit', draw: 'auraRunes', settings: {
    duration: 6, glow: 1, color: [.35, .85, 1.25], edge: [.45, .75, 1.2], count: 6, size: .3, radius: .85, height: 1.05,
    speed: .7, opacity: .9, ringRadius: .78, ringWidth: .035, ticks: 18, motes: 10 } },
  { id: 'auraFrostBreath', name: 'Aura: Frost Breath', draw: 'auraFrost', settings: {
    duration: 6, glow: 1, color: [.7, .88, 1.05], edge: [1, 1.25, 1.45], count: 14, size: .07, radius: .95, height: 1.9,
    speed: .45, opacity: .3, puffs: 9, puffSize: .9, breathEvery: 3.2, breathHeight: 1.62 } },
  // DUNGEON MAPS: the same frost, lying flat and wide around the feet
  { id: 'auraStillRing', name: 'Aura: Still Ring', draw: 'auraFrost', settings: {
    duration: 6, glow: 1.1, color: [.35, .6, 1.1], edge: [.8, 1.15, 1.45], count: 22, size: .06, radius: 1.35, height: .45,
    speed: .3, opacity: .42, puffs: 12, puffSize: .55, breathEvery: 9, breathHeight: .3 } }
);

// COMBO: the Gladiator's big third hit and the twinkle before it (js/fx/comboFx.js; colors and sizes in js/data/combos.js).
ANIMATIONS.push(
  { id: 'comboFinisher', name: 'Combo: arena finisher', draw: 'comboFinisher', settings: COMBOS.arena.look },
  { id: 'comboGlint', name: 'Combo: weapon glint', draw: 'comboGlint', settings: COMBOS.arena.glint },
);

export const SLOTS = [
  ['basic', 'Basic attack', 'strike'], ['Q', 'Cleave', 'cleave'], ['W', 'Spin Attack', 'spin'],
  ['E', 'Jump Attack', 'impact'], ['R', 'War Cry', 'warCry'], ['Space', 'Dodge', 'dodge'],
  ['2', 'Potion', 'potion']
];
const key = 'tf_animations_v1';
export function readAnimations() {
  const result = {};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const [slot] of SLOTS) {
      if (ANIMATIONS.some(a => a.id === saved?.[slot])) result[slot] = saved[slot];
    }
  } catch { /* Storage may be blocked. */ }
  return result;
}
export function saveAnimations(choices) {
  localStorage.setItem(key, JSON.stringify(choices));
}

// GRAPHICS: independent Animation Library layers. Paint is sRGB and can be
// overridden at play time. The caller supplies the live footprint and duration.
export const FINISH_PAINTS = {
  avalanche:{main:'#399eff', accent:'#c4f8ff', glow:'#79faff', intensity:1.55},
  broadside:{main:'#18cea8', accent:'#ffe4a4', glow:'#75ffde', intensity:1.35},
  cataclysm:{main:'#ff521e', accent:'#ffcf51', glow:'#ff9a31', intensity:1.65},
};
const finish = (id,name,draw,paint,options)=>({id,name,draw,settings:{paint,...options}});
const surge = {duration:1.2,radius:2,count:18,height:2.8};
const strike = { clearHero:true, duration:3.2,radius:3,lift:2.8,shardSize:.13,count:25,puffs:14,
  cracks:7,segments:6,thickness:.06,light:45,shake:.18,shakeDuration:.28,
  punch:.05,hold:.043,flash:.13,smoke:.44 };
ANIMATIONS.push(
  finish('snowVeil','Blizzard warning','surge',FINISH_PAINTS.avalanche,
    {...surge,blanket:true,radius:18,height:6,count:72}),
  finish('seaFuse','Spectral fuse','surge',FINISH_PAINTS.broadside,
    {...surge,count:10,height:1.7}),
  finish('forgeHeart','Furnace spiral','surge',FINISH_PAINTS.cataclysm,
    {...surge,height:4,count:36}),
  finish('iceRupture','Glacial rupture','rupture',FINISH_PAINTS.avalanche,
    {...strike,radius:12,lift:5,count:48,cracks:15,thickness:.11,light:180,shake:.29,punch:.071}),
  finish('seaRupture','Spectral detonation','rupture',FINISH_PAINTS.broadside,
    {...strike,radius:2,lift:2.2,count:14,cracks:6,puffs:8,light:42,punch:.036,flash:.08}),
  finish('forgeRupture','Furnace rupture','rupture',FINISH_PAINTS.cataclysm,
    {...strike,crown:18,radius:6,lift:5,shardSize:.19,count:62,puffs:26,light:160,shake:.38,cracks:12,punch:.075}),
);

// ULTIMATES: the big looks of every R (js/data/animationsUltimates.js, drawn by js/fx/ultimates.js)
ANIMATIONS.push(...ULTIMATE_ANIMATIONS);
ANIMATIONS.push(...SKILL_ANIMATIONS);   // SKILLS

// GRAPHICS: the animated tile overlay shares the warning and shelter colours
// between Floor Eruption and Cataclysm. These HDR triples use linear light.
export const FORGE_TILES = {
  warning:{main:[.55,.3,.02],accent:[1,.7,.06],glow:[1.2,.88,.12],intensity:1},
  lava:{main:[.55,.035,.006],accent:[.95,.1,.012],glow:[1.2,.17,.02],intensity:1},
  safe:{main:[.04,.3,.5],accent:[.1,.52,.78],glow:[.85,1.2,1.35],intensity:1},
  idle:[.5,.3,.12], ink:[.025,.01,.006],
};

// THE UNFINISHED (js/fx/unfinishedFx.js). Fire in torn bands of dark red, orange and yellow; warnings in hot rose with a dark rim, never in orange.
const slag = { color: [.40, .008, .030], edge: [1.12, .185, .085], shadow: [.040, .006, .035], foam: [1.1, .66, .36] };
ANIMATIONS.push(
  captain('unfinTelegraph', 'The Unfinished: a blow is coming', 'unfMark', { ...slag, shape: 'circle', duration: 1, radius: 3, length: 7, width: 2.2, span: 1.45 }),
  captain('unfinShine', 'Free hits on him', 'freeHitShine', { color: [1.0, .42, .06], edge: [1.25, 1.0, .5], shadow: [.2, .06, .01], haloStrength: .16, duration: 3, radius: 2.3, height: 4.4, count: 26, size: .22, pulse: 4, speed: .54, thickness: .07, opacity: .30 }),
  captain('unfinSeams', 'Quench: fire between the tiles', 'unfSeams', { ...slag, duration: 3.4, hit: 1.15, speed: 13, width: .85, length: 15, burn: 1.6 }),
  captain('unfinPath', 'The way his plate will fly', 'unfFlight', { ...slag, duration: 3, hit: 1.05, outFor: .7, hang: .2, backFor: .8, width: 1.9 }),
  captain('unfinSweep', 'Fire behind the blade', 'unfSweep', { ...slag, duration: .62, radius: 5.4, inner: 1.7, span: 2.7, height: 2.3, side: 1 }),
  captain('unfinCleave', 'The sword in the floor', 'unfCleave', { ...slag, duration: 1.7, radius: 2.5, length: 4.6 }),
  captain('unfinGush', 'Fire thrown up', 'unfGush', { ...slag, duration: .55, radius: 1.7, height: 2.1 }),
  captain('unfinScorch', 'What the wide swing leaves', 'unfScorch', { ...slag, duration: 4, radius: 6.2, inner: 3.5, span: 3.9 }),
  captain('unfinBlast', 'The Last Blow', 'unfBlast', { ...slag, duration: .95, from: 1.2, radius: 25, height: 3.7 }),
  captain('unfinCough', 'He chokes on his own fire', 'unfCough', { ...slag, duration: .55, radius: 1.5, height: 4.1 }),
  captain('unfinClang', 'The plate bites into an anvil', 'unfClang', { ...slag, duration: .6, radius: 3.0, height: 1.5, count: 17 }),
);
// THE LIGHTHOUSE CRAB (js/fx/crabFx.js, and the sand versions of the shared drawings in js/fx/tollFx.js). Warm sand, foam, lamp light.
const crabSand = { color: [.62, .47, .50], edge: [1.25, .82, .34], shadow: [.10, .06, .13], foam: [.70, .57, .60] };   // foam under .75: sand by moonlight, never plain white
ANIMATIONS.push(
  captain('crabTelegraph', 'Crab ground warning', 'sandWarn', { ...crabSand, color: [.92, .40, .10], edge: [1.25, .74, .26], shadow: [.10, .045, .10], shape: 'circle', duration: 1, radius: 3, innerRadius: 2, length: 7, width: 2.2, span: 1.45, thickness: .15, opacity: .86, pulse: 8, ticks: 11, hot: [1.5, .22, .07] }),
  captain('crabLane', 'Where he will roll', 'rollLane', { ...crabSand, color: [.66, .30, .08], edge: [1.4, .85, .28], hot: [1.5, .22, .07], duration: 1.15, length: 14, width: 5.3, warn: 1.15, speed: 12.5 }),
  captain('crabWave', 'The sand he throws up', 'rollWave', { ...crabSand, color: [.50, .35, .50], foam: [.84, .66, .64], shadow: [.17, .10, .30], duration: 2.4, length: 14, width: 5.3, speed: 12.5 }),
  captain('crabTrack', 'The groove he leaves', 'rollTrack', { ...crabSand, color: [.24, .16, .34], foam: [.72, .58, .62], duration: 4.2, length: 14, width: 5, speed: 12.5 }),
  captain('crabSweep', 'The claw sweeps', 'sweep', { ...crabSand, color: [.70, .44, .36], foam: [.92, .66, .42], duration: .48, radius: 4.9, span: 2.6, height: 1.7, side: 1 }),
  captain('crabCrash', 'The claw lands', 'clubFall', { ...crabSand, color: [.95, .50, .20], duration: 1.3, radius: 2.4, count: 9, splash: 1.2, spread: 2.2, lift: 2.4, shardSize: .10, shake: .2, shakeDuration: .24 }, { count: 11 }, { count: 13 }),
  captain('crabPlume', 'Sand flies up', 'crown', { ...crabSand, color: [.50, .38, .46], duration: .85, radius: 1.5, height: 2, teeth: 11, count: 18, spread: 2.4, lift: 2.4, shardSize: .09 }),
  captain('crabDust', 'Sand beside the barrel', 'sandPuff', { ...crabSand, color: [.52, .40, .50], foam: [.90, .76, .74], shadow: [.22, .15, .30], duration: .85, radius: 1 }),
  captain('crabScorch', 'Caught by the light', 'scorch', { ...crabSand, color: [1.2, .62, .16], edge: [1.4, 1.0, .5], hot: [1.5, .30, .07], duration: .8, radius: 1.7, count: 14, spread: 1.7, lift: 2.2, shardSize: .08 }),
  captain('crabGlint', 'The shell throws the light back', 'glint', { ...crabSand, color: [1.0, .55, .72], edge: [1.3, 1.14, .92], foam: [.50, 1.05, 1.0], duration: .75, radius: 3.4, count: 22, spread: 3.4, lift: 3.2, shardSize: .10 }),
);

// MOVES THAT MAKE YOU MOVE (switch `movingBosses`): water out of the floor where a shape has hit (js/fx/bossMoveFx.js, js/data/bossMoves.js).
// run = how much of the time passes until the last jet starts
ANIMATIONS.push(
  captain('tideSurf', 'Water shoots out of the yard', 'waterJets', { color: [.06, .74, .72], foam: [.86, 1.1, 1.02], shadow: [.01, .16, .24], duration: .9, height: 2.3, wide: .95, run: .28 }),
  captain('tollSurf', 'Water shoots out of the Toll House', 'waterJets', { color: [.05, .56, .66], foam: [.92, 1.02, .82], shadow: [.02, .10, .24], duration: .95, height: 2.7, wide: 1, run: .28 })
);
