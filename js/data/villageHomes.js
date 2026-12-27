// THE VILLAGE HOMES: a kit of loose pieces (ChatGPT's sculpt, Dec 26) that stack into most of the everyday homes in the game. Pure data, for any land. Picture: js/packs/homes.js.
// A new home = one more row in HOMES. Nothing has to be modeled or painted for it.
import { VILLAGE_FOLDER } from './packVillage.js';
export const HOMES_FILE = VILLAGE_FOLDER + 'homes.glb', HOMES_PICTURE = VILLAGE_FOLDER + 'homes.webp';
// All floors stand on the same 6 (wide) x 5 (deep) meters, front = +z. NOT square: a roof only fits as it is, never turned by 90 degrees.
// up = how much higher the next piece sits. high = the top of a roof over its own foot.
export const KIT = {
  wide: 6, deep: 5,
  floors: { ground1: { up: 3, say: 'plaster on a stone foot, shutters' }, ground2: { up: 3, say: 'all stone' }, ground3: { up: 3, say: 'upright planks, shutters' }, upper: { up: 2.7, say: 'plaster with crossed beams, sits on anything, also on itself' } },
  roofs: { roof1: { high: 4.86, say: 'steep, sagging, with a chimney' }, roof2: { high: 5.11, say: 'tall and pointed, with a small roof window' }, roof3: { high: 2.63, say: 'low and wide' } },
  // over the front door only ONE of porch and balcony. The balcony hangs on the first upper floor and turns its window into a glass door
  extras: { porch: { say: 'a small roof on two posts', only: 'ground' }, balcony: { say: 'with a glass door', only: 'upper' }, shed: { say: 'a lean-to with net, crate and barrel, on the right side', only: 'side' } },
  door: [-.6, .14, 2.805],          // where the front door turns
  chimney: [-1.86, 4.7, .53],       // the top of the chimney over the foot of roof1
};
// Which color each square of the picture gets. `roof` is laid over three squares, two of them a little lighter or darker. What a home doesn't name stays as here.
export const HOME_COLORS = { wall: '#e7d7b6', trim: '#7f4728', door: '#27654d', roof: '#4b7790', planks: '#d7b27e', stone: '#a69b94', stoneCool: '#84828a', stoneDark: '#928781', wood: '#a05d34', woodPale: '#d49650', woodDark: '#6b3926', iron: '#2b232f', brass: '#d19643', glass: '#64b2dc', lit: '#ffd28a' };
// the eight homes. floors from the ground up
export const HOMES = {
  fisher: { say: 'Fisher cottage', floors: ['ground1'], roof: 'roof1', extras: ['porch'], colors: {} },
  tall: { say: 'Tall house', floors: ['ground2', 'upper'], roof: 'roof2', extras: ['balcony'], colors: { wall: '#e7e0ce', trim: '#763e28', roof: '#7f536f', door: '#912c2b' } },
  netmaker: { say: 'Net maker', floors: ['ground3'], roof: 'roof3', extras: ['shed'], colors: { trim: '#784027', roof: '#35706d', door: '#264167' } },
  sailor: { say: 'Sailor', floors: ['ground1', 'upper'], roof: 'roof3', extras: ['balcony'], colors: { wall: '#efd9c0', trim: '#6f4531', roof: '#b4573c', door: '#2f6f78' } },
  weaver: { say: 'Weaver', floors: ['ground3', 'upper'], roof: 'roof1', extras: ['porch'], colors: { wall: '#e9dcc0', trim: '#6b4a34', planks: '#c79a6b', roof: '#66804d', door: '#c98a35' } },
  stone: { say: 'Old stone cottage', floors: ['ground2'], roof: 'roof1', extras: ['porch'], colors: { wall: '#e6d3b4', trim: '#5f4034', roof: '#9c4f56', door: '#3d6a86' } },
  lodger: { say: 'Lodging house, three floors', floors: ['ground2', 'upper', 'upper'], roof: 'roof3', extras: ['balcony', 'shed'], colors: { wall: '#f0e2c4', trim: '#734428', roof: '#c08a3e', door: '#4f6b3c' } },
  widow: { say: 'Little house, big roof', floors: ['ground3'], roof: 'roof2', extras: ['porch'], colors: { wall: '#ead9cf', trim: '#6a4238', planks: '#c9a184', roof: '#4f5a8a', door: '#a8506a' } },
};
// ---------- what follows from a home ----------
export const homeOf = h => typeof h === 'string' ? HOMES[h] : h;
export const homeUp = h => homeOf(h).floors.reduce((n, f) => n + KIT.floors[f].up, 0);
export const homeHigh = h => homeUp(h) + KIT.roofs[homeOf(h).roof].high;
const turned = (list, [x, z], yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); return list.map(b => ({ ...b, x: x + b.x * c + b.z * s, z: z - b.x * s + b.z * c, yaw })); };
// What nobody walks through, for land.solids: middle, w along the front, d, yaw, high = its top over the ground. Two boxes for each block: the core with a top (the camera and jumps ask for it), and
// around it a wider `slim` one that only stops the feet. The feet must stop BEFORE the core begins (.3 m around it), or a jump right at the wall takes him for standing on the roof and slides him through.
export function homeWalls(h, at, yaw = 0) {
  const H = homeOf(h), out = [], block = (x, z, w, d, high) => out.push({ x, z, w, d, high }, { x, z, w: w + .8, d: d + .8, high, slim: true });
  block(0, 0, 6.1, 5.1, homeUp(h) + 1.4); if (H.extras.includes('shed')) block(4.05, 0, 1.9, 4.1, 2.6);
  if (H.extras.includes('porch')) for (const s of [-1, 1]) out.push({ x: s * 1.06, z: 3.5, w: .4, d: .4, high: 2.7, slim: true });
  return turned(out, at, yaw);
}
// is this point on the home's own ground (nothing grows there)
export function onHome(h, [x, z], yaw, px, pz, more = .4) { const c = Math.cos(yaw), s = Math.sin(yaw), u = (px - x) * c - (pz - z) * s, v = (px - x) * s + (pz - z) * c, E = homeOf(h).extras; return u > -3.2 - more && u < (E.includes('shed') ? 5.2 : 3.2) + more && v > -2.8 - more && v < (E.includes('porch') ? 3.9 : 3) + more; }
