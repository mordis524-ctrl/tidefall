// START ISLAND: models. Baked pieces (tools/atelier/isle, one unlit draw each) and the shore and island kits.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { SHORE_MODELS } from '../data/shoreModels.js';
import { toonOf } from '../core.js';
import { bakedPaint, cragPaint, own, seeThrough, track } from './paint.js';

const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder);
const files = new Map(), load = f => { if (!files.has(f)) files.set(f, gl.loadAsync(f)); return files.get(f); };
export const mixers = [];

export function baked(ctx, name, { hole = false, cast = true, parent = ctx.scene } = {}) {
  const holder = new T.Group(); holder.name = 'island:' + name; parent.add(holder);
  track(load('assets/models/blender/isle/' + name + '.glb').then(g => { g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (!o.isMesh) return; const m = own(new T.Mesh(o.geometry, name === 'rocks' ? cragPaint() : bakedPaint(hole)), { cast, receive: false }); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); holder.add(m); }); }));
  return holder;
}
// Keep the model's own glow picture: toonOf only carries the glow color over.
const looks = new Map();
function toonLook(src, hole) {
  const k = src.uuid + hole; if (looks.has(k)) return looks.get(k);
  const t = toonOf(src).clone(); t.emissiveMap = src.emissiveMap; t.emissive.copy(src.emissive); t.emissiveIntensity = src.emissiveIntensity; t.side = T.DoubleSide; if (hole) seeThrough(t); looks.set(k, t); return t;
}
export const loadModel = (file, { cast = true, hole = true } = {}) => load(file).then(g => {
  const root = cloneSkinned(g.scene); root.traverse(o => { if (!o.isMesh) return; o.material = toonLook(o.material, hole); o.userData.painted = true; o.castShadow = cast; o.receiveShadow = true; if (o.isSkinnedMesh) o.frustumCulled = true; });
  return { root, clips: g.animations };
});
export function play(root, clips, name) { if (!name || !clips.length) return null; const m = new T.AnimationMixer(root), c = clips.find(a => a.name === name); if (c) m.clipAction(c).play(); mixers.push(m); return m; }

// What blocks the way, as rows of circles so a turned model still fits: [x, z, r]
export function solidsOf(model, x, z, yaw = 0, size = 1) {
  const c = Math.cos(yaw), s = Math.sin(yaw), out = [];
  for (const [bx, bz, w, d] of SHORE_MODELS[model].blocks) { const r = Math.min(w, d) / 2, n = Math.max(1, Math.ceil(Math.max(w, d) / (r * 1.7))), len = Math.max(w, d) - 2 * r; for (let i = 0; i < n; i++) { const u = n > 1 ? -len / 2 + len * i / (n - 1) : 0, px = (bx + (w > d ? u : 0)) * size, pz = (bz + (w > d ? 0 : u)) * size; out.push([x + px * c + pz * s, z + pz * c - px * s, r * size]); } }
  return out;
}
export function model(ctx, { model: id, x, y, z, yaw = 0, size = 1, cast = true }) {
  const D = SHORE_MODELS[id], g = new T.Group(); g.position.set(x, y + (D.base || 0), z); g.rotation.y = yaw; g.scale.setScalar(size); g.name = 'shore:' + id; ctx.scene.add(g);
  for (const [cx, cz, r] of solidsOf(id, x, z, yaw, size)) ctx.circles.push({ x: cx, z: cz, r });
  track(loadModel(D.file, { cast }).then(({ root, clips }) => { g.add(root); play(root, clips, D.clip); })); return g;
}
