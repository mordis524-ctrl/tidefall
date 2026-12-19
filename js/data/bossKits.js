// BOSS KITS: every boss's Q W E R (R = ultimate), phases, free-hits window and signature trick, one entry per boss.
// Change a number here and the fight changes. Damage values are at boss level 1; the Stats Editor's boss damage scales them.
// `look` = Animation Library ids (js/data/animations.js). Until a look exists there, the fight draws a simple stand-in
// (js/boss/bossStandIns.js), so the fight always reads clearly.
// Timings in seconds, distances in metres. Per-phase lists are [phase 1, phase 2, phase 3].
export const BOSS_KITS = {
  iceTroll: {
    name: 'Ice Giant',
    colors: { danger: [.16, .42, 1.05], edge: [1.05, 1.55, 2.2], safe: [1.5, 1.1, .3] },
    phases: { at: [.66, .33], banners: ['', 'The cold answers his roar!', 'A blizzard closes in!'] },
    speed: [1, 1.05, 1.18],          // move speed multiplier per phase
    cooldownScale: [1, .85, .7],     // ability cooldowns shrink as he gets meaner
    pause: [1.2, 1, .8],             // breather between moves
    arena: { x: 0, z: -1, radius: 20 },
    melee: { reach: 3.3, damage: 18, cooldown: 1.8 },

    // Frost Charge (gap closer): if you keep your distance he lowers his head and rushes you.
    charge: { minRange: 11, cooldown: 9, windup: .75, speed: 14, lengthM: 17, widthM: 2.2, damage: 22, knockback: 4,
      look: { warn: 'bossTelegraph' } },

    Q: { name: 'Spike Trail', cooldown: 7, range: 16, windup: .9, lengthM: 15, widthM: 1.7,
      trails: [1, 2, 3], spreadDeg: 22, spikeEvery: 1.15, spikeDelay: .075, damage: 24,
      look: { warn: 'bossTelegraph', creep: 'iceFrostCreep', spike: 'iceSpike' }, sound: 'iceSpike' },

    W: { name: 'Hammer Slam', cooldown: 9, range: 7, windup: 1.2, radiusM: 4.4, damage: 38, damagePerPhase: 8,
      mist: { speed: 6.5, maxRadius: 17, width: .9, damage: 18 },
      stuckSeconds: 3,                 // the free-hits window: hammer stuck in the ice
      look: { warn: 'bossTelegraph', runes: 'iceHammerRunes', crack: 'iceCrack', mist: 'iceMistRing' }, sound: 'iceCrack' },

    E: { name: 'Icefall', fromPhase: 2, cooldown: 13, icicles: [0, 8, 11], aimed: 3, markSeconds: [1.1, 1.7],
      radiusM: 1.5, damage: 26, chunkSeconds: 4.5, chunkRadiusM: .95,
      look: { mark: 'icicleMark', burst: 'icicleBurst', chunk: 'iceChunk', mood: 'arenaTint' }, sound: 'icicle' },

    R: { name: 'Avalanche', castAtPhase: [2, 3], cooldown: 34, windup: 2.8, safeCircles: 3, safeRadiusM: 2.5,
      damage: 30, freezeSeconds: 2, dizzySeconds: 4,
      look: { warn: 'bossTelegraph', glacier: 'glacierDrop', safe: 'safeCircle', frozen: 'frozenSolid', dizzy: 'bossDizzy', mood: 'arenaTint' },
      sound: 'glacier' },

    // Phase 3: an icy crust creeps in from the edges; standing in it hurts.
    blizzard: { fromPhase: 3, startRadius: 21, endRadius: 9.5, shrinkSeconds: 45, damagePerSecond: 9,
      look: { edge: 'blizzardCrust' } },

    // Free hits: the same gold shine on every boss. He takes extra damage while it shows.
    freeHits: { damageTaken: 1.5, look: 'freeHitShine' },
    // Signature trick: charging into a leftover ice chunk stuns him.
    chunkStun: { seconds: 2.6 },
  },
};
