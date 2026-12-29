// THE ATTACK ON HALFSTORM'S VILLAGE, as data (switch `villageRaid`, docs/NEWBELLWAKE.md "The attack"). Every night the Drowned Captain sets a table for thirty, so his crew walks out of the sea.
// It is evening. One fights on the beach below the raised street, the villagers help from above: the drowned can't climb. Code: js/land/newvale/raid/. The crew itself: js/data/raiders.js.
// x east, z south, meters. Here the beach is about 3 high, the sea is 0 and begins at z = 186.
import { PLACES, MODELS, GATE } from './buildings.js';
import { CLIFFS, SCREE } from './rocks.js';
import { ground } from './shape.js';
import { HOUSES } from './village.js';
const G = PLACES.gate, gc = Math.cos(G.yaw), gs = Math.sin(G.yaw);
export const fromGate = (x, z) => [G.at[0] + x * gc + z * gs, G.at[1] - x * gs + z * gc];          // gate meters (x along the wall, + = north, z out to the beach) to the land's
export const toGate = (X, Z) => { const dx = X - G.at[0], dz = Z - G.at[1]; return [dx * gc - dz * gs, dx * gs + dz * gc]; };

// ---------- who is asked to come ----------
export const RAID = {
  level: 4,                                        // below that the beach stays quiet
  at: [-160, 160], start: [-164, 160], near: 21,   // coming this close to the middle starts it. start = where the test link puts him
  beach: [-160, 176],                              // where he stands when the fight begins, and begins again: past the barricades, with nothing between him and the sea
  foes: { tableBoy: 4, cook: 4, harpooner: 4, hauler: 5 },          // their levels
  xp: 620,                                         // altogether: what the crew gives, and the rest of it when it is won
  weapon: ['rare', 5], loot: { gold: [30, 45], stones: 2, potions: 2 },
  walk: 1.35,                                      // how fast they walk up the sand, m/s
};
// THE CREW. x = where along the beach he comes out of the sea. wave = when. Nobody stands around in the water: each one comes up close to the shore when it is his turn (the owner, Dec 29).
// wave 0 = two who never fight. They only come at the very end, put down what they carry and go home with the others.
export const CREW = [
  { kind: 'tableBoy', wave: 1, x: -164 }, { kind: 'tableBoy', wave: 1, x: -157 }, { kind: 'tableBoy', wave: 1, x: -170 },
  { kind: 'cook', wave: 2, x: -157.5 }, { kind: 'tableBoy', wave: 2, x: -161.5 }, { kind: 'tableBoy', wave: 2, x: -171 }, { kind: 'tableBoy', wave: 2, x: -153 },
  { kind: 'cook', wave: 3, x: -171.5 }, { kind: 'harpooner', wave: 3, x: -165 }, { kind: 'tableBoy', wave: 3, x: -154 }, { kind: 'tableBoy', wave: 3, x: -160 },
  { kind: 'harpooner', wave: 4, x: -154 }, { kind: 'tableBoy', wave: 4, x: -168 }, { kind: 'tableBoy', wave: 4, x: -151 }, { kind: 'tableBoy', wave: 4, x: -161 },
  { kind: 'hauler', wave: 5, x: -171.5, takes: true }, { kind: 'cook', wave: 5, x: -164, guards: true }, { kind: 'tableBoy', wave: 5, x: -158 },
  { kind: 'cook', wave: 0, x: -166.5 }, { kind: 'harpooner', wave: 0, x: -160.2 },
];
// How one comes out of the sea: he starts where the ground is this deep, wholly under water, and is up after `seconds`. From `free` on one can hit him and he fights
export const RISE = { deep: { tableBoy: -.9, cook: -.95, harpooner: -1.0, hauler: -1.15 }, seconds: { tableBoy: 1.3, cook: 1.7, harpooner: 1.7, hauler: 2.6 }, free: -.55, speed: { tableBoy: 1.7, cook: 1.3, harpooner: 1.45, hauler: 1.55 }, apart: 1.6 };
// The next ones come when only `left` are up, after a breath of `wait` seconds, or after `most` seconds whoever still stands. A low hero gets more time: [level, value], in between it slides
export const WAVES = { left: 1, wait: [[5, 3], [8, 1.2]], most: [[5, 45], [9, 22]], grab: { left: 1, wait: 1.6 } };
export const forLevel = ([[a, x], [b, y]], level) => x + (y - x) * Math.min(1, Math.max(0, (level - a) / (b - a)));

