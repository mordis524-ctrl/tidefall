// HOIST, what stands where. Pure data. Angles and meters as in shape.js. Drawn by js/land/hoist/. Homes: the kit of js/data/villageHomes.js.
import { at, facing, STEPS, STREET, DEG } from './shape.js';
import { HOMES, homeWalls, homeOf } from '../../villageHomes.js';
import { trunkSolid } from '../newvale/trunk.js';
import { houseWalls } from '../../../packs/houseWalls.js';
import { NEW } from '../../newLooks.js'; import { STALL_HIGH, TUB, TUBS, WHEEL_NEW } from './pieces.js';   // PIECES

const Q = STEPS.quay.h, M = STEPS.market.h, U = STEPS.upper.h;
// ---------- homes: id, which one, angle, meters, height, turned a little, smoke, colors ----------
const C = { slate: '#4b7790', sea: '#35706d', plum: '#7f536f', brick: '#b4573c', straw: '#c08a3e', moss: '#66804d' };
export const HOMES_AT = [
  // the market step, west to east (the tavern stands between -34 and -9)
  { id: 'clyde', home: 'fisher', deg: -84, r: 45.6, y: M, turn: .10, smoke: 1 },
  { id: 'stan', home: 'sailor', deg: -73, r: 46, y: M, turn: -.05, colors: { roof: C.plum, door: '#3d6a86' } },
  { id: 'joan', home: 'widow', deg: -62.5, r: 46, y: M, turn: .06, colors: { roof: C.slate, door: '#8a4a52' } },
  { id: 'nora', home: 'weaver', deg: -42, r: 46.2, y: M, turn: -.04, smoke: 1, colors: { roof: C.sea } },
  { id: 'vern', home: 'tall', deg: 13.5, r: 46.2, y: M, turn: .05 },
  { id: 'doreen', home: 'netmaker', deg: 24, r: 45.6, y: M, turn: -.08 },
  { id: 'lodge', home: 'lodger', deg: 35, r: 46.4, y: M, turn: .03 },
  { id: 'ruth', home: 'stone', deg: 46, r: 46, y: M, turn: -.05, smoke: 1 },
  { id: 'toby', home: 'sailor', deg: 57, r: 46, y: M, turn: .08, colors: { roof: C.sea, door: '#c98a35', wall: '#eadfc8' } },
  // the upper step
  { id: 'u1', home: 'stone', deg: -65, r: 61, y: U, turn: .1, colors: { roof: C.slate } }, { id: 'u2', home: 'weaver', deg: -56, r: 61.4, y: U, turn: 0, smoke: 1 }, { id: 'u3', home: 'tall', deg: -47, r: 61.4, y: U, turn: -.06, colors: { roof: C.sea, door: '#c9654f' } },
  { id: 'trudy', home: 'widow', deg: -38, r: 60.8, y: U, turn: .08, colors: { roof: C.brick, door: '#4d6f9e' } }, { id: 'u5', home: 'sailor', deg: -28.5, r: 61.4, y: U, turn: 0 }, { id: 'ike', home: 'fisher', deg: -19.5, r: 61, y: U, turn: -.05, smoke: 1, colors: { roof: C.plum } },
  { id: 'u7', home: 'netmaker', deg: 18, r: 60.8, y: U, turn: .08, colors: { roof: C.moss } }, { id: 'u8', home: 'lodger', deg: 27, r: 61.6, y: U, turn: -.04, colors: { roof: C.slate, wall: '#efd9c0' } }, { id: 'u9', home: 'fisher', deg: 36, r: 61, y: U, turn: .05, smoke: 1, colors: { roof: C.brick } }, { id: 'u10', home: 'tall', deg: 45, r: 61.4, y: U, turn: 0, colors: { roof: C.slate, door: '#66804d' } }, { id: 'u11', home: 'weaver', deg: 54, r: 61, y: U, turn: -.08 },
];
// ---------- sculpted houses (js/data/packVillage.js): name, angle, meters, height, turned ----------
export const SCULPTED = [{ name: 'kiln', deg: 64, r: 27.2, y: Q, turn: 0 }, { name: 'boatbuilder', deg: -85, r: 26.6, y: Q, turn: 0 }];
// ---------- the forge: a stone back room and an open workshop beside it (js/land/hoist/forge.js) ----------
export const FORGE = { deg: -55, r: 27.4, y: Q, turn: 0, w: 11, d: 6, high: 4.2 };
export const SEAT = [3.4, 1.75];          // the box Tess sits on, under her own sign (she sat in the post)
// ---------- the two houses one walks into (rooms.js) ----------
export const TAVERN_AT = { deg: -21.5, r: 44.8 /* room to walk behind it, or whoever fell in there from the upper street got stuck */, y: M }, STORE_AT = { deg: 13.5, r: 27.6, y: Q };

