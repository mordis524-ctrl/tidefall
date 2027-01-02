// THE ROCK CRAB FIGHT (switch `rockCrab`, docs/ROCKCRAB.md): every number, place, word and color. Pure, imports nothing but the helper that makes creatures out of a table.
// The way down from the fire to the raft beach with small crabs, and the big one at the raft. Code: js/evershore/crabFight/ (the way, the signs, Minnow, the light), js/boss/rockCrab.js (the big one).
// Meters: x east, z south. Seconds. Nothing of the story stands here, this project is public.
import { foesOf } from './land/redmoonFoes.js';

// ---------- the small ones: three sizes of Halfstorm's beach crab ----------
const own = { puppet: true, rig: 'puppet', ownMoves: true, steady: true, like: 'sailor', noRare: true, soft: true };
export const CRAB_FOES = {
  hillCrab: { ...own, name: 'Pincher', tough: 1, bite: 1, tall: .72, size: .95, half: .85 /* half the width in meters, claws too */, kbMul: .7, spd: [3.0, 3.5], xp: 4 },
  sandCrab: { ...own, name: 'Pincher', tough: 1, bite: 1, tall: 1.12, size: 1.35, half: 1.5, kbMul: .35, spd: [2.5, 2.8], xp: 7 },
  clawCrab2: { ...own, name: 'Old Pincher', tough: 1, bite: 1, tall: 1.65, size: 1.95, half: 2.2, kbMul: .12, spd: [2.1, 2.3], xp: 14 },
  rockCrab: { ...own, name: 'Big Rock Crab', tough: 1, bite: 1, tall: 3.6, size: 4.5, half: 3.0, kbMul: 0, spd: [2.4, 2.4], xp: 60, giant: true, noBlood: true },
};
export const crabFoes = list => foesOf(CRAB_FOES, list);
// hp, dmg at his level 1, whatever the table above says. near = starts a blow from here · r, ahead = where the claw lands · lift = the claw goes up (one sees it coming) · first = the same for the very first blow of all
// slam = until it is down · stuck = it stays in the sand, that is when one hits back · rest = before the next one · armor = share of a blow that gets through from the front while it isn't stuck
export const SMALL = {
  hillCrab: { hp: 62, dmg: 9, near: 1.75, r: 1.05, ahead: .95, lift: .85, slam: .15, stuck: 1.0, rest: 1.3, armor: 1 },
  sandCrab: { hp: 135, dmg: 15, near: 2.25, r: 1.45, ahead: 1.3, lift: 1.0, slam: .16, stuck: 1.5, rest: 1.3, armor: 1 },
  clawCrab2: { hp: 250, dmg: 24, near: 3.0, r: 2.05, ahead: 1.85, lift: 1.15, slam: .17, stuck: 1.9, rest: 1.2, armor: .6 },
};
export const FIRST_LIFT = 1.9, DIG = .75, RUN = 6.5;          // the first blow of the whole fight comes this slowly · out of the sand · how fast they run into the sea at the end
const F = 'assets/models/blender/newvale/foes/pincher.glb', R = 'assets/models/blender/bosses/rockcrab.glb';
const walk = { idle: ['idle'], walk: ['walking'], run: ['running'], graze: ['idle'], hit: ['hit'], death: ['death'], lift: ['attack', 0, .46], slam: ['attack', .46, .60], stuck: ['attack', .60, .74], busy: ['attack', .55], flee: ['running', 1.7], up: ['idle'] };
const small = (tall, color, lift = 1) => ({ file: F, tall, bob: .05, roll: .10, stride: 1.4, paint: { rim: color, edge: .34, lift }, moves: walk, death: 'flip' });
export const CRAB_BODIES = {
  hillCrab: small(.72, '#ffb088', 1.14), sandCrab: small(1.12, '#ffb088', 1.08), clawCrab2: small(1.65, '#ffd0a0'),
  // the big one. [clip, from, to] = the clip follows the clock of the state (share of its length) · [clip, speed] = it runs by itself
  rockCrab: { file: R, have: true, tall: 3.6, paint: { rim: '#9fd6ff', edge: .30, lift: 1.12 }, moves: {
    rock: ['rise', 0, .0001], rise: ['rise', 0, 1], wait: ['idle', 1], go: ['walk', 1.45], turn: ['walk', 1.2], roar: ['roar', 0, 1], slam: ['slam', 0, 1], snap: ['snap', 0, 1], rushWind: ['rushWind', 0, 1], rush: ['rush', 1.25], rushEnd: ['rushEnd', 0, 1], dizzy: ['stunned', 1],
    fold: ['fold', 0, 1], folded: ['folded', 1], unfold: ['unfold', 0, 1], crack: ['crack', 0, 1], reel: ['stunned', 1.25], off: ['rush', -.62] } },
};
// what the bodies say before a blow (js/land/foes/tells.js; the words are those of js/data/blows.js)
export const CRAB_WIND = { hillCrab: { lift: { back: 12, pull: .22, low: .06, swell: .10, up: 1.0 } }, sandCrab: { lift: { back: 9, pull: .22, low: .05, swell: .08, up: 1.0 } }, clawCrab2: { lift: { back: 6, pull: .2, low: .04, swell: .05, up: 1.0 } } };
export const CRAB_GIVE = { hillCrab: 1, sandCrab: .6, clawCrab2: .3, rockCrab: .035 };

