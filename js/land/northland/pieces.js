// THE HOME ISLAND, his pieces as shapes and where they stand (js/data/land/northland/things.js). One file, one picture, one paint for all of them.
//   const P = await loadNorth();   P.shape('Raft_Half', tint) = a geometry in plain meters.   P.paint = the one material.   Names: tools/atelier/packs/northland.mjs
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonOf } from '../../core.js'; import { unpack } from '../unpack.js';
import { LIGHT } from '../../data/land/northland/shape.js'; import { OLDWALLS, THINGS } from '../../data/land/northland/things.js'; import { PIECE } from '../../data/land/northland/colors.js';
import { fallenShapes } from './fallen.js'; import { NEW } from '../../data/newLooks.js';

const FOLDER = new URL('../../../assets/models/blender/northland/', import.meta.url).href, D = Math.PI / 180; let once;
export const loadNorth = () => once ??= (async () => {
  const [g, map] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(FOLDER + 'northland.glb'), new THREE.TextureLoader().loadAsync(FOLDER + 'northland.webp')]);
  map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = 4; g.scene.updateMatrixWorld(true); const shapes = new Map(), clean = s => s.replace(/[:.]/g, '');
  g.scene.traverse(o => { if (o.isMesh) { let n = o; while (n.parent && n.parent !== g.scene) n = n.parent; shapes.set(clean(n.name), unpack(o)); } });
  const paint = toonOf(new THREE.MeshStandardMaterial({ map, vertexColors: true, side: THREE.DoubleSide })); paint.name = 'northland pieces';
  const veil = () => { const m = toonOf(new THREE.MeshStandardMaterial({ map, vertexColors: true, side: THREE.DoubleSide })); m.alphaHash = true; m.name = 'northland lamp'; return m; };          // the same paint for something that may fade, dot by dot
  return { paint, veil, shape(name, tint = PIECE.all) { const s = shapes.get(clean(name)); if (!s) throw Error('no piece called ' + name); const o = s.clone(), c = Array.isArray(tint) ? { r: tint[0], g: tint[1], b: tint[2] } : new THREE.Color(tint), n = o.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); o.setAttribute('color', new THREE.BufferAttribute(a, 3)); return o; } };
})();
// the old walls and steps: pale like the rock of the island, but their cream edges (the card's first color, bottom left) keep the color they were painted in. mirror = the same wall the other way round
const masonry = (P, n, mirror) => { const g = P.shape(n, PIECE.old), c = g.attributes.color, u = g.attributes.uv; for (let i = 0; i < c.count; i++) if (u.getX(i) < .25 && u.getY(i) > .75) c.setXYZ(i, ...PIECE.cream);
  if (mirror) { for (const a of [g.attributes.position, g.attributes.normal]) for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i)); const t = g.index; for (let i = 0; i < t.count; i += 3) { const b = t.getX(i + 1); t.setX(i + 1, t.getX(i + 2)); t.setX(i + 2, b); } } return g; };