// ---------- things: piece, angle, meters, height, turned (degrees, on top of looking at the harbor) ----------
const row = (n, deg, r, y, turn = 0) => ({ n, deg, r, y, turn });
export const PROPS = [
  // the quay
  row('barrel', -20, 30.6, Q), row('barrel', -18.3, 30.9, Q, 50), row('crate_fish', -16, 21, Q, 20), row('crate_fish', -13, 20.4, Q, 65), row('rope_pile', -3, 20.3, Q), row('rope_coil', -24, 19, Q), row('crate', 41, 30.7, Q, 15), row('crate', 44, 30.6, Q, 50), row('handcart', 24, 20.8, Q, 70), row('sack', 21.5, 30.6, Q), row('sack', 22.8, 30.9, Q, 80), row('bench', 3, 19.4, Q, 180), row('bench', -44, 19.6, Q, 184), row('barrel_rack', 50, 30.5, Q), row('crate_open', 54, 20, Q, 30), row('rope_coil', 38, 19, Q), row('bucket', -48, 25, Q), row('barrel', 78, 29.8, Q), row('crate', 80.5, 30.2, Q, 35), row('chain', -70, 20.5, Q, 40), row('workbench', -88, 21, Q, 100),
  // the market
  row('stall', -5, 36.2, M, 186), row('stall', 10, 36.2, M, 175), row('stall', 21, 36.4, M, 184), row('crate', -7.6, 35, M, 20), row('sack', 12.8, 35.2, M), row('barrel', 7.4, 35.4, M), row('crate_fish', 18.7, 35.2, M, 10), row('crate_fish', 23.4, 35.4, M, 80), row('bench', -40, 35.4, M, 182), row('bench', 40, 35.3, M, 180), row('handcart', 51, 38.5, M, 40), row('barrel', -9.2, 41.2, M), row('barrel', -8.6, 42.4, M, 30), row('barrel_rack', -36.6, 42.8, M, 84), row('bucket', 29.4, 42.4, M), row('crate', 62, 44, M, 25), row('sack', 63.4, 43.2, M), row('workbench', 65.5, 47.4, M, -50),
  // the upper step
  row('bench', -8, 54.3, U, 180), row('bench', 31, 54.3, U, 180), row('sack', -33.4, 58.6, U), row('barrel', -24, 58.8, U), row('crate', 22.6, 58.8, U, 30), row('bucket', 40.6, 58.4, U), row('handcart', -50.5, 56.2, U, 100),
];
const ROUND = { barrel: .42, crate: .55, sack: .36, crate_fish: .5, crate_open: .55, rope_pile: .5, workbench: .8 }, LONG = { bench: [1.7, .5], handcart: [1.5, 2.4], stall: [2.6, 1.7], barrel_rack: [1.9, .9] };

// ---------- light: lanterns on posts, and lines of them across the street ----------
export const POSTS = [[-60, 33.6, M], [-46, 33.6, M], [-26, 33.6, M], [-12, 33.6, M], [3, 33.6, M], [16, 33.6, M], [27, 33.6, M], [45, 33.6, M], [58, 33.6, M], [66, 40, M], [80, 36, M], [-78, 33.6, M],
  [-60, 53.5, U], [-32, 53.5, U], [-12, 53.5, U], [20, 53.5, U], [38, 53.5, U], [53, 53.5, U], [-52, 18, Q], [-28, 18, Q], [6, 18, Q], [28, 18, Q], [60, 18, Q], [82, 18, Q], [-84, 18, Q]].map(([deg, r, y]) => ({ deg, r, y }));
