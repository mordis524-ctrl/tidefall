// VESPERLOCK, the door that is a boss: where his door stands, his model, his moves, his numbers and his colors, all in one place.
// The fight: js/boss/vesperlock.js. Things he leaves in the room: js/boss/vesperProps.js. Looks: js/fx/vesperFx.js + js/fx/vesperGlass.js
// (settings in js/data/animations.js). Scenes: js/boss/acts/vesperlock.js. His door and the way to wake him: js/bellwake/shutGate.js.
// Switch: `vesperlock` in js/data/newLooks.js. Tests: ?bossTest=vesperlock and ?play&zone=bellwake&valeSpot=vesper&new=vesperlock.
const B = 'assets/models/blender/bosses/';

// ---------- how strong he is: THE ONE NUMBER ----------
export const VESPER_LEVEL = 35;   // he stands at the hero's level, but never under this

// ---------- where (metres in Bellwake Vale, x east, z south) ----------
export const VESPER_PLACE = {
  door: [64, -64.5], facing: 0,            // the door looks south, at the camera
  arena: { x: 64, z: -54, r: 15.5 },       // he keeps you in this circle while you fight
  view: 1.3, north: 1.9,                   // the camera in this fight: how much further back, how far it looks north
  start: 1.5,                              // he comes this far out of the arch when he wakes
  chest: [64, -57],
  // three pairs of prints, from the farthest (smallest) to the sill. at = metres in front of the door, side = to the side, size = metres long, turn = radians
  prints: [{ at: 9.6, side: -1.7, size: .84, turn: .30 }, { at: 7, side: -.75, size: .98, turn: .16 }, { at: 4.4, side: -.1, size: 1.12, turn: .03 }],
  step: 1.05,                              // this close to a pair counts as walking over it
  sill: 2.75,                              // this close to the shut door wakes him once all three are lit
  forget: 34,                              // go this far away and the prints go dark again
  trees: 17.5, lamps: 13,                  // no tree, no road lamp this close to the middle of the circle
  lanternTree: { from: [55, -62], to: [53, -69.5] },   // this one stood in the way
};

// ---------- model (made by tools/atelier/vesperlock.py; the wings are the leaves of the one boss door, so both are shown at the same size) ----------
export const VESPER_MODEL = { url: B + 'vesperlock.glb', height: 4.875, alias: { walking: 'walk', running: 'walk', run: 'idle' }, dress: 'vesper' };
// moves[name] = [clip, second its blow lands, options]: see js/data/newLooks.js
export const VESPER_BODY = { model: 'bossVesperlock', rig: 'sculpt', ownMoves: true, tint: undefined, sculpt: { roar: 1.6, stride: 1.05, melee: { reach: 3.4 }, moves: {
  roar: ['roar', 1.08], melee: ['attack', .917], Q: ['key_turn', 1.25], W: ['bar_the_way', 1.25], E: ['threshold', 1.583], R: ['last_entry', 2.75],
  wake: ['wake', 0, { rate: 1.3 }], wakeLate: ['wake', 0, { rate: 1.3, from: 1.7 }], sleep: ['asleep', 0, { rate: 1 }], fold: ['last_entry', 0, { rate: 1 }] } } };

