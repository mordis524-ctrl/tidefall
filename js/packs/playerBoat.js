// THE HERO'S OWN BOAT, put together from loose pieces. What there is, what fits and what it is called: js/data/playerBoat.js. Looks only, for any land.
//   const B = await loadOwnBoat();   const boat = B.make({ sail: 2 }, { side: -1 });   boat.position.set(...)      boat.set({ long: true })   changes it, boat.frame(t)   wind in the sail
// About 9 drawings: the whole hull is one, what can move stays loose: boat.parts.sail, wheel, flag, cabin, door, mast, gate, plank.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonOf } from '../core.js'; import { plain } from './homes.js';
import { BOAT_COLORS, BOAT_FILE, BOAT_PICTURE, BOAT_SQUARES, PAINTS, PARTS, SOCKETS, clean, placesOf } from '../data/playerBoat.js';
const HALF = .6, pieces = new Map(), FIXED = ['hullFront', 'hullMiddle', 'hullBack', 'mast', 'rudder', 'plank', 'flag'], LOOSE = new Set(['sail', 'rolled', 'flag', 'wheel', 'cabin', 'door', 'mast', 'plank']);          // HALF: the middle of a square in the picture (tools/atelier/packs/boat.py)
let ready = null, paint = null, faint = {};
export const loadOwnBoat = () => ready ??= (async () => {
  const [g, map] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(BOAT_FILE), new T.TextureLoader().loadAsync(BOAT_PICTURE)]); g.scene.updateMatrixWorld(true);
  map.colorSpace = T.SRGBColorSpace; map.flipY = false; map.anisotropy = 4; const names = new Set([...FIXED, ...Object.keys(SOCKETS).flatMap(k => [k + 1, k + 2])]);
  g.scene.traverse(o => { if (!o.isMesh) return; let n = o; while (n && !names.has(n.name)) n = n.parent; if (n) pieces.set(n.name, plain(o)); });
  const wear = more => { const m = toonOf(new T.MeshStandardMaterial({ map, vertexColors: true, side: T.DoubleSide, ...more })); m.name = 'ownBoat'; return m; }; paint = wear({}); for (const k of ['cabin', 'mast']) faint[k] = wear({ transparent: true, depthWrite: false, opacity: 1 }); return { make, pieces };
})();
const file = (id, S) => { if (FIXED.includes(id)) return id; const part = id === 'rolled' ? 'sail' : Object.keys(PARTS).find(k => PARTS[k].pieces.includes(id)); return id + S[part]; };
function colored(name, pal) { const src = pieces.get(name), g = src.clone(), sq = src.userData.squares, c = new Float32Array(sq.length * 3); g.userData = {}; for (let i = 0; i < sq.length; i++) c.set(pal[sq[i]], i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; }
// side = where the plank lies: -1 or 1 on x
function make(state, { side = -1 } = {}) {
  const out = new T.Group(); out.name = 'ownBoat'; out.parts = {}; out.state = clean(state); let own = [];
  const mesh = (g, name) => { const o = new T.Mesh(g, paint); o.castShadow = o.receiveShadow = true; o.name = 'ownBoat:' + name; own.push(g); out.add(o); return o; };
  out.set = change => {
    const S = out.state = clean({ ...out.state, ...change }), to = new T.Color(), C = { ...BOAT_COLORS, ...PAINTS[S.paint].colors }, pal = BOAT_SQUARES.map(n => { to.set(C[n]); return [to.r / HALF, to.g / HALF, to.b / HALF]; }), body = [];
    for (const g of own) g.dispose(); own = []; out.clear(); out.parts = {};
    for (const id in SOCKETS) {
      if (id === (S.open ? 'rolled' : 'sail') || id === 'plank' && !S.plank || id === 'gate') continue; const g = colored(file(id, S), pal), at = placesOf(id, S.long);
      if (LOOSE.has(id)) { const o = out.parts[id === 'rolled' ? 'sail' : id] = mesh(g, id); o.position.set(...at[0]); if (id === 'plank') o.position.x *= side; continue; }
      for (const p of at) body.push(g.clone().translate(...p));
    }
    // gates: shut ones are part of the rails. The one at the plank turns on its corner, in over the deck
    const [gx, gy, gz] = SOCKETS.gate.at, gate = colored(file('gate', S), pal);
    for (const z of S.long ? [gz, gz + 6] : [gz]) for (const s of [-1, 1]) { if (z === gz && s === side) { const o = out.parts.gate = mesh(gate.clone().translate(0, 0, .7), 'gate'); o.position.set(s * gx, gy, gz - .7); o.rotation.y = S.plank ? -s * 1.5 : 0; } else body.push(gate.clone().translate(s * gx, gy, z)); }
    out.body = mesh(mergeGeometries(body), 'body'); for (const o of out.children) o.updateMatrix(); return out;
  };
  // the cabin or the mast steps out of the way of the camera: k = 1 is there, near 0 only a faint shape. Its shadow stays
  out.see = (what, k) => { for (const n of what === 'cabin' ? ['cabin', 'door'] : [what]) { const o = out.parts[n]; if (o) o.material = k > .99 ? paint : faint[what]; } faint[what].opacity = k; };
  // a little wind. Everything one stands on stays still
  out.frame = t => { const { sail, flag } = out.parts; if (sail && out.state.open) { sail.scale.z = 1 + .05 * Math.sin(t * .9) + .03 * Math.sin(t * 2.3); sail.rotation.x = .012 * Math.sin(t * .7); } if (flag) flag.rotation.y = .16 * Math.sin(t * 1.4) + .07 * Math.sin(t * 3.1); };
  return out.set({});
}
