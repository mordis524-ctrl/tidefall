// THE HUSH, final boss of the Ice Caverns: her model, her moves, her numbers, her room and her colors, all in one place.
// The fight: js/boss/hush.js. Room and feathers: js/boss/hushProps.js. Looks: js/fx/hushFx.js (settings in js/data/animations.js),
// js/fx/hushSkin.js (the light behind her mask) and js/fx/hushFrost.js (the frosted edge of the screen).
// Scenes: js/boss/acts/hush.js. She is met only by ?bossTest=hush for now.
const B = 'assets/models/blender/bosses/';

// ---------- model (made by tools/atelier/hush) ----------
export const HUSH_MODEL = { url: B + 'hush.glb', height: 7, alias: { walking: 'walk', running: 'walk', run: 'idle' }, dress: 'hush', glow: 0x6a6a6a, inkBack: .10, glowMap: B + 'hush_glow.webp', armGlow: B + 'hush_glaive_glow.webp', props: [
  { name: 'glaive', url: B + 'hush_glaive.glb', bone: 'weapon', length: 2.02, grip: -.06, ink: .0042, dir: [0, 0, 1], face: [1, 0, 0] }] };
// moves[name] = [clip, second its blow lands, options]: see js/data/newLooks.js. The seconds come from tools/atelier/hush/moves.py
export const HUSH_BODY = { model: 'bossHush', rig: 'sculpt', ownMoves: true, sculpt: { roar: 1.7, stride: 2.3, melee: { reach: 3.2 }, head: 'glaive', moves: {
  roar: ['vanish', .34, { rate: .5 }], melee: ['strike1', .55], melee2: ['strike2', .48], melee3: ['strike3', .70], Q: ['cut', 1.6], W: ['vanish', .62], reap: ['reap', 1.15], E: ['feathers', .80], R: ['silence', 3, { rate: 1 }],
  rise: ['rise', 2.35, { rate: 1 }], riseLate: ['rise', 0, { rate: 1, from: 3.8 }], fall: ['fall', 1.62, { rate: 1 }] } } };

// ---------- her room ----------
// floor = the frozen mirror in the middle: pale ice, so that black ice can be seen on it ([x, z, radius]). pillars = where the tall blocks of pale ice stand: near the walls, behind her, never between the camera and the middle. Her cuts go
// through them. A zone may bring its own as ZONE.hushRoom.
export const HUSH_ROOM = { floor: [0, 0, 11.8], pillars: [[-10.6, -8.2], [10.6, -8.2], [-12.6, .8], [12.6, .8], [-10.4, 9.4], [10.4, 9.4]] };

