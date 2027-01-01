// THE NECKLACE (switch `dayThree`): a cord, a few shells and a piece of smooth glass around Nolan's neck, from the day he gets it on, wherever he is. Fact: hero.story.done['dayThree.necklace'].
//   wearNecklace(body, true | false)   puts it on a body or takes it off        makeGlass() = the piece of glass alone, for somebody's hand (js/evershore/dayThree/)
// It is made once per body and hangs on his chest bone. Where the cord lies: NECKLACE, meters in the space of his chest as he stands at rest (x = his left, y = up, z = ahead).
import * as THREE from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonOf } from '../core.js'; import { NECKLACE as N } from '../data/necklace.js';
let paints = null; const paint = () => paints ??= { cord: Object.assign(toonOf(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide })), { name: 'necklace' }), glass: Object.assign(toonOf(new THREE.MeshStandardMaterial({ color: N.glass, emissive: N.glow, emissiveIntensity: .55, transparent: true, opacity: .88, flatShading: true })), { name: 'necklace glass' }) };
const tinted = (g, c) => { if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); const t = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([t.r, t.g, t.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
// a small fan with ribs, its point up
function shell(size, c) { const P = [], I = [], n = 10; for (let j = 0; j <= 4; j++) for (let i = 0; i <= n; i++) { const r = j / 4, a = -1.15 + 2.3 * i / n, rib = 1 + (i % 2 ? .05 : -.03) * r; P.push(Math.sin(a) * r * size * rib, -Math.cos(a) * r * size * rib * 1.05, size * (.34 * Math.sin(r * 2.6) * Math.cos(a * .9) + (i % 2 ? .05 : 0) * r)); if (j < 4 && i < n) { const k = j * (n + 1) + i; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const o = g.toNonIndexed(); o.computeVertexNormals(); return tinted(o, c); }
export function glassShape(size) { const g = new THREE.DodecahedronGeometry(.5, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - .30 * Math.max(0, y); p.setXYZ(i, x * .74 * k + .08 * y, y * 1.25, z * .40); } g.scale(size, size, size); g.computeVertexNormals(); return g; }
function build(line, front) {          // line = points of the cord, front = how far along it the glass hangs (0..1)
  const curve = new THREE.CatmullRomCurve3(line.map(p => new THREE.Vector3(...p)), true, 'centripetal'), root = new THREE.Group(), L = [], n = 72; for (const s of [0, 1]) { const pts = []; for (let i = 0; i < n; i++) { const u = i / n, p = curve.getPointAt(u), a = u * 110 + s * Math.PI; pts.push(p.add(new THREE.Vector3(Math.cos(a), Math.sin(a), Math.sin(a * .5)).multiplyScalar(N.cord * .55))); } L.push(tinted(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), n * 2, N.cord, 5, true), s ? N.cordColor : N.cordDark)); }
  const M = new THREE.Matrix4(), X = new THREE.Vector3(), Yv = new THREE.Vector3(), Z = new THREE.Vector3(), mid = new THREE.Vector3(); for (let i = 0; i < n; i++) mid.addScaledVector(curve.getPointAt(i / n), 1 / n);
  const frame = u => { const p = curve.getPointAt((u + 1) % 1); X.copy(curve.getTangentAt((u + 1) % 1)); Z.copy(p).sub(mid).setY(.06).normalize(); Yv.crossVectors(Z, X).normalize(); if (Yv.y < 0) { Yv.negate(); X.negate(); } Z.crossVectors(X, Yv).normalize(); return [M.makeBasis(X, Yv, Z).setPosition(p.addScaledVector(Z, N.cord)), p]; };
  N.shells.forEach(([du, size, c], i) => { const [m] = frame(front + du); L.push(shell(size, c).applyMatrix4(new THREE.Matrix4().makeRotationZ((i % 2 ? 1 : -1) * .12)).applyMatrix4(m)); });
  const cord = new THREE.Mesh(mergeGeometries(L), paint().cord), [m, p] = frame(front), glass = new THREE.Mesh(glassShape(N.size), paint().glass); glass.applyMatrix4(new THREE.Matrix4().makeTranslation(0, -N.size * .66, N.size * .10)); glass.applyMatrix4(m); for (const o of [cord, glass]) { o.castShadow = true; o.frustumCulled = false; o.userData.painted = true; o.userData.keep = true; root.add(o); } void p; root.name = 'necklace'; root.userData.glass = glass; return root;
}
export function makeGlass() { const o = new THREE.Mesh(glassShape(N.size), paint().glass); o.castShadow = true; o.userData.painted = true; return o; }
const worn = new WeakMap();
export function wearNecklace(body, on) {
  if (!body) return null; let w = worn.get(body); if (!w && !on) return null;
  if (!w) {
    let bone = null, skin = null; body.traverse(o => { if (o.isBone && /Spine2$/.test(o.name)) bone = o; if (o.isSkinnedMesh && !o.userData.ol && (!skin || o.geometry.attributes.position.count > skin.geometry.attributes.position.count)) skin = o; }); if (!bone || !skin) return null;
    // the line is given in meters of the whole body at rest: from there into the space of the bone
    const i = skin.skeleton.bones.indexOf(bone), inv = skin.skeleton.boneInverses[i], bind = new THREE.Matrix4().copy(inv).multiply(skin.bindMatrix).multiply(new THREE.Matrix4().makeScale(...Array(3).fill(1))); w = build(N.line, N.front); w.matrixAutoUpdate = false; w.matrix.copy(bind); bone.add(w); worn.set(body, w);
  }
  w.visible = !!on; return w;
}