// the lighthouse as it is today: lamp and windows broken, the door shut, four letters gone from the sign
const HOUSE = ['Tower', 'Door', 'LeanTo', 'Stairs', 'Rails', 'Balcony'].map(n => 'Lighthouse:' + n), LAMP = ['LampRoom', 'Roof', 'WindowsBroken', 'LampBroken'].map(n => 'Lighthouse:' + n), SIGN = ['DoorSign', 'Letter_N1', 'Letter_O', 'Letter_L', 'Letter_A', 'Letter_N2'].map(n => 'DoorSign:' + n), SIGN_AT = [-.70, 2.72, 4.83, -8.2 * D, 2.2 * D];
const FADE = { near: 2.7, up: 12, time: .18 };          // the lamp fades while he is up there and it stands this close to the line from him to the camera
export function createPieces({ root, H, player, lift, house = null }) {          // house = Nolan's room behind the door (room.js, switch lightRoom)
  let left = 1, lamp = null, veil = null, seen = 1; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), one = new THREE.Vector3(1, 1, 1), S = new THREE.Vector3(), V = new THREE.Vector3();
  const place = (x, y, z, deg, k, tilt = 0) => M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, deg * D, tilt)), S.setScalar(k)).clone(), low = H.bed;
  loadNorth().then(P => {
    veil = P.veil(); const show = (g, name, cast = true, paint = P.paint) => { g.computeBoundingSphere(); const o = new THREE.Mesh(g, paint); o.name = 'nl:' + name; o.userData.painted = true; o.castShadow = cast; o.receiveShadow = true; o.matrixAutoUpdate = false; root.add(o); return o; };
    { const foot = new THREE.Matrix4().makeTranslation(LIGHT[0], H.foot, LIGHT[1]), [x, y, z, yaw, tilt] = SIGN_AT, sign = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, tilt, 'YXZ')), one); const hull = mergeGeometries([...(house ? house.walls(P) : HOUSE.map(n => P.shape(n))), ...SIGN.map(n => P.shape(n).applyMatrix4(sign))]).applyMatrix4(foot); show(house ? house.hull(hull) : hull, 'lighthouse', true, house ? house.paint(P.paint) : P.paint); lamp = show(mergeGeometries(LAMP.map(n => P.shape(n))).applyMatrix4(foot), 'lamp', true, veil); }
    // the old walls: a few shapes, many places. Each leans with the ground it lies on. One shape per part of the island, so the far ones aren't drawn when he looks away
    const kinds = new Map(), wallOf = (n, m) => { const id = n + m; if (!kinds.has(id)) kinds.set(id, masonry(P, n, m)); return kinds.get(id); }, parts = { hill: [], sand: [], end: [] };
    for (const [n, x, z, deg, k, sunk, mirror] of OLDWALLS) parts[x < 25 ? 'hill' : x < 90 ? 'sand' : 'end'].push(wallOf(n, mirror).clone().applyMatrix4(place(x, low(x, z) - sunk, z, deg, k, .05 * Math.sin(x * 3 + z))));
    for (const [n, L] of Object.entries(parts)) show(mergeGeometries(L), 'oldWall ' + n);
    for (const [n, g] of fallenShapes(low)) show(g, 'fallen ' + n);
    const arch = [], rest = []; for (const [n, x, z, deg, k, sunk] of THINGS) { if (NEW.rockCrab && n === 'Raft_Half') continue;          /* ROCKCRAB: js/evershore/crabFight/raft.js draws it, and breaks it */ const y = n === 'BeachSteps' ? 4.28 : low(x, z); (n === 'BigCrabArch' ? arch : rest).push((/^OldStep/.test(n) ? masonry(P, n) : P.shape(n, n === 'BigCrabArch' ? PIECE.arch : /^Old|^Tide/.test(n) ? PIECE.old : PIECE.all)).applyMatrix4(place(x, y - sunk, z, deg, k))); }
    show(mergeGeometries(arch), 'arch'); show(mergeGeometries(rest), 'things');
  }).catch(e => console.warn('home island:', e.message)).finally(() => { left = 0; });
  return { ready: () => !left, frame(cam, dt) {
    if (!lamp) return; const P = player.position, X = LIGHT[0] - .49, Z = LIGHT[1]; let want = 1;
    if (lift.heroY > H.foot + FADE.up && Math.hypot(P.x - LIGHT[0], P.z - LIGHT[1]) < 7) { const dx = cam.position.x - P.x, dz = cam.position.z - P.z, t = Math.min(1, Math.max(0, ((X - P.x) * dx + (Z - P.z) * dz) / (dx * dx + dz * dz || 1))); if (t > .02 && Math.hypot(P.x + dx * t - X, P.z + dz * t - Z) < FADE.near) want = 0; }
    seen += (want - seen) * Math.min(1, dt / FADE.time); if (Math.abs(seen - want) < .01) seen = want; veil.opacity = seen; lamp.visible = seen > .02; } };
}