// ---------- the one they want: Tess, up on the south shoulder of the gate ----------
export const TAKE = {
  stand: [-13.6, -.1], net: [-12.2, 4.6], land: [-10.6, 6.2],          // gate meters: where she stands, where he is when her net falls on him, where she comes down
  come: 1.9,                                       // how fast he walks to the wall. Until he has her, nothing hurts him
  speed: 1.2, stagger: .55, grip: .55,             // he walks this fast with her; a hit slows him this long; he lets go when this share of his health is left
  way: [[-174.4, 169.4], [-172.4, 173.6], [-171, 193]], lost: 191,       // to the sea. Beyond this z she is gone
  safe: [2.2, 3.4],                                // where she runs afterwards (gate meters)
};
export const HELP = {
  rock: { every: [2.6, 4.4], fly: 1.0, r: 1.1, share: .055, most: 14, stun: .4, reach: 31 }, net: { every: [11, 15], first: 7, fly: 1.35, r: 2.3, seconds: 3.6, big: 2.2, reach: 25 },
  people: [          // the same faces as in the village (js/data/town/hoist.js). at = gate meters on top of the shoulders
    { id: 'ike', look: 'man', set: 2, size: 1.03, at: [13.0, -.4], does: 'rock' }, { id: 'patty', look: 'woman', set: 1, size: 1.04, at: [14.6, -1.2], does: 'net' },
    { id: 'arlo', look: 'youngman', set: 2, at: [-11.4, -.9], does: 'rock' }, { id: 'tess', look: 'youngwoman', set: 0, at: [-13.6, -.1], does: 'net' }, { id: 'joan', look: 'oldwoman', set: 3, at: [10.6, -1.6], does: 'rock' },
  ],
};

// ---------- what stands on the beach ----------
export const STALL = { at: [-127.5, 155], yaw: -.187, size: 1.12 } /* beside the road, its counter to the road: the whole way over the bridge is open (his playtest, Dec 28) */, WRECK = { at: [72, 177], yaw: -.55, size: 1.35 };
// the villagers' defense: whole pieces of it, turned to the sea. The Hauler goes straight through `breaks`
export const BARRICADES = [{ id: 'west', at: [-180.7, 172.0], yaw: .16 }, { id: 'mid', at: [-172.4, 173.6], yaw: .02, breaks: true }, { id: 'east', at: [-164.1, 172.4], yaw: -.22 }], BARRICADE = { size: 1.35, w: 3.05, d: 1.05, top: 1.8 };
export const HUNG = [[-12.6, 5.5, 1.75], [12.9, 5.5, 1.75]], BASKETS = [[11.9, -1.9], [-12.4, -2.0]], PILES = [[14.4, .15], [-14.7, -.7], [10.2, -.6]], LAMPS = [[11.4, -.2], [-10.7, .1], [15.0, -2.6], [-14.9, -2.3]];
const near = n => Math.round(n * 1000) / 1000, turned = (p, w, d, dx = 0, dz = 0, top = 3, slim = false) => { const c = Math.cos(p.yaw), s = Math.sin(p.yaw), k = p.size || 1; return { kind: 'box', x: near(p.at[0] + (dx * c + dz * s) * k), z: near(p.at[1] + (-dx * s + dz * c) * k), w: w * k, d: d * k, yaw: p.yaw, top: near(ground(...p.at) + top * k), slim }; };
export const wallOf = b => ({ x: b.at[0], z: b.at[1], w: BARRICADE.w * BARRICADE.size, d: BARRICADE.d * BARRICADE.size, yaw: b.yaw });

