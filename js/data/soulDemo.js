// THE SOUL FIGHT (switch `soulDemo`, off): every number, key, color and word of the small demo with two souls at the hero's side (the owner, Dec 27, 2026).
// Code: js/soulDemo/. Notes: docs/SOUL_DEMO.md. Nothing of it loads without ?zone=soulArena&new=soulDemo. Meters, seconds, radians where nothing else is said.
// Damage is told in "hits": times the hero's normal damage (st.dmg), so the fight feels the same at any level.

export const ARENA = {
  id: 'soulArena', name: 'Low Tide', r: 15.2,          // how far from the middle one may walk
  start: [0, 7], ogre: [0, -9.5], crabs: [[-6, -7], [0, -10], [6, -7]],
  potions: 3,
};

// ---------- the two souls ----------
// side: -1 = left of the hero, 1 = right, always as the camera sees it. look, set: js/data/packPeople.js (stand-ins until they have bodies of their own)
export const SOULS = {
  nell: { name: 'Nell', look: 'youngwoman', set: 2, side: -1, size: .94, face: 'assets/ui/souls/nell.webp',
    paint: { deep: '#063f73', light: '#5fe3ea', rim: '#b8fff6' }, power: { id: 'wave', name: 'Wave Push' }, ultimate: { id: 'surge', name: 'Tidal Surge' }, number: { color: '#a8f4ff', outline: '#0b3a5c', size: 17 } },
  wick: { name: 'Wick', look: 'oldman', set: 1, side: 1, size: .98, face: 'assets/ui/souls/wick.webp',
    paint: { deep: '#7a3606', light: '#ffc445', rim: '#fff3c4' }, power: { id: 'ray', name: 'Golden Ray' }, ultimate: { id: 'beacon', name: 'Beacon' }, number: { color: '#ffe79a', outline: '#5a3208', size: 17 } },
};
export const PLACE = {
  aside: 2.35, ahead: 1.0,          // where they float beside him
  up: .16, bob: .07,                // over the ground, and how much they rise and sink
  follow: 5.5, most: 10,            // how quickly they come along, never faster than this (m/s)
  turn: 3.2,                        // how quickly their side follows the camera: a quick look around doesn't whirl them about
  step: 1.1,                        // a small step toward the enemy with each blow
  alpha: .90, near: [2.2, 4.6],     // how solid they are; closer to the camera than this they fade away: they never block the view
  dim: .45,                         // while a giant effect is on
  hearts: 2, down: 4.5, rise: .9,   // so many blows knock one down, for so long, and so long to get up again. Nobody has to help
  safe: 1.6,                        // after getting up nothing can hit them for a moment
};
export const FIGHT = {
  every: { nell: 1.2, wick: 1.35 }, reach: 12, bolt: { hits: .88, speed: 17 },          // their own small blows
  share: { want: 1 / 3, pull: 2.4, least: .6, most: 1.9, from: 25 },          // together they do about a third: if it drifts, their blows get a little weaker or stronger (from = after so many hits of damage)
};

// ---------- the powers ----------
export const POWERS = {
  wave: { cooldown: 9, own: 11.5, hits: 1.1, reach: 6.2, half: 1.05, seconds: .55, knock: 15, ogreKnock: 3.4, stun: .8, high: 1.35 },          // cooldown = the hero's button, own = hers
  ray: { cooldown: 10, own: 12, hits: .8, seconds: .62, reach: 15, more: 1.35, lasts: 6, splash: 2.4 },          // more = everybody's damage on whoever is lit
  soulShare: .85,          // a power a soul uses on its own does this much of it
  apart: 3.5,              // after the hero has used a power, its soul waits this long with the same one
};
export const ULTIMATES = {
  surge: { hits: 7, seconds: 1.7, hit: .30, from: -2.5, run: 21, wide: 15, high: 3.3, knock: 20, ogreKnock: 5, stun: 1.2 },
  beacon: { hits: 8.5, seconds: 2.0, warn: .35, beats: 5, r: 3.6, high: 26, reach: 13 },
  harbor: { name: 'Safe Harbor', more: 1.12, seconds: 3.0, rise: .85, sweep: [.70, 1.75], go: 1.75, r: [4.3, 21], high: [4.7, 2.4], stun: 3.6 },          // more = this much stronger than both ultimates together
};
export const TRIGGERS = { wait: .11, pulling: .24, pulled: .10, rest: .30 };          // one trigger waits this long for the other; if the other one is already on its way down (pulled that far), up to `pulling`

