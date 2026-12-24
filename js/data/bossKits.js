// BOSS KITS: every boss's Q W E R (R = ultimate), phases, free-hits window and signature trick, one entry per boss.
// Change a number here and the fight changes. Damage values are at boss level 1; the Stats Editor's boss damage scales them.
// `look` = Animation Library ids (js/data/animations.js). Until a look exists there, the fight draws a simple stand-in
// (js/boss/bossStandIns.js), so the fight always reads clearly.
// Timings in seconds, distances in metres. Per-phase lists are [phase 1, phase 2, phase 3].
import { NEW } from './newLooks.js';
import { makeFair } from './bossFair.js';
import { VESPER_KIT } from './vesperlock.js';
import { ORREN_KIT } from './duskGuardian.js';
import { TOLL_KIT } from './tollkeeper.js';
import { HUSH_KIT } from './hush.js';
import { UNFIN_KIT } from './unfinished.js';
import { CRAB_KIT } from './lighthouseCrab.js';
export const BOSS_KITS = {
  hush: HUSH_KIT,   // The Hush: js/data/hush.js
  unfinished: UNFIN_KIT,   // The Unfinished: js/data/unfinished.js
  lighthouseCrab: CRAB_KIT,   // js/data/lighthouseCrab.js
  tollkeeper: TOLL_KIT,   // The Tollkeeper has a file of his own: js/data/tollkeeper.js
  orren: ORREN_KIT,   // the guardian of the castle gate: js/data/duskGuardian.js
  vesperlock: VESPER_KIT,   // he has a file of his own: js/data/vesperlock.js
  iceTroll: {
    name: 'Ice Giant',
    colors: { danger: [.16, .42, 1.05], edge: [1.05, 1.55, 2.2], safe: [1.5, 1.1, .3] },
    phases: { at: [.66, .33], banners: ['', 'The ceiling starts to fall', 'Blizzard. Keep to the middle'] },
    speed: [1, 1.05, 1.18],          // move speed multiplier per phase
    cooldownScale: [1, .85, .7],     // ability cooldowns shrink as he gets meaner
    pause: [1.2, 1, .8],             // breather between moves
    arena: { x: 0, z: -1, radius: 20 },
    melee: { reach: 3.3, damage: 23, cooldown: 1.8 },

    // Frost Charge (gap closer): if you keep your distance he lowers his head and rushes you.
    charge: { minRange: 11, cooldown: 9, windup: .75, speed: 14, lengthM: 17, widthM: 2.2, damage: 24, knockback: 4,
      look: { warn: 'bossTelegraph' } },

    Q: { name: 'Spike Trail', cooldown: 7, range: 16, windup: .9, lengthM: 15, widthM: 1.7,
      trails: [1, 2, 3], spreadDeg: 22, spikeEvery: 1.15, spikeDelay: .075, damage: 26,
      look: { warn: 'bossTelegraph', creep: 'iceFrostCreep', spike: 'iceSpike' }, sound: 'iceSpike' },

    W: { name: 'Hammer Slam', cooldown: 9, range: 7, windup: 1.2, radiusM: 4.4, damage: 42, damagePerPhase: 9,
      mist: { speed: 6.5, maxRadius: 17, width: .9, damage: 20 },
      stuckSeconds: 3,                 // the free-hits window: hammer stuck in the ice
      look: { warn: 'bossTelegraph', runes: 'iceHammerRunes', crack: 'iceCrack', mist: 'iceMistRing' }, sound: 'iceCrack' },

    E: { name: 'Icefall', fromPhase: 2, cooldown: 13, icicles: [0, 8, 11], aimed: 3, markSeconds: [1.1, 1.7],
      radiusM: 1.5, damage: 29, chunkSeconds: 4.5, chunkRadiusM: .95,
      look: { mark: 'icicleMark', burst: 'icicleBurst', chunk: 'iceChunk', mood: 'arenaTint' }, sound: 'icicle' },

    R: { name: 'Avalanche', castAtPhase: [2, 3], cooldown: 34, windup: 2.8, safeCircles: 3, safeRadiusM: 2.5,
      damage: 33, freezeSeconds: 2, dizzySeconds: 4,
      look: { warn: 'snowVeil', impact: 'iceRupture', glacier: 'glacierDrop', safe: 'safeCircle', frozen: 'frozenSolid', dizzy: 'bossDizzy', mood: 'arenaTint' },
      sound: 'glacier' },

    // Phase 3: an icy crust creeps in from the edges; standing in it hurts.
    blizzard: { fromPhase: 3, startRadius: 21, endRadius: 9.5, shrinkSeconds: 45, damagePerSecond: 10,
      look: { edge: 'blizzardCrust' } },

    // Free hits: the same gold shine on every boss. He takes extra damage while it shows.
    freeHits: { damageTaken: 1.5, look: 'freeHitShine' },
    // Signature trick: charging into a leftover ice chunk stuns him.
    chunkStun: { seconds: 2.6 },
    extraMoves: [{ key: 'charge', name: 'Charge' }],   // shown in the boss test panel
  },

  // THE DROWNED CAPTAIN, Drowned Keep (js/boss/drownedCaptain.js). Colors: sea green and lantern gold. The sea is to the south (+z).
  captain: {
    name: 'Drowned Captain',
    colors: { danger: [.03, .55, .45], edge: [1.5, 1.35, .55], safe: [1.5, 1.1, .3] },
    phases: { at: [.66, .33], banners: ['', 'All hands on deck!', 'The tide rises!'] },
    speed: [1, 1.08, 1.25],
    cooldownScale: [1, .85, .72],
    pause: [1.1, .95, .8],
    firstUse: { Q: 4.5, W: 2.5, E: 6 },         // seconds into the fight before each move can come (Tide Surge opens the fight)
    arena: { x: 0, z: 0, half: 16.5 },          // the courtyard inside the walls
    melee: { reach: 2.8, damage: 21, cooldown: 1.6 },

    // Q: hurls his anchor on a chain, then yanks himself to where it landed.
    Q: { name: 'Anchor Throw', cooldown: 7, range: 15, minThrowM: 6, windup: .8, flight: .45, radiusM: 2.2, damage: 29,
      pause: .35, yankSpeed: 18, yankWidthM: 1.8, yankDamage: 20, wrenchSeconds: 2.2,
      look: { warn: 'tideTelegraph', crash: 'anchorCrash' } },

    // W: barnacle columns rise, then a wall of water rolls in from the sea. Get behind a column (north side of it).
    W: { name: 'Tide Surge', cooldown: 15, columns: [3, 4, 4], columnRadiusM: .75, columnRise: .7, columnLinger: 6,
      waveDelay: 2.4, waveSpeed: 9, waveFrom: 19, waveTo: -19, damage: 37, knockback: 3, shadowM: .55,
      look: { wave: 'tideWave', warn: 'tideTelegraph' } },

    // E: drowned sailors climb out of the tide pools.
    E: { name: 'Call the Crew', cooldown: 17, count: [3, 4, 6], crew: ['sailor', 'sailor', 'skeleton', 'archer'], maxAlive: 8,
      look: { splash: 'tideSplash' } },

    // R: a ghost ship rises offshore and fires three salvos across the courtyard. Find the gaps.
    R: { name: 'Ghost Ship Broadside', castAtPhase: [2, 3], cooldown: 36, rise: 1.8, salvos: 3, salvoEvery: 1.5,
      shotsPerSalvo: 8, gaps: 2, warnSeconds: 1.25, radiusM: 2, damage: 31, saluteSeconds: 3,
      look: { ship: 'ghostShip', charge: 'seaFuse', impact: 'seaRupture', warn: 'tideTelegraph', shot: 'cannonShot', blast: 'cannonBlast', mood: 'arenaTint' } },

    // Phase 3: the courtyard floods ankle-deep. You slow down, he speeds up.
    flood: { fromPhase: 3, rise: 2.5, playerSpeed: .72, look: { water: 'floodWater' } },

    freeHits: { damageTaken: 1.5, look: 'freeHitShine' },
    // Signature trick: if his anchor's chain crosses a barnacle column it snags; he yanks himself into the stone and is stunned.
    snagStun: { seconds: 2.6, dizzy: 'bossDizzy' },
  },

  // THE FORGE TYRANT, Ember Depths (js/boss/forgeTyrant.js). Colors: orange and molten gold.
  // Stand-in model: the troll tinted molten (ENEMIES.emberTyrant). Swap `model` there when the owner's Meshy fire boss is in.
  emberTyrant: {
    name: 'Forge Tyrant',
    // Warnings are amber/yellow with dark outlines and safe spots cool cyan, so both read against the red lava.
    colors: { danger: [.85, .5, .04], edge: [1.25, 1, .22], safe: [.6, 1.05, 1.25] },
    phases: { at: [.66, .33], banners: ['', 'The forge roars. Watch the floor', 'Embers rain down. Keep moving'] },
    speed: [1, 1.06, 1.22],
    cooldownScale: [1, .85, .72],
    pause: [1.1, .95, .8],
    floor: { x: 0, z: -1, half: 17, tile: 2.1 },     // hex tiles over the walkable floor (radius = centre to corner, metres)
    melee: { reach: 3.2, damage: 23, cooldown: 1.8 },

    // Q: lobs molten blobs that leave burning puddles.
    Q: { name: 'Magma Lob', cooldown: 6, range: 15, blobs: [3, 4, 5], spread: 3.2, warnSeconds: 1.15, radiusM: 1.6, damage: 24,
      puddleSeconds: 5, puddleRadiusM: 1.35, puddleDps: 11, heat: 20,
      look: { warn: 'emberTelegraph', shot: 'magmaLob', splash: 'magmaSplash', puddle: 'magmaPuddle' } },

    // W: a wide cone of fire in front of him.
    W: { name: 'Flame Sweep', cooldown: 8, range: 7.5, spanDeg: 110, windup: 1.05, damage: 35, damagePerPhase: 7, heat: 25,
      look: { warn: 'emberTelegraph', fire: 'flameSweep' } },

    // E: hex tiles glow in a pattern, then turn to lava. Hop to the dark tiles.
    E: { name: 'Floor Eruption', cooldown: 13, warnSeconds: [1.7, 1.5, 1.35], lavaSeconds: 2.6, touchDamage: 22, tickDamage: 13, heat: 25 },

    // R: tiles turn to lava in a spiral from the edges in, until only a few safe tiles are left.
    R: { name: 'Cataclysm', castAtPhase: [2, 3], cooldown: 40, spiralSeconds: 5, warnSeconds: .9, holdSeconds: 2.2, safeTiles: 3,
      touchDamage: 24, tickDamage: 15, heat: 40, look: { mood: 'arenaTint', safe: 'forgeSafe', charge: 'forgeHeart', impact: 'forgeRupture' } },

    // Phase 3: meteors fall everywhere and he moves faster.
    emberRain: { fromPhase: 3, every: 1.25, aimed: .5, warnSeconds: .95, radiusM: 1.5, damage: 20,
      look: { warn: 'emberTelegraph', shot: 'meteor', blast: 'magmaSplash' } },

    // Free hits: when his heat fills up he overheats, vents steam and cools to rock.
    heat: { max: 100, perSecondPhase3: 3, overheatSeconds: 3.5, warnAt: 70, look: { steam: 'steamBurst' } },
    // Signature trick: lure him over a steam vent while he is hot and he cools early.
    vent: { radiusM: 1.6, minHeat: 35, coolSeconds: 3 },
    extraMoves: [{ key: 'overheat', name: 'Overheat' }],
    freeHits: { damageTaken: 1.5, look: 'freeHitShine' },
  },
};
// FAIR FIGHTS: harder hits, warnings on every hit, strings and openings (js/data/bossFair.js, switch in js/data/newLooks.js)
if (NEW.fairFights) makeFair(BOSS_KITS);