// from (deg, r, height) to (deg, r, height), how many
export const STRINGS = [
  { a: [-12, 33.6, M + 3.5], b: [-14, 41, M + 5.6], n: 5 }, { a: [3, 33.6, M + 3.5], b: [12.5, 43.2, M + 5.4], n: 7 }, { a: [16, 33.6, M + 3.5], b: [23, 42.8, M + 3.4], n: 6 }, { a: [27, 33.6, M + 3.5], b: [31.7, 43.5, M + 5.6], n: 6 }, { a: [-26, 33.6, M + 3.5], b: [-28.5, 41, M + 5.6], n: 5 }, { a: [-46, 33.6, M + 3.5], b: [-45.3, 43.5, M + 5.4], n: 6 }, { a: [45, 33.6, M + 3.5], b: [46, 43.2, M + 3.6], n: 6 },
  { a: [-12, 33.6, M + 3.5], b: [3, 33.6, M + 3.5], n: 6 }, { a: [3, 33.6, M + 3.5], b: [16, 33.6, M + 3.5], n: 5 }, { a: [16, 33.6, M + 3.5], b: [27, 33.6, M + 3.5], n: 5 },
];
// ---------- rope lines: baskets that carry things all day. seconds for a trip, what is in them, sag = how deep the rope hangs (share of its length) ----------
// a = a post (degrees, meters, height). The other end: b = a post too, or `home` = a house whose people pull the basket in: hook = where the wheel hangs in the house's own meters (x, up, out), window = the middle of the window that
// stands open (left out: a balcony). Nothing may stand in the way of rope or basket (the owner, Dec 29: one ran right through a house): node tools/open/hoistBaskets.mjs
export const LINES = [
  { a: [-3.5, 19.6, Q + 7.4], b: [-3.5, 54.2, U + 4.4], seconds: 26, sag: .02, load: ['crate_fish', 'barrel'] }, { a: [28.5, 20.6, Q + 5.8], home: 'lodge', hook: [0, 8.1, 4.05], window: [0, 7.0], seconds: 27, sag: .024, load: ['sack', 'crate'] },
  { a: [-46, 21, Q + 6.4], home: 'nora', hook: [0, 6.0, 4.0], window: [0, 4.32], seconds: 25, sag: .024, load: ['bucket', 'sack'] }, { a: [52, 21, Q + 6.4], home: 'toby', hook: [0, 5.42, 4.75], seconds: 28, sag: .024, load: ['crate_fish', 'crate'] },
];
// both ends of a rope: [x, height, z]
export const endsOf = l => { const post = ([deg, r, y]) => { const [x, z] = at(deg, r); return [x, y, z]; }; if (!l.home) return [post(l.a), post(l.b)]; const h = HOMES_AT.find(h => h.id === l.home), p = place(h.deg, h.r, h.turn), c = Math.cos(p.yaw), s = Math.sin(p.yaw), [x, up, out] = l.hook; return [post(l.a), [p.at[0] + x * c + out * s, h.y + up, p.at[1] - x * s + out * c]]; };
// washing between the houses: from, to, how many pieces
export const WASHING = [{ a: [-72, 42.8, M + 5.2], b: [-63, 43, M + 4.6], n: 6 }, { a: [38.4, 43.5, M + 6.6], b: [46, 43.2, M + 4], n: 6 }, { a: [-56, 58.6, U + 5.2], b: [-47.5, 58.6, U + 5], n: 6 }, { a: [27, 58.8, U + 7.6], b: [36, 58.6, U + 4.4], n: 6 }];
// ---------- the big wheel that hauls the street up: on the market step beside the gap ----------
export const WHEEL = { deg: 66, r: 43.4, y: M, bar: 2.6 };
export const FRAME = { deg: STREET.deg, r: STREET.r0 - .6, y: M, high: 9.4, half: 4.1 };
// boats: piece, x, z, turned (degrees)
export const BOATS = [['boatA', -9.5, 33, 24], ['boatB', 5, 28.6, 200], ['boatA', 10.8, 38, 96], ['boatB', -6.5, 45, 70], ['boatB', 15.5, 47.5, 130], ['boatA', -15, 50, 300]];
// blossom trees: angle, meters, height (null = the rock), size, kind (js/data/land/newvale/trees.js), look
export const TREES_AT = [
  [-9, 57.2, U, .92, 2, 'pink'], [10.5, 57.4, U, .95, 2, 'coral'], [80.5, 45.5, M, .98, 2, 'pink'], [-91.5, 47, null, 1, 2, 'lilac'],
  ...Array.from({ length: 24 }, (_, i) => { const deg = -96 + i * 8.2 + 3 * Math.sin(i * 2.3), looks = ['pink', 'coral', 'gold', 'lilac', 'pink', 'amber', 'cream']; return [deg, (Math.abs(deg) < 72 ? 79 : 68) + 5 * Math.sin(i * 1.7), null, 1.0 + .22 * Math.sin(i * 3.1), i % 4 === 1 ? 3 : i % 5 === 2 ? 4 : 2, looks[i % 7]]; }).filter(([deg]) => Math.abs(deg - STREET.deg) > 9),
];

// ---------- boards over the doors ----------
const out = (deg, r, y, back) => { const [x, z] = at(deg, r - back); return [x, y, z]; };
export const SIGNS = [
  { text: 'Patty’s', at: out(TAVERN_AT.deg, TAVERN_AT.r, M + 4.7, 5.75), yaw: facing(TAVERN_AT.deg), color: '#e8705a', wide: 3 }, { text: 'Marge’s', at: out(STORE_AT.deg, STORE_AT.r, Q + 4.55, 3.3), yaw: facing(STORE_AT.deg), color: '#5fd8b8', wide: 2.5 },
  { text: 'Hank & Tess', at: out(FORGE.deg, FORGE.r, Q + 3.25, 2.75), yaw: facing(FORGE.deg), color: '#f0b45a', wide: 2.5 },
];