// ---------- the fight. Damage at boss level 1; seconds and metres. Lists = [phase 1, phase 2, phase 3] ----------
// For a Warrior of his level: a plain blow about 11% of the health, a normal move 20 to 25%, the leap and the wall 35 to 40%.
export const VESPER_KIT = {
  name: 'Vesperlock',
  colors: { danger: [.02, .55, .5], edge: [.6, 1.4, 1.2], safe: [1.45, 1.1, .35] },
  phases: { at: [.66, .33], banners: ['', 'He leaves doors where he lands', 'The last entry'] },
  speed: [1, 1.1, 1.22], cooldownScale: [1, .9, .8], pause: [.75, .62, .5], rest: [1.55, 1.4, 1.3],
  firstUse: { Q: 2.4, W: 6, E: 99 },
  // the plain claw: a short, straight stab
  melee: { reach: 3.6, damage: 34, cooldown: 1.15, windup: .92, again: .64, arcDeg: 74, range: 5.2, step: 1.6, look: 'vesperTelegraph' },
  strings: [
    { melee: [['melee'], ['melee', 'melee'], ['Q']], Q: [[], ['melee']], W: [['melee'], []] },
    { melee: [['melee', 'Q'], ['melee', 'melee']], Q: [['melee', 'melee'], ['W']], W: [['Q'], ['melee']], E: [['Q'], ['melee', 'melee']] },
    { melee: [['melee', 'Q'], ['W']], Q: [['W'], ['melee', 'melee']], W: [['Q'], ['melee', 'Q']], E: [['W'], ['melee', 'Q']] },
  ],
  // Q: his left shoulder goes back, then the claw sweeps everything but the place behind that shoulder. turn = where the middle of the fan
  // lies next to the way he looks, spanDeg = how wide it is
  Q: { name: 'Key Turn', cooldown: 6.5, range: 6.5, windup: 1.25, again: 1.1, radiusM: 7.4, turnDeg: -42, spanDeg: 206, damage: 70, look: { warn: 'vesperTelegraph', key: 'vesperKey', land: 'vesperSweep' } },
  // W: two doors slam together along a lane around you. The ends of the lane stay open
  W: { name: 'Bar the Way', cooldown: 10, range: 12, windup: 1.25, again: 1.12, halfM: 4.3, lengthM: 8, damage: 72, look: { warn: 'vesperTelegraph', doors: 'vesperBars' } },
  // E, from phase 2: he leaps at you. What he stamps into the floor stays: a threshold that remembers which way you crossed it
  E: { name: 'Threshold', cooldown: 9.5, range: 15, windup: 1.58, radiusM: 3.2, damage: 104, liftM: 2.2, landM: 2.5, stuckSeconds: .95, fromPhase: 2, look: { warn: 'vesperTelegraph', land: 'vesperStamp' } },
  // R, from phase 3: he folds shut and a wall of light bursts out of the lock. aim = seconds in which he still turns after you
  R: { name: 'Last Entry', castAtPhase: [3], cooldown: 17, windup: 2.75, aim: 1.5, backM: 3, widthM: 15, lengthM: 28, speed: 10.5, thickM: 1.1, damage: 116, walls: [1, 2], gap: .95, tiredSeconds: 1.1, dusk: { color: [.035, .03, .16], strength: .36 }, look: { warn: 'vesperRoad', mood: 'arenaTint', burst: 'vesperLatch', safe: 'vesperSafe' } },
  print: { radiusM: 1.5, crossM: .95, armM: 1.65, life: 30, most: 2, facing: .3 },   // crossM: you crossed it, armM: how far away you must have been. facing: how well the arrow must point at him (1 = exactly)
  freeHits: { damageTaken: 1.5, look: 'freeHitShine' },
  // Signature trick: his own wall goes in through your door, comes out behind him, and he is on his knees
  trick: { seconds: 3.5, wait: .42, behindM: 5, speed: 13, dizzy: 'bossDizzy' },
  extraMoves: [{ key: 'melee', name: 'Claw' }, { key: 'print', name: 'Your door' }, { key: 'trick', name: 'The trick' }],
};

// what he gives (js/stones/weaponDrops.js, js/treasure.js do the rest). Oranges: BOSS_TABLES in js/data/oranges.js
export const VESPER_LOOT = { aura: 'homewardWings', again: false };   // again: false = once he is beaten his door stays shut for this hero

export const VESPER_LOOK = {
  mint: '#5dffe0', brass: ['#5a2f1c', '#b8702c', '#f0b050', '#ffe9ae'],
  glass: { mint: [.02, .60, .52], teal: [.01, .20, .28], rose: [.62, .035, .14], plum: [.19, .03, .30], amber: [.80, .30, .04], brass: [.58, .24, .045], gleam: [.98, .66, .26], ink: [.030, .008, .062], light: [.30, 1.02, .88] },
  wrong: [.95, .05, .16],
};
