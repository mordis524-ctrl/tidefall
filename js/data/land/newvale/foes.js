// HALFSTORM'S OWN CREATURES, as data (docs/NEWBELLWAKE.md, "Step 3"). Brains: js/land/foes/valeBrains.js. Bodies: js/land/foes/valeBodies.js. Camps: camps.js next door.
// The words are those of js/data/land/bloomFoes.js: like = whose health, damage, speed, experience, gold and soul it has, tough and bite = times that health and that damage.
// Heroes here are level 1 to 8, so nobody needs the big factors of the later lands.
import { foesOf } from '../redmoonFoes.js';
const own = { puppet: true, rig: 'puppet', ownMoves: true, steady: true };
export const VALE_FOES = {
  pincher: { ...own, name: 'Pincher', like: 'sailor', tough: 1.35, bite: 1, tall: .95, size: 1.15, spd: [2.3, 2.8] },
  gullet: { ...own, name: 'Gullet', like: 'archer', tough: 1.5, bite: .85, tall: 1.5, size: 1, ranged: true, range: 9, spd: [2.2, 2.7] },
  rammer: { ...own, name: 'Rammer', like: 'crab', tough: .75, bite: .8, tall: 2.0, size: 1.6, kbMul: .35, spd: [2.4, 2.8], xp: 26 },
  snatcher: { ...own, name: 'Snatcher', like: 'skeleton', tough: 1.7, bite: 1, tall: 1.55, size: .95, spd: [3.3, 3.9], xp: 18 },
  rotjaw: { ...own, name: 'Rotjaw', like: 'crab', tough: .95, bite: .95, tall: .95, size: 1.4, kbMul: .3, spd: [2.0, 2.4], xp: 30 },
  cur: { ...own, name: 'Cur', like: 'crab', tough: 1.35, bite: 1.05, tall: 1.8, size: 1.5, kbMul: .4, spd: [3.6, 4.1], atkCd: 1.4, xp: 44 },
  // rare, worth about a level early on, and it only wants to get away
  pearl: { ...own, name: 'Pearl Pincher', like: 'sailor', tough: .9, bite: 0, tall: .7, size: .8, spd: [4.3, 4.6], xp: 250, noRare: true, soft: true },
};
export const valeFoes = list => foesOf(VALE_FOES, list);

// What they do. Meters and seconds. wind = how long the warning shows. hurt = share of the creature's damage.
export const VALE_MOVES = {
  pincher: { snip: { wind: .62, reach: 1.75, lunge: 1.1, len: 2.5, wide: 1.5, hurt: 1, rest: 1.35 }, side: 2.7, sway: 1.5 },
  gullet: { spit: { wind: .85, fly: .75, r: 1.45, hurt: 1, every: [2.6, 3.8], from: 3.4, to: 10 }, peck: { wind: .55, reach: 1.9, hurt: .8, rest: 1.3 }, keep: 5.2 },
  rammer: { paw: { wind: .95, from: 3.2, to: 10.5, every: [3.2, 5] }, run: { len: 10, wide: 1.6, speed: 10.5, hurt: 1.15, push: 2.6 }, butt: { wind: .6, reach: 2, hurt: .8, rest: 1.2 }, dizzy: { seconds: 2.1, mul: 1.5 } },
  snatcher: { slash: { wind: .52, reach: 2.1, hurt: .65, again: .34, rest: 1.3 }, back: { seconds: .42, speed: 7.5 }, side: 3.4, jumpOut: { near: 7.5 }, steals: 6 },
  rotjaw: { hidden: { near: 4.4, sink: .37 }, lunge: { wind: .5, first: .72, len: 4.2, wide: 1.5, fly: .26, hurt: 1.25, from: 3.8, rest: 1.7, hold: .5 }, stuck: { seconds: 1.7, mul: 1.5 } },
  cur: { leap: { wind: .62, from: 3, to: 7.5, air: .38, r: 1.7, hurt: 1.15, every: [2.8, 4.2] }, bite: { wind: .5, reach: 2.1, hurt: .8, again: .4, rest: 1.05 }, circle: 3.6 },
  pearl: { sees: 9, seconds: 9, dig: 1.0, run: 1 },
};