// ---------- the fight. Damage at boss level 1; seconds and metres. Lists = [phase 1, phase 2, phase 3] ----------
export const HUSH_KIT = {
  name: 'The Hush',
  colors: { danger: [.05, .05, .22], edge: [.75, 1.25, 1.5], safe: [1.45, 1.1, .35] },
  phases: { at: [.66, .33], banners: ['', 'Her mask is breaking', 'Nothing holds the light back now'] },
  speed: [1.12, 1.26, 1.4], cooldownScale: [.95, .78, .64], pause: [.52, .40, .30], rest: [1.05, .9, .75],
  firstUse: { Q: 1.6, W: 9, E: 4.5 },
  arena: { x: 0, z: 0, half: 15.6 },
  // the plain chain: a flat cut, a full turn, and one straight down. windup / again: seconds of warning
  melee: { reach: 3.5, damage: 60, cooldown: 1.2, windup: .7, again: .5, arcDeg: 160, range: 5.2, step: 1.9, look: 'hushTelegraph', sweep: 'hushSweep',
    third: { windup: .75, damage: 96, radiusM: 2.5, ahead: 4.8, near: 3.7, look: { warn: 'hushTelegraph', land: 'hushChop' } } },
  // farQ = a Clean Cut at somebody who keeps away: she comes back through
  strings: [
    { farQ: [['Q', 'Q']], hears: [['melee', 'melee3']], melee: [['melee', 'melee3'], ['melee'], ['melee', 'melee3']], Q: [['melee'], []], E: [['melee', 'melee3'], ['Q']] },
    { farQ: [['Q', 'Q'], ['Q', 'Q', 'melee']], hears: [['melee', 'melee3'], ['melee', 'Q']], melee: [['melee', 'melee3'], ['melee', 'Q']], Q: [['Q'], ['melee', 'melee3']], E: [['Q'], ['Q', 'melee3']], W: [[], ['melee']] },
    { farQ: [['Q', 'Q', 'Q'], ['Q', 'Q']], hears: [['melee', 'melee3', 'Q'], ['melee', 'Q']], melee: [['melee', 'melee3', 'Q'], ['melee', 'Q']], Q: [['Q'], ['Q', 'melee3']], E: [['Q', 'Q'], ['melee', 'melee3']], W: [['Q'], ['melee', 'melee3']] },
  ],
  // Q: she draws the blade back, and then she is on the other side of you and the cut is through the whole room
  Q: { name: 'Clean Cut', cooldown: 4.6, range: 13, windup: 1.55, again: 1, lengthM: 27, widthM: 3.6, damage: 110, past: 3.1, most: 14, stuckSeconds: [1.5, 1.35, 1.2], frost: { fromPhase: 2, seconds: 5, slow: .32 },
    loom: 5.2, look: { warn: 'hushTelegraph', cut: 'hushCut', frost: 'hushFrost' } },
  // W: she is gone, and only the prints in the frost show where she walks. Where the two prints stop side by side, she strikes all around her
  W: { name: 'Footsteps', cooldown: 14, range: 40, windup: .62, every: [.30, .27, .24], stepM: 1.25, seconds: [2.6, 2.0, 1.7], rounds: [1, 2, 3], strike: { windup: 1.4, radiusM: 6.4, damage: 112, glow: 2.4 }, near: 2.9, tired: 1.5,
    look: { puff: 'hushPuff', warn: 'hushTelegraph', ring: 'hushReap' } },
  // E: ice feathers rise off her, hang in the air and fall in a pattern. What stands near her afterward shines: roll through it and it flies back into her mask
  E: { name: 'Falling Feathers', cooldown: 7.2, range: 30, windup: .8, count: [8, 10, 12], hang: 1.05, first: 1.55, every: [.19, .15, .12], shown: 1.2, again: { fromPhase: 2, at: 1.5, count: [0, 5, 6], first: 1.15 }, radiusM: 2.15, damage: 100, spare: .8, stand: 6.5, chill: { seconds: 2, slow: .35 },
    kick: { near: 8.5, reachM: 1.15, flight: .30, stun: 3 }, look: { warn: 'hushMark', land: 'hushShatter', mask: 'hushMaskHit' } },
  // again = from phase 2 on she sends a few more after you, aimed at where you are by then
  // R: a hand before the mask, and there is no sound left. Three cuts as wide as the room. blows = the times of the clip `silence`: change both
  R: { name: 'Silence', castAtPhase: [2, 3], cooldown: 23, blows: [3, 4.5, 6], warn: 1.5, widthM: 5.4, lengthM: 34, damage: 112, loom: 5, crossFromPhase: 2, tick: .72, quiet: .75, tiredSeconds: 3.2,
    look: { warn: 'hushTelegraph', cut: 'hushGreat', mood: 'arenaTint' } },
  // she hears whoever hurts her from far away: when that has cost her this share of her health, she is gone and stands beside them, blade drawn
  hears: { fromM: 6, share: [.02, .018, .015], again: 2.4, vanish: .4, near: 2.7, windup: .7 },
  // her feathers turn aside a part of what comes from farther away than this (each hero's own distance)
  train: { fromM: 4.6, takes: .56 },
  // light = the pale light that stands behind her, so that black ice never drowns in the picture (strength per phase, size in metres)
  back: { light: [.46, .56, .72], sizeM: [4.4, 4.8, 5.6] },
  freeHits: { damageTaken: 1.5, look: 'hushOpen' },
  dizzy: 'bossDizzy',
  extraMoves: [{ key: 'melee', name: 'Three blows' }, { key: 'kick', name: 'Feather in her mask' }],
};

export const HUSH_LOOK = {
  ice: { light: '#7ea2d2', mid: '#4a72b8', deep: '#28448e', dark: '#16245c', ink: '#141338', frost: ['#8d9db4', .58] },
  black: { root: '#0b0828', mid: '#1c2a86', tip: '#62d4ff', spine: '#c8f6ff' },
  light: { core: [.62, .94, 1.08], glow: [.10, .52, 1.05], vein: [.12, .72, 1.05], rim: [.16, .62, 1.10] },
};
