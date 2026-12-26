// THE VILLAGE PIECES from free packs. Shapes in a few small files, paint shared by all of them, colors from js/data/packVillage.js. Looks only.
//   const V = await loadVillage(['cottage_small', 'props']);      which files (none = all)
//   const house = V.make('cottage_small', { set: 1 });  house.position.set(...)      also V.make('barrel'), V.make('wall_door', { colors: { painted: '#a33' } })      lit: true = light behind the windows
// Nothing in the game loads this file yet (see docs/PACKS.md).
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { housePaint, houseParts, isHouse, loadHousePaint } from './houses.js'; import { outlineFine, toonOf } from '../core.js'; import { VILLAGE_COLORS, VILLAGE_FILES, VILLAGE_FOLDER, VILLAGE_SETS } from '../data/packVillage.js';
const PAINTED = { wood: 'wood', painted: 'wood', plaster: 'plaster', stone: 'stone', rubble: 'rubble', tiles: 'tiles', metal: 'metal', crate: 'crate', cloth: 'cloth' }, HALF = .58, pieces = new Map(), mats = new Map(), pics = new Map();
const pic = n => { if (!pics.has(n)) { const t = new T.TextureLoader().load(VILLAGE_FOLDER + n + '.webp'); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.flipY = false; t.anisotropy = 4; pics.set(n, t); } return pics.get(n); };
function paint(kind, color) {
  const key = kind + color; if (mats.has(key)) return mats.get(key); const c = new T.Color(color), map = PAINTED[kind] && pic(PAINTED[kind]); if (map) c.multiplyScalar(1 / HALF);
  const m = toonOf(new T.MeshStandardMaterial({ map: map || null, color: c, vertexColors: kind !== 'glass' && kind !== 'lit', side: kind === 'cloth' || kind === 'fish' ? T.DoubleSide : T.FrontSide })); if (kind === 'lit') { m.emissive.set(color); m.emissiveIntensity = .55; } m.name = 'village ' + kind; mats.set(key, m); return m;
}
let loader;
export async function loadVillage(files = Object.keys(VILLAGE_FILES)) {
  loader ??= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  await Promise.all(files.map(async f => { if (isHouse(f)) await loadHousePaint(f); if (pieces.has(VILLAGE_FILES[f][0])) return; const g = await loader.loadAsync(VILLAGE_FOLDER + f + '.glb'); g.scene.updateMatrixWorld(true); for (const n of VILLAGE_FILES[f]) pieces.set(n, g.scene.getObjectByName(n)); }));
  return { names: [...pieces.keys()], make(name, { set = null, colors = {}, lit = false, ink = /^(cottage|wall)/.test(name) || isHouse(name) ? 0 : .022 } = {}) {
    const src = pieces.get(name), pal = { ...VILLAGE_COLORS, ...(set == null ? {} : VILLAGE_SETS[set % VILLAGE_SETS.length]), ...colors }, out = new T.Group(), body = src.clone(true); out.add(body); out.name = name;
    if (isHouse(name)) { const m = housePaint(name, { colors, lit }); body.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = true; } }); out.parts = houseParts(name, body); return out; }
    body.traverse(o => { if (!o.isMesh) return; let kind = o.material.name.split('.')[0]; if (lit && kind === 'glass') kind = 'lit'; o.material = paint(kind, pal[kind] || '#b09a80'); o.castShadow = o.receiveShadow = true; }); if (ink) inkOf(body, ink); return out; } };
}
// The line around things (small ones only: houses have none, like the big bosses in the camera behind the hero). The files keep their points as small whole numbers, so the line is as thick as asked after the piece's own scale.
function inkOf(body, th) { body.updateMatrixWorld(true); body.traverse(o => { if (o.isMesh && !o.userData.ol && !o.userData.inked) { o.userData.inked = true; } }); const by = new Map(); body.traverse(o => { if (o.isMesh) { const s = o.matrixWorld.getMaxScaleOnAxis().toFixed(5); (by.get(s) || by.set(s, []).get(s)).push(o); } }); for (const [s, l] of by) for (const o of l) { const one = new T.Group(), p = o.parent; one.add(o); outlineFine(one, th / +s); p.add(o); } }
