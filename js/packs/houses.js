// SCULPTED HOUSES: a house with a color picture of its own (js/data/packVillage.js HOUSES), painted so every square of it can take another color.
// js/packs/village.js hands them out like any other piece: V.make('boatbuilder', { colors: { roofA: '#a33' }, lit: true }). What it returns carries `parts`
// (boat, doors: turn `rotation.y`, 0 = as built). Walls to bump into: houseWalls.js.
import * as T from 'three';
import { toonOf } from '../core.js'; import { HOUSES, VILLAGE_COLORS, VILLAGE_FOLDER } from '../data/packVillage.js';
const pictures = new Map(), paints = new Map(), SQUARE = 4;
export const isHouse = name => !!HOUSES[name];
export async function loadHousePaint(name) { if (!pictures.has(name)) pictures.set(name, await new T.ImageLoader().loadAsync(VILLAGE_FOLDER + HOUSES[name].picture)); }
const texture = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return t; };
// The grain of a square is how much lighter or darker each point is than its middle. The new color takes the place of the middle.
function recolor(g, [x, y, w, h], color, size) {
  const s = size / SQUARE, d = g.getImageData(x * s, y * s, w * s, h * s), p = d.data, n = p.length / 4, mid = [0, 0, 0], to = new T.Color(color).getRGB(new T.Color(), T.SRGBColorSpace), want = [to.r, to.g, to.b];
  for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) mid[k] += p[i + k] / n;
  for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) p[i + k] = p[i + k] / Math.max(1, mid[k]) * want[k] * 255;
  g.putImageData(d, x * s, y * s);
}
export function housePaint(name, { colors = {}, lit = false } = {}) {
  const H = HOUSES[name], use = Object.entries({ ...H.colors, ...colors }).filter(([k, c]) => c && H.squares[k]), key = name + JSON.stringify(use) + lit; if (paints.has(key)) return paints.get(key);
  const pic = pictures.get(name), size = pic.width, c = Object.assign(document.createElement('canvas'), { width: size, height: size }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(pic, 0, 0);
  for (const [k, color] of use) recolor(g, H.squares[k], color, size);
  const m = toonOf(new T.MeshStandardMaterial({ map: texture(c) })); m.name = 'house ' + name;
  if (lit) { const e = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), q = e.getContext('2d'), [x, y, w, h] = H.squares.glass; q.fillStyle = '#000'; q.fillRect(0, 0, 64, 64); q.fillStyle = VILLAGE_COLORS.lit; q.fillRect(x * 16, y * 16, w * 16, h * 16); m.emissive.set('#ffffff'); m.emissiveMap = texture(e); m.emissiveIntensity = .75; }
  paints.set(key, m); return m;
}
export const houseParts = (name, root) => Object.fromEntries(Object.entries(HOUSES[name].parts).map(([k, n]) => [k, root.getObjectByName(n)]));