// ---------- the street folds down INTO the village: its paving looks out to the beach while it hangs, so it can only lie down backwards. It needs a level cut through the low rim of the cove, with walls and a shut door at the end ----------
export const STREET = { long: 20, half: 4.75, floor: G.h + .36, end: -20.4, seconds: 7.5, hinge: .35 };
export const onStreet = (X, Z, m = 0) => { const [x, z] = toGate(X, Z); return Math.abs(x) < STREET.half + m && z < .6 + m && z > STREET.end - m; };
function cut(X, Z) {
  const h = ground(X, Z); if (X < -214 || X > -180 || Z < 128 || Z > 166) return h; const [x, z] = toGate(X, Z), a = Math.abs(x); if (z > 2.6 || z < STREET.end - 2.4 || a > 8) return h;
  const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, k = ease(6.9, 5.4, a) * ease(2.6, .2, z) * ease(STREET.end - 2.4, STREET.end - .8, z); return h + (STREET.floor - h) * k;
}
export const SPOT = { id: 'raid', name: 'The beach below the village', at: RAID.start, look: 0 };
// what stands on the street once it lies there: three stalls, the little tree, barrels, the bench, crates (gate.py, panel): x, meters up the hanging street, w, d, height
const THINGS = [[-3.0, 6, 2.2, 3.7, 1.4], [3.0, 10.9, 2.2, 3.7, 1.4], [-3.0, 15.6, 2.2, 3.7, 1.4], [3.1, 14.9, 1.3, 1.3, 1.2], [-.35, 12.7, .8, 3.0, 1], [3.1, 5.7, 2.2, 2.2, 1.3], [-3.35, 10.6, 1.1, 1.1, 1.3], [3.45, 17.6, 1.1, 1.1, 1.3], [.9, 4, 1.05, 1.05, .9], [.4, 17.6, 1.2, 1, 1.3]];
// called by js/zones/newBellwake.js before the ground is worked out
export function settleRaid(land) {
  land.roads = [...land.roads, { skin: 'path', w: 9.6, pts: [0, -7, -14, -20].map(z => fromGate(0, z)) }];          // no grass grows through the paving
  land.wild = cut; land.spots = [...land.spots, SPOT]; const m = MODELS.find(m => m.place === 'gate'); Object.assign(m, { file: 'gateOpen', near: 'gateStand', far: 'gateStandFar' });
  // rocks that stood where the cut is go down into the earth (they keep their number: their shape hangs on it)
  const inCut = (x, z) => { const [a, b] = toGate(x, z); return Math.abs(a) < 9.5 && b < 3 && b > STREET.end - 3; }; for (const c of CLIFFS) if (inCut(c[0], c[2]) || inCut(c[3], c[5])) { c[1] -= 300; c[4] -= 300; } for (const c of SCREE) if (inCut(c[0], c[1])) c[2] -= 300;
  for (let i = HOUSES.length - 1; i >= 0; i--) { const [a, b] = toGate(HOUSES[i][2], HOUSES[i][3]); if (Math.abs(a) < 12.5 && b > -26 && b < 4) HOUSES.splice(i, 1); }          // cottages of the empty shell that would look through its walls
  const box = (x, z, w, d, top, slim) => { const [X, Z] = fromGate(x, z); return { kind: 'box', x: near(X), z: near(Z), w, d, yaw: near(G.yaw), top: near(G.h + top), slim }; }, W = STREET.half + 1.35;
  land.solids = land.solids.filter(s => !(s.kind === 'box' && Math.abs(s.x + 188.977) < .01 && Math.abs(s.z - 149.338) < .01));          // the block that shut the gate: while the street hangs, js/land/newvale/raid/beach.js shuts it
  land.solids.push(...[-1, 1].map(k => box(k * W, -13.8, 2.4, 14.2, 7.6)), box(0, STREET.end - .4, 14, 1.8, 9), ...[-1, 1].map(k => box(k * GATE.post, .4, 1.3, 1.5, 25)));
  for (const [x, up, w, d, top] of THINGS) land.solids.push(box(x, STREET.hinge - up, w, d, .36 + top, true));
  // the stall: counter, shelf wall, posts. The wreck: its two halves and the mast
  land.solids.push(turned(STALL, 3.3, 1.0, 0, 1.0, 1.05, true), turned(STALL, 3.9, .9, 0, -1.25, 2.6), ...[-1, 1].map(k => turned(STALL, .5, 2.8, k * 1.8, 0, 2.8)));
  land.solids.push(turned(WRECK, 3.1, 1.75, 1.8, 0, 2.2), turned(WRECK, 2.7, 2.5, -1.55, 0, 1.7), turned(WRECK, 3.7, 1.5, 0, -2.86, .5, true));
}
// The whole cove is shut in the finished grid. The street is opened again, for whoever gets past the ropes: room to its walls, its end and everything that stands on it
export function openStreet(H) {
  const { step, x0, z0, nx } = H, [ax, az] = fromGate(0, 0), R = 24; for (let j = Math.floor((az - R - z0) / step); j * step + z0 < az + R; j++) for (let i = Math.floor((ax - R - x0) / step); i * step + x0 < ax + R; i++) {
    const [x, z] = toGate(x0 + i * step, z0 + j * step); if (Math.abs(x) > STREET.half + .6 || z > 1.5 || z < STREET.end - .5) continue; let c = Math.min(STREET.half - Math.abs(x), z - STREET.end - 1.1); if (z > -1) c = Math.max(c, H.clear[j * nx + i]);
    for (const [a, up, w, d] of THINGS) { const u = Math.max(Math.abs(x - a) - w / 2, 0), v = Math.max(Math.abs(z - STREET.hinge + up) - d / 2, 0); c = Math.min(c, u || v ? Math.hypot(u, v) - .1 : -.5); } H.clear[j * nx + i] = c;
  }
}
// the paving is ground to stand on, and nobody is helped over its walls (js/openCamera/jump.js)
export function layStreet(H) { const was = H.railed; H.railed = (x, z) => onStreet(x, z, .3) || !!was?.(x, z); }

// ---------- the cutscene ----------
// The owner's own clips (Dec 28: "That feels pretty good to me"). How it was made, and how to make the next one: branch `originals`, cutscenes/village-attack/JOB.md. It ends in black.
// near = it is loaded as soon as one comes this close. wait = so many seconds of dusk at the most for a slow line, then the fight begins without it
export const CLIP = { file: 'assets/video/halfstorm-raid.mp4', seconds: 11.5, near: 170, wait: 9 };
export const CATCH = { seconds: 4.6 };          // the moment he pulls her down (gate meters → js/land/newvale/raid/index.js)
export const DUSK = { h: 20.15, seconds: 5, light: 1.12 };          // the evening of the village (DAY in js/data/land/hoist/look.js), a little brighter: it is a fight