// ---------- the big one ----------
export const BIG = {
  name: 'Big Rock Crab', level: 1, hp: 3000,
  at: [34.6, -54], face: .1,                                   // the boulder beside the raft. face: 0 = south, toward whoever comes down
  arena: { at: [36, -49.5], r: 13.5, shore: 3.4 },             // he stays in here, and so far from the water
  phases: [.66, .33],
  front: .35,                                                  // share of a blow that gets through from the front
  behind: .15,                                                 // from behind = farther around than this (cosine: 0 = exactly beside him)
  open: { behind: [1.7, 2.0, 2.4], all: 1.45 },                // the crack while he can't turn, in phase 1, 2, 3 · dizzy or just unfolded: from every side
  rest: [1.35, 1.1, .85], turn: 2.1, pace: 2.55, near: 4.3,    // seconds between two moves · radians a second · meters a second · he comes this close
  // moves. hurt = share of a full life
  slam: { long: 4.9, hit: .2558, from: .267, to: .779, ahead: 2.9, side: -.9, r: 2.5, hurt: .20, push: 2.2, quick: [1, 1.08, 1.16] },          // hit, from, to = shares of the clip: lands, stuck from, stuck to
  snap: { long: 1.75, hit: .416, r: 4.5, half: 1.05, hurt: .12, push: 1.4 },
  rush: { wind: [1.25, 1.05, .9], speed: 9.2, len: 13, wide: 4.6, hurt: .17, push: 3.2, end: 1.2, dizzy: 2.7 },          // dizzy = when he hit nobody
  fold: { in: .75, hold: 2.3, out: .9, burst: .45, r: 5.3, hurt: .17, push: 3.4, warn: 1.35, dizzy: 2.0 },          // warn = the warning stands so long before he bursts open
  crack: 2.4, roar: 1.7, rise: 4.6, roarAt: 3.3,
  turns: [['slam', 'snap', 'slam', 'rush', 'slam', 'fold'], ['rush', 'slam', 'fold', 'snap', 'rush', 'rush', 'slam'], ['slam', 'snap', 'rush', 'rush', 'fold', 'slam', 'rush']],
  far: 8.5,                                                    // somebody who stays farther away than this gets the rush
// the end (the owner, Jan 1, 2027): he has had enough. He sways, then he walks off sideways like a crab, his eyes on the hero, right through the raft and down into the sea. way = from spot to spot, the second is the raft · from = nearer to the raft than this he leaves out the first
  // speed on the sand, wet in the water · hits = so near (meters) the raft breaks, and breaks again · climb = so much higher he walks over it · deep = from here on (z) he also goes down by himself, so much
  leave: { reel: 1.5, way: [[32.4, -49.4], [27.5, -55], [25.4, -62], [21.6, -83]], from: 6.2, speed: 4.3, wet: 3.7, turn: 2.8, hits: [3.1, .9], climb: .5, deep: [-68, 1.5], gone: -80 },
  reward: { xp: 40, gold: 30 },
};
export const BIG_LOOK = {
  sign: 'rock',                                                // his warnings: js/data/bossSigns.js
  marks: { ink: '#101a24', danger: '#ff6a3a', edge: '#e8f4ff', safe: '#4ad0b0', safeEdge: '#c9fff0' },
  sand: ['#f2d9a4', '#e0bd84', '#fff0cc'], stone: ['#8b94a0', '#6d7683', '#b3bcc6'], wood: ['#a9805a', '#7d5a3e', '#d2b084'], water: ['#ffffff', '#d6f6f4', '#9fe3e0'],
  crack: '#8fe0ff', crackHot: '#e9fbff',                       // the soft blue inside, and while it is open
  lump: '#7e8793', glow: [.9, 1.5, 2.1],                       // the stones that break off · how wide the light in the crack is in phase 1, 2, 3
};

