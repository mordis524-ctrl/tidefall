// THE FURNITURE KIT, drawn. What there is, its colors and sizes: js/data/furniture.js. Looks only, for any land.
//   const F = await loadFurniture();   const t = F.make('table_round', { set: 'tavern' });   t.position.set(...)      chest, wardrobe: t.parts.chest_lid turns, F.open(t, 0..1)
//   F.melt([['chair', x, y, z, yaw, { set }], ...])   a whole room as ONE shape, for F.paint. A lid or a door in it stays shut
//   F.wicks('candle')   where its flames sit
// All furniture of the game shares one picture and one paint: the colors sit in the points of the shape, like the village homes (js/packs/homes.js).
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonOf } from '../core.js'; import { plain } from './homes.js';
import { BOTTLES, FURNITURE_COLORS, FURNITURE_FILE, FURNITURE_PARTS, FURNITURE_PICTURE, FURNITURE_SETS } from '../data/furniture.js';
const HALF = .6, SQUARES = ['wood', 'woodPale', 'woodDark', 'woodGray', 'stone', 'stoneDark', 'iron', 'brass', 'cloth', 'cloth2', 'cream', 'rope', 'glass', 'bread', 'wax', 'stew'], GLASS = 12, WAX = 14;
const ALONE = new Set(Object.values(FURNITURE_PARTS).flatMap(Object.keys)), pieces = new Map(), M = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), ONE = new T.Vector3(1, 1, 1);
let ready = null, paint = null;
export const loadFurniture = () => ready ??= (async () => {
  const [g, picture] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(FURNITURE_FILE), new T.TextureLoader().loadAsync(FURNITURE_PICTURE)]); g.scene.updateMatrixWorld(true);
  picture.colorSpace = T.SRGBColorSpace; picture.flipY = false; picture.anisotropy = 4;
  g.scene.traverse(o => { if (!o.isMesh) return; let n = o; while (n.name.endsWith('_shape') || !n.name) n = n.parent; const s = plain(o); s.applyMatrix4(M.copy(n.matrixWorld).invert()); s.userData.at = n.parent && ALONE.has(n.name) ? n.position.clone() : null; s.userData.lumps = lumps(s, n.name); pieces.set(n.name, s); });
  paint = toonOf(new T.MeshStandardMaterial({ map: picture, vertexColors: true })); paint.name = 'furniture';
  return { names: [...pieces.keys()], make, open, melt, wicks, box, paint };
})();
// the loose bottles, jars and candles inside a piece: which lump each glass point belongs to, and the top of every candle
function lumps(g, name) {
  const sq = g.userData.squares, P = g.attributes.position, ix = g.index.array, up = new Map(), at = new Int32Array(P.count), ids = [];
  for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 500)).join() + (sq[i] === GLASS ? 'g' : sq[i] === WAX ? 'w' : 'o'); if (!up.has(k)) { up.set(k, ids.length); ids.push(ids.length); } at[i] = up.get(k); }
  const top = i => { while (ids[i] !== i) i = ids[i] = ids[ids[i]]; return i; }; for (let i = 0; i < ix.length; i += 3) { const a = top(at[ix[i]]); ids[top(at[ix[i + 1]])] = a; ids[top(at[ix[i + 2]])] = a; }
  const lump = new Uint8Array(P.count), seen = new Map(), boxes = new Map(); for (let i = 0; i < P.count; i++) { const t = top(at[i]); if (sq[i] === GLASS) { if (!seen.has(t)) seen.set(t, seen.size); lump[i] = seen.get(t); } if (sq[i] === WAX) { if (!boxes.has(t)) boxes.set(t, new T.Box3()); boxes.get(t).expandByPoint(new T.Vector3().fromBufferAttribute(P, i)); } }
  const out = []; if (/candle|chandelier/.test(name)) for (const b of [...boxes.values()].sort((a, b) => b.max.y - b.min.y - a.max.y + a.min.y)) { const c = b.getCenter(new T.Vector3()); c.y = b.max.y; if (!out.some(o => Math.hypot(o.x - c.x, o.z - c.z) < .12)) out.push(c); }
  g.userData.wicks = out; return seen.size > 1 ? lump : null;
}
const tint = new T.Color(), rgb = c => { tint.set(c); return [tint.r / HALF, tint.g / HALF, tint.b / HALF]; }, glassy = BOTTLES.map(rgb);
function colored(name, { set = null, colors = {} } = {}) {
  const src = pieces.get(name); if (!src) throw new Error('no furniture called ' + name); const C = { ...FURNITURE_COLORS, ...FURNITURE_SETS[set], ...colors }, pal = SQUARES.map(s => rgb(C[s])), g = src.clone(), { squares: sq, lumps: L } = src.userData, c = new Float32Array(sq.length * 3); g.userData = {};
  for (let i = 0; i < sq.length; i++) c.set(L && sq[i] === GLASS ? glassy[L[i] * 5 % glassy.length] : pal[sq[i]], i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g;
}
const mesh = (g, name) => { const o = new T.Mesh(g, paint); o.castShadow = o.receiveShadow = true; o.name = name; return o; };
function make(name, o = {}) {
  const out = new T.Group(); out.name = 'furniture:' + name; out.parts = {}; out.add(mesh(colored(name, o), name));
  for (const p of Object.keys(FURNITURE_PARTS[name] || {})) { const m = mesh(colored(p, o), p); m.position.copy(pieces.get(p).userData.at); out.add(out.parts[p] = m); } return out;
}
function open(o, k) { for (const [p, turn] of Object.entries(FURNITURE_PARTS[o.name.slice(10)] || {})) if (turn) o.parts[p].rotation[turn[0]] = turn[1] * k; }
function melt(list) {
  const all = []; for (const [n, x, y, z, yaw = 0, o = {}] of list) { Q.setFromAxisAngle(UP, yaw); M.compose(new T.Vector3(x, y, z), Q, ONE); all.push(colored(n, o).applyMatrix4(M)); for (const p of Object.keys(FURNITURE_PARTS[n] || {})) all.push(colored(p, o).translate(...pieces.get(p).userData.at).applyMatrix4(M)); }
  return mergeGeometries(all);
}
const wicks = name => pieces.get(name).userData.wicks;
// a plain block in one color of the picture, for walls, floors and beams that belong to the furniture: middle, size, color, turn
const from = new Map(SQUARES.map((s, i) => [s, i]));
function box(square, [x, y, z], [w, h, d], color = FURNITURE_COLORS[square], yaw = 0, tilt = 0) {
  const g = new T.BoxGeometry(w, h, d), i = from.get(square), uv = g.attributes.uv, P = g.attributes.position, N = g.attributes.normal, c = new Float32Array(P.count * 3), col = rgb(color), long = w >= d ? 0 : 2;
  // the grain runs along the longer side, 4 m of it to a square
  for (let k = 0; k < P.count; k++) { const p = [P.getX(k), P.getY(k), P.getZ(k)], n = Math.abs(N.getX(k)) > .5 ? 0 : Math.abs(N.getY(k)) > .5 ? 1 : 2, [a, b] = [0, 1, 2].filter(q => q !== n), s = [w, h, d], f = q => .06 + .88 * Math.min(1, s[q] / 4) * (p[q] / s[q] + .5), swap = s[a] > s[b]; uv.setXY(k, (i % 4 + f(swap ? b : a)) / 4, (Math.floor(i / 4) + f(swap ? a : b)) / 4); c.set(col, k * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); if (tilt) g.rotateZ(tilt); return g.rotateY(yaw).translate(x, y, z);
}