// ---------- bodies: one file each. height = meters from the ground to the top of his back or head, standing. clips = [name in the file, seconds loop speed] by state.
// `at: [from, to]` = the share of the clip that belongs to this state, driven by the state's own clock, so a blow always lands when the picture says so.
// stride = how much farther legs and arms swing than in the clip (they ran stiffly). paint: lift = brighter, rim and edge = light on the edges, eyes = strong reds shine. tuck = bones that shrink into the body while it plays a log.
const F = 'assets/models/blender/newvale/foes/';
// Sculpts that are here. A creature without one simply isn't there: its camps stay empty and nothing is asked from the server.
export const HAVE = new Set(['pincher', 'gullet', 'rammer', 'snatcher', 'rotjaw', 'cur']);
const walk = { idle: ['idle'], walk: ['walking'], run: ['running'], graze: ['idle'], hit: ['hit'], death: ['death'] };
// `&standins`: a test without the real sculpts. The creatures of the crystal cavern (ChatGPT, Dec 26) play the parts, so the fights can already be felt. Never for players.
const PLAY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('standins'), CAVE = 'assets/models/blender/cavern/', PART = { pincher: 'grubber', gullet: 'spitjaw', rammer: 'grubber', snatcher: 'claimjumper', rotjaw: 'slick', cur: 'slick' };
export const VALE_BODIES = {
  pincher: { file: F + 'pincher.glb', tall: .95, bob: .05, roll: .10, stride: 1.35, paint: { rim: '#ffb088', edge: .30 }, moves: { ...walk, wind: ['attack', 0, .5], snip: ['attack', .5, 1] }, death: 'flip' },
  gullet: { file: F + 'gullet.glb', tall: 1.5, bob: .09, roll: .10, pitch: .05, stride: 1.4, moves: { ...walk, wind: ['attack', 0, .55], spit: ['attack', .55, 1], peck: ['attack', 0, 1] }, stone: /stone|pebble|rock/i },
  rammer: { file: F + 'rammer.glb', tall: 2.0, bob: .13, pitch: .08, stride: 1.4, paint: { lift: 1.22, rim: '#ffb27a', edge: .30 }, moves: { ...walk, wind: ['attack', 0, .45], charge: ['charge', 1.35], butt: ['attack', 0, 1], dizzy: ['hit', 0, .7] } },
  snatcher: { file: F + 'snatcher.glb', tall: 1.55, bob: .11, lean: .30, roll: .09, stride: 1.55, moves: { ...walk, wind: ['attack', 0, .5], slash: ['attack', .5, 1], back: ['running', -1] } },
  rotjaw: { file: F + 'rotjaw.glb', tall: .95, bob: .04, roll: .07, stride: 1.35, tuck: /^(Head|Tail|\d-?1Thigh)$/, moves: { ...walk, hidden: ['hidden', .5], wind: ['attack', 0, .4], lunge: ['lunge', .2, 1], stuck: ['hit', 0, .6] } },
  cur: { file: F + 'cur.glb', tall: 1.8, bob: .15, pitch: .13, stride: 1.6, paint: { lift: 2.7, rim: '#a8bcff', edge: .85, eyes: 3 }, moves: { ...walk, stalk: ['stalk'], wind: ['stalk', .6], leap: ['running', 1.3], land: ['attack', .5, 1], bite: ['attack', 0, 1] } },
  pearl: { file: F + 'pincher.glb', tall: .7, bob: .07, roll: .12, stride: 1.35, paint: { pearl: true }, moves: { ...walk, dig: ['hit', 0, 1] }, death: 'flip' },
};
if (PLAY) for (const b of Object.values(VALE_BODIES)) b.file = CAVE + PART[b.file.match(/(\w+)\.glb/)[1]] + '.glb';
export const sculpted = kind => VALE_BODIES[kind].have || PLAY || HAVE.has(VALE_BODIES[kind].file.match(/(\w+)\.glb/)[1]);