// ---------- the way down ----------
// at = he has to come this near (within `near`) before they come. foes = [kind, x, z]. `up` = they dig themselves out of the ground there
export const START = { at: [-4.5, 3.4], look: 178 };
export const WAVES = [
  { at: [-4.5, 3.4], near: 99, foes: [['hillCrab', -4.1, 10.2]] },                  // the first one teaches the dodge
  { at: [12, 8], near: 13, foes: [['hillCrab', 12.6, 9.6], ['hillCrab', 16.2, 11.6], ['hillCrab', 15.6, 15.2]] },
  { at: [20, 21.5], near: 15, foes: [['hillCrab', 17.5, 21.5], ['sandCrab', 22.5, 20.2], ['hillCrab', 21.5, 24]] },
  { at: [32, 5], near: 14, foes: [['sandCrab', 31.5, 7.5], ['hillCrab', 28.5, 4.5], ['hillCrab', 34.5, 9], ['hillCrab', 34, 2]] },
  { at: [38, -12], near: 14, foes: [['sandCrab', 37, -11], ['sandCrab', 40.5, -9], ['hillCrab', 35, -14]] },
  { at: [39.3, -31], near: 13, foes: [['clawCrab2', 39.2, -32], ['hillCrab', 37.4, -28], ['hillCrab', 41, -28.5]] },
];
// these are on the raft beach from the start, one sees them from the hill. busy = they pull at the raft until he comes near
export const BEACH = { near: 11, foes: [['clawCrab2', 37, -47.5], ['sandCrab', 30.8, -52.6, 'raft'], ['hillCrab', 28.6, -52.6, 'raft'], ['hillCrab', 25.0, -53.2, 'raft'], ['hillCrab', 30.3, -56.6, 'raft'], ['sandCrab', 40.5, -51]] };
export const TOP = { at: [37.6, -41], look: -13 };          // where he stands again after he has lost to the big one
export const RAFT = { at: [27.5, -55], deg: 164, sunk: .02, whole: 'Raft_Done', broken: 'Raft_Broken' };          // the same spot as in js/data/land/northland/things.js
export const STAR = [[6, 3], [16.5, 14], [20, 21], [30, 9], [38, -6], [39.5, -30], [34, -48]];          // the light that shows the way goes from one of these to the next

// ---------- words on the screen. {dodge} = the button, as he has set it ----------
export const SIGNS = {
  go: ['Get down to the raft'],          // after a moment it goes small and stays at the top of the picture
  dodge: ['{dodge} Dodge right through his claw', 'Nothing can hit you while you dodge.'],
  back: ['Get behind him', 'While his claw is stuck, hit the crack in his shell.'],
  rock: ['Back off', 'Nothing hurts him while he’s a rock.'],
};
export const SHOW = { go: 6, back: 7, rock: 4 };          // seconds

// ---------- Minnow: nobody goes for her, nothing can hurt her. Now and then she throws a rock ----------
export const KID = { aside: .95, behind: 2.5, boss: 4.2, slack: .7, walk: 1.2, most: 7.5, lost: 26,          // aside = so far around from straight behind him (radians), or she stands in the picture · meters behind him, and behind him while he fights the big one · so much she lets him go before she follows · meters a second · farther than this she is put behind him
  // every = seconds between two throws · first = before the first one of a fight · crack = she throws at the open crack on the big one's back as soon as this long has passed since the last · hurt = what it does to a small one and to the big one, never the last blow · far = from so near to so far · long = seconds of one throw · arc = how high it flies: so much, and so much for each meter
  rock: { every: [6, 8], first: 2.2, crack: 3.2, hurt: [3, 8], far: [2, 15], long: 1.05, speed: 12.5, least: .34, arc: [.75, .09], size: .13, color: '#a9b2bd', stones: 3 } };
// ---------- the blue butterfly that shows the way: how big, how bright, its glow, how far it tips up so one sees its wings from behind · never farther ahead of him than this, so high · meters a second · out of his sight for so long it comes back, for so long ----------
export const GUIDE = { size: 1.5, glow: 1.5, halo: 1.35, tip: .85, ahead: 8.5, up: 2.3, speed: 11, lost: 2.2, back: 1.5 };

// ---------- the light: hours of js/data/land/hoist/look.js. bright = sun and sky a little stronger than at night in the village, or nobody sees the crabs ----------
export const LIGHT = { start: { h: 5.15, bright: 1.22 }, beach: { h: 5.75, bright: 1.16 }, boss: { h: 5.95, bright: 1.12 }, sunrise: { h: 7.1, bright: 1.06 }, pace: 14, rise: 9 };
