// A small box of shapes for the things of the Dandledown (finds.js, places.js): every shape gets its own ramp of color from bottom to top,
// everything of one thing becomes one mesh with a thin ink line, what shines becomes a second one without shading.
import * as THREE from 'three';
import { outlineFine } from '../../core.js';
import { ramp } from './flora.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), solidMat = new THREE.MeshLambertMaterial({ vertexColors: true }), shineMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
export function sculpt(make, { ink = .035, shadow = true } = {}) {
  const parts = [[], []], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  function put(geo, pal, x, y, z, { turn = [0, 0, 0], size = [1, 1, 1], lit = 0, up = true, dark = .12 } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv'); g.computeBoundingBox(); const b = g.boundingBox, P = g.attributes.position, C = new Float32Array(P.count * 3), list = Array.isArray(pal) ? pal : [pal, pal];
    const N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const h = (P.getY(i) - b.min.y) / Math.max(.001, b.max.y - b.min.y), c = ramp(list, up ? h * .85 + .08 + dark * N.getY(i) : .5 + .4 * N.getY(i)); C.set(lit ? [c.r * .92, c.g * .92, c.b * .92] : [c.r * .62, c.g * .6, c.b * .62], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.applyMatrix4(M.compose(V(x, y, z), Q.setFromEuler(E.set(...turn)), V(...size))); parts[lit ? 1 : 0].push(g); return api;
  }
  const soft = (w, h, d, r = .12) => { const g = new THREE.BoxGeometry(w, h, d, 4, 4, 4), P = g.attributes.position, c = V(); r = Math.min(r, w / 2.2, h / 2.2, d / 2.2); for (let i = 0; i < P.count; i++) { const p = V(P.getX(i), P.getY(i), P.getZ(i)); c.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, p.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, p.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, p.z))); p.sub(c); if (p.lengthSq() > 1e-9) p.setLength(r); p.add(c); P.setXYZ(i, p.x, p.y, p.z); } g.computeVertexNormals(); return g; };
  const api = {
    box: (pal, w, h, d, x, y, z, o = {}) => put(soft(w, h, d, o.r), pal, x, y, z, o), ball: (pal, r, x, y, z, o = {}) => put(new THREE.SphereGeometry(r, o.n || 14, 10), pal, x, y, z, o),
    rod: (pal, r0, r1, h, x, y, z, o = {}) => put(new THREE.CylinderGeometry(r1, r0, h, o.n || 12, o.rings || 1), pal, x, y, z, o), ring: (pal, r, t, x, y, z, o = {}) => put(new THREE.TorusGeometry(r, t, 8, o.n || 28), pal, x, y, z, { up: false, ...o }),
    tube: (pal, path, r, o = {}) => put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(p => V(...p))), o.n || 18, r, 7), pal, 0, 0, 0, o), lathe: (pal, pts, x, y, z, o = {}) => put(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), o.n || 18), pal, x, y, z, o),
    crystal: (pal, r, h, x, y, z, o = {}) => { const g = new THREE.CylinderGeometry(r, r * .82, h, 6, 1, true).translate(0, h / 2, 0), t = new THREE.ConeGeometry(r, r * 1.5, 6, 1, true).translate(0, h + r * .75, 0); const j = join([g.toNonIndexed(), t.toNonIndexed()]); j.computeVertexNormals(); return put(j, pal, x, y, z, o); },
    put,
  };
  make(api); const root = new THREE.Group();
  if (parts[0].length) { const m = new THREE.Mesh(join(parts[0]), solidMat); m.castShadow = shadow; m.receiveShadow = true; m.userData.painted = true; root.add(m); if (ink) outlineFine(root, ink); }
  if (parts[1].length) { const m = new THREE.Mesh(join(parts[1]), shineMat); m.userData.painted = true; root.add(m); }
  return root;
}
function join(list) {
  const out = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'color']) { if (!list[0].attributes[n]) continue; const a = new Float32Array(list.reduce((s, g) => s + g.attributes[n].array.length, 0)); let k = 0; for (const g of list) { a.set(g.attributes[n].array, k); k += g.attributes[n].array.length; } out.setAttribute(n, new THREE.BufferAttribute(a, 3)); }
  out.computeBoundingSphere(); return out;
}
// a soft round light, lying down or facing the camera
let disc = null;
export function glow(color, size, { flat = false, strength = 1 } = {}) {
  disc ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), f = g.createRadialGradient(64, 64, 2, 64, 64, 64); for (const [t, a] of [[0, 1], [.25, .55], [.55, .18], [1, 0]]) f.addColorStop(t, `rgba(255,255,255,${a})`); g.fillStyle = f; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const m = { map: disc, color: new THREE.Color(color).multiplyScalar(strength * .5), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false };
  const o = flat ? new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial(m)) : new THREE.Sprite(new THREE.SpriteMaterial(m)); if (!flat) o.scale.set(size, size, 1); o.userData.painted = true; return o;
}