// ---------- the red rope before the stairs of the boatbuilder's house: nobody goes up there (the owner, Dec 28). From post to post, in the house's own meters ----------
export const RED_ROPE = { x: [3.72, 5.32], z: 4.05 };
// what is shut from the ground up to over the highest jump (js/land/hoist/edge.js): the rope and the stairs behind it. Nobody lands in there any more (it shot him up into the air)
export const barsOf = () => { const h = SCULPTED.find(h => h.name === 'boatbuilder'), p = place(h.deg, h.r, h.turn), c = Math.cos(p.yaw), s = Math.sin(p.yaw), box = (x, z, w, d) => ({ x: p.at[0] + x * c + z * s, z: p.at[1] - x * s + z * c, w, d, yaw: p.yaw, top: h.y + 4.5 }); return [box(4.52, 4.0, 1.9, .5), box(4.5, .9, 1.7, 5.8)]; };

// ---------- what nobody walks through ----------
export const place = (deg, r, turn = 0) => ({ at: at(deg, r), yaw: facing(deg) + turn });
export function townSolids() {
  const S = [];
  for (const h of HOMES_AT) { const p = place(h.deg, h.r, h.turn); for (const w of homeWalls(h.home, p.at, p.yaw)) S.push({ ...w, top: h.y + w.high, kind: 'home' }); }
  for (const h of SCULPTED) { const p = place(h.deg, h.r, h.turn); for (const w of houseWalls(h.name, p.at, p.yaw)) S.push({ ...w, top: h.y + (w.high || 7), kind: 'home' }); }
  for (const b of barsOf().slice(0, 1)) S.push({ ...b, slim: true, kind: 'rope' });
  for (const p of PROPS) { const o = place(p.deg, p.r, p.turn * DEG), [x, z] = o.at; if (ROUND[p.n]) S.push({ x, z, r: ROUND[p.n], slim: true, kind: 'thing', top: p.y + 1 }); if (LONG[p.n]) S.push({ x, z, w: LONG[p.n][0], d: LONG[p.n][1], yaw: o.yaw, slim: true, kind: 'thing', top: p.y + (p.n === 'stall' && NEW.hoistPieces ? STALL_HIGH : 1) }); }
  if (NEW.hoistPieces) for (const p of TUBS) { const [x, z] = at(p.deg, p.r); S.push({ x, z, r: TUB.r, slim: true, kind: 'thing', top: p.y + TUB.high }); }
  for (const p of POSTS) { const [x, z] = at(p.deg, p.r); S.push({ x, z, r: .22, slim: true, kind: 'post', top: p.y + 3.6 }); }
  for (const l of LINES) for (const [deg, r] of l.home ? [l.a] : [l.a, l.b]) { const [x, z] = at(deg, r); S.push({ x, z, r: .26, slim: true, kind: 'post', top: 9 }); }
  { const [x, z] = at(WHEEL.deg, WHEEL.r); S.push({ x, z, r: NEW.hoistPieces ? WHEEL_NEW.r : 1.1, slim: true, kind: 'wheel', top: M + (NEW.hoistPieces ? WHEEL_NEW.high : 1.6) }); }
  { const c = Math.cos(FRAME.deg * DEG), s = Math.sin(FRAME.deg * DEG), [x, z] = at(FRAME.deg, FRAME.r); for (const e of [-1, 1]) S.push({ x: x + e * FRAME.half * c, z: z + e * FRAME.half * s, r: .55, slim: true, kind: 'post', top: M + FRAME.high }); }
  { // the forge: its back wall, the stone room on the left, posts, hearth and anvil
    const F = FORGE, p = place(F.deg, F.r, F.turn), c = Math.cos(p.yaw), s = Math.sin(p.yaw), put = (x, z, w, d, top, slim) => S.push({ x: p.at[0] + x * c + z * s, z: p.at[1] - x * s + z * c, w, d, yaw: p.yaw, top: F.y + top, slim, kind: 'forge' });
    put(-3.4, -.4, 4.2, 5.2, 4.2); put(-3.4, -.4, 5, 6, 4.2, true); put(2.2, -2.9, 7, .4, 4.2); put(2.2, -2.9, 7.4, 1.1, 4.2, true); put(2.6, -2, 2.6, 1.3, 2, true); put(1.4, .5, .8, .5, 1, true); put(SEAT[0], SEAT[1], .7, .6, .5, true); put(4.8, -.9, .7, 1.8, 1, true); for (const x of [-.8, 5.4]) put(x, 2.4, .4, .4, 4, true); }
  for (const [i, [deg, r, , s, kind]] of TREES_AT.slice(0, 3).entries()) { const [x, z] = at(deg, r); S.push({ ...trunkSolid({ kind, x, z, s, y: r > 52 ? U : M, turn: i * 2.4 }, () => r > 52 ? U : M), top: (r > 52 ? U : M) + 5, log: {} }); }
  return S;
}
