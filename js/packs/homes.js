// THE VILLAGE HOMES, put together from loose pieces. What there is and how it stacks: js/data/villageHomes.js. Looks only, for any land.
//   const K = await loadHomes();   const home = K.make('fisher');   home.position.set(...)      or K.make({ floors: ['ground1', 'upper'], roof: 'roof3', extras: ['balcony'], colors: { roof: '#a33' } })
// A home is 2 drawings (the house and its door, home.door turns on its hinge), or 1 with { melt: true }. All homes of the game share ONE picture and ONE paint: the colors sit in the points
// of the shape, so a whole street can be melted into one drawing (js/land/newvale/homes.js).
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonOf } from '../core.js'; import { HOMES_FILE, HOMES_PICTURE, HOME_COLORS, KIT, homeOf } from '../data/villageHomes.js';
const HALF = .6;          // the middle of a square in the picture (tools/atelier/packs/homes.py)
// the squares, row by row: a color name, and how much lighter or darker than it
const SQUARES = ['trim', 'door', 'roof', ['roof', 1.14], 'wall', 'stoneCool', 'stone', 'stoneDark', 'wood', 'woodPale', 'woodDark', 'iron', 'planks', 'glass', 'brass', ['roof', .92]], GLASS = 13;
let ready = null, paints = {};
const pieces = new Map();
export const loadHomes = () => ready ??= (async () => {
  const [g, picture] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(HOMES_FILE), new T.TextureLoader().loadAsync(HOMES_PICTURE)]); g.scene.updateMatrixWorld(true);
  picture.colorSpace = T.SRGBColorSpace; picture.flipY = false; picture.anisotropy = 4;
  g.scene.traverse(o => { if (!o.isMesh) return; let n = o; while (n && !(n.name in KIT.floors || n.name in KIT.roofs || n.name in KIT.extras || n.name === 'door')) n = n.parent; if (n) pieces.set(n.name, plain(o)); });
  paints.day = paint(picture, false); paints.lit = paint(picture, true);
  return { make, paints, pieces };
})();
function paint(map, lit) {
  const m = toonOf(new T.MeshStandardMaterial({ map, vertexColors: true }));
  if (lit) { const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 64, 64); q.fillStyle = HOME_COLORS.lit; q.fillRect(16, 48, 16, 16); const e = new T.CanvasTexture(c); e.colorSpace = T.SRGBColorSpace; e.flipY = false; m.emissive.set('#ffffff'); m.emissiveMap = e; m.emissiveIntensity = .6; }
  m.name = 'home' + (lit ? ' lit' : ''); return m;
}
// a piece in real meters, without the small whole numbers of the file, and the square each point lies in
export function plain(o) {
  const g = o.geometry, out = new T.BufferGeometry(), n = g.attributes.position.count;
  for (const [k, size] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = g.attributes[k], f = new Float32Array(n * size); for (let i = 0; i < n; i++) for (let j = 0; j < size; j++) f[i * size + j] = a.getComponent(i, j); out.setAttribute(k, new T.BufferAttribute(f, size)); }
  out.setIndex(new T.BufferAttribute(new Uint32Array(g.index.array), 1)); out.applyMatrix4(o.matrixWorld);
  // points on the line between two squares belong to the square their triangle lies in
  const uv = out.attributes.uv, ix = out.index.array, sq = new Uint8Array(n); for (let i = 0; i < ix.length; i += 3) { let u = 0, v = 0; for (let k = 0; k < 3; k++) { u += uv.getX(ix[i + k]) / 3; v += uv.getY(ix[i + k]) / 3; } const s = Math.min(3, Math.floor(v * 4)) * 4 + Math.min(3, Math.floor(u * 4)); for (let k = 0; k < 3; k++) sq[ix[i + k]] = s; }
  out.userData.squares = sq; return out;
}
function colored(name, pal, x = 0, y = 0, z = 0) {
  const src = pieces.get(name), g = src.clone(), sq = src.userData.squares, c = new Float32Array(sq.length * 3); g.userData = {};
  for (let i = 0; i < sq.length; i++) c.set(pal[sq[i]], i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g.translate(x, y, z);
}
function make(h, { lit = false, melt = false, colors = {} } = {}) {
  const H = homeOf(h), C = { ...HOME_COLORS, ...H.colors, ...colors, ...(lit ? { glass: '#c08a48' } : {}) }, to = new T.Color(), pal = SQUARES.map(s => { const [n, k] = Array.isArray(s) ? s : [s, 1]; to.set(C[n]); return [to.r * k / HALF, to.g * k / HALF, to.b * k / HALF]; });
  const list = []; let y = 0, first = null; for (const f of H.floors) { if (f === 'upper') first ??= y; list.push(colored(f, pal, 0, y)); y += KIT.floors[f].up; }
  list.push(colored(H.roof, pal, 0, y)); for (const e of H.extras) { if (e === 'balcony' && first === null) continue; list.push(colored(e, pal, 0, e === 'balcony' ? first : 0)); }
  const door = colored('door', pal), out = new T.Group(), mat = lit ? paints.lit : paints.day, mesh = g => { const o = new T.Mesh(g, mat); o.castShadow = o.receiveShadow = true; return o; };
  if (melt) list.push(door.translate(...KIT.door)); const body = mesh(mergeGeometries(list)); body.name = 'home'; out.add(body);
  if (!melt) { out.door = mesh(door); out.door.name = 'homeDoor'; out.door.position.set(...KIT.door); out.add(out.door); }
  out.name = typeof h === 'string' ? 'home:' + h : 'home'; return out;
}