// ---------- the rings ----------
export const RINGS = { hit: .0085, big: .014, skill: .011, dodge: .10, ogre: .5 };          // the third hit counts as big, a power or the slash as skill. ogre = at least this full when he comes

// ---------- the enemies ----------
export const CRAB = {
  type: 'soulCrab', name: 'Plunder Crab', health: 9.5, hurts: .07, size: 1.25, tall: 1.6, speed: 2.7, kbMul: .85, scale: .82,
  pinch: { from: 2.5, wind: .72, r: 2.75, half: .62, after: 1.5 },
  dash: { from: [3.6, 7.5], wind: .95, len: 7, width: 1.7, run: .38, after: 2.1, share: 1.2, odds: .45 },
};
export const OGRE = {
  type: 'soulOgre', name: 'Grubbart', health: 215, size: 2.3, tall: 4.4, speed: 2.5, turn: 3.4, scale: .86, skin: '#d8b56a',
  hurts: { smash: .15, sweep: .13, charge: .17, ring: .13 },
  smash: { wind: 1.05, r: 3.0, reach: 3.7, after: 1.15 }, sweep: { wind: .95, r: 5.4, half: 1.15, after: .95 }, charge: { wind: 1.15, len: 13, width: 3.2, run: .62, after: 1.7, from: 5.5 }, ring: { wind: 1.35, inner: 3.0, r: 8.4, after: 1.2 },
  pause: [.75, 1.35], lane: 3.4, aside: 4.2, angry: .5,          // rest between two blows; below this share of his health he also stamps and rests less
  shield: { cracks: 3, takes: .35, wide: .84, back: 13, dizzy: 3.0, rise: 1.3 },          // the slash cracks it, the third time it breaks. takes = what goes through from the front. back = seconds until he has a new one
};
export const WAVES = [{ crabs: 3 }, { crabs: 3 }, { ogre: true }];
export const TELL = {          // rows for js/data/blows.js: how a crab leans back, and how it gives way
  wind: { wind: { back: 13, pull: .28, low: .05, swell: .05, up: .85 }, coil: { back: 9, pull: .42, low: .14, swell: .03, up: .85 } },
  strike: { hit: [.13, 15, .3] }, give: .8,
};

// ---------- what is drawn over what ----------
// Warnings of enemies lie on top of every effect of ours. Our effects are see-through, and even more so while a warning is on
export const ORDER = { effect: 1, marks: 14, walls: 15 };
export const CLEAR = { giant: .78, harbor: .95, small: .92, warned: .62 };          // how solid they are at most; warned = times this while an enemy winds up
export const COLORS = { sea: ['#0a4f8c', '#2fb7d9', '#e6ffff'], gold: ['#c4761a', '#ffc64a', '#fff6d0'], light: '#ffd873', warn: { ink: '#1a1230', danger: '#ff4a3c', edge: '#ffd2a0', safe: '#4ad0b0', safeEdge: '#c9fff0', bed: .42 } };

// ---------- the buttons (the owner's list) ----------
export const KEYS = { Mouse0: 'light', Mouse1: 'lock', Mouse2: 'Q', Space: 'jump', ShiftLeft: 'dodge', KeyQ: 'nell', KeyR: 'wick', Digit1: 'nellUlt', Digit2: 'wickUlt', Digit3: 'combo', KeyF: 'potion' };
export const PAD = { west: 'light', south: 'jump', east: 'dodge', north: 'Q', l1: 'nell', r1: 'wick', l2: 'nellUlt', r2: 'wickUlt', r3: 'lock', l3: 'zoom', up: 'potion', start: 'pause' };
export const ACTIONS = [['light', 'Attack'], ['Q', ''], ['nell', "Nell: Wave Push"], ['wick', 'Wick: Golden Ray'], ['nellUlt', 'Nell: Tidal Surge'], ['wickUlt', 'Wick: Beacon'], ['combo', 'Safe Harbor', 'keys'], ['dodge', 'Dash'], ['jump', 'Jump'], ['potion', 'Potion'], ['lock', 'Lock on to an enemy'], ['zoom', 'Camera distance', 'pad']];

export const WORDS = {
  start: 'Here they come', ogre: 'Grubbart', shield: 'The slash cracks his shield', cracked: 'Crack!', broken: 'Shield broken!', again: 'He has a new shield', full: 'Both rings are full',
  won: 'You won', lost: 'You fell', button: 'Fight again', time: 'Time', you: 'Your damage', souls: 'Nell and Wick', slash: 'Slash', potion: 'Potion', combo: 'Safe Harbor',
};
