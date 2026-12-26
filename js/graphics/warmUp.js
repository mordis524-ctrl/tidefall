// SPEED: gets the graphics card ready before the first fight.
// The browser builds a small program (a "shader") the first time each kind of paint is drawn, and that used to happen in
// the middle of a fight, as a stutter. Two fixes:
//   keepPrograms(renderer)   a finished effect no longer throws its program away, so it is never built twice
//   stage(...)               draws one of everything a fight needs, tiny, under the loading screen
import * as T from 'three';
import { keepHeroVisible } from '../fx/impact.js';

// three.js drops a program when the last material using it is disposed. Holding one extra use keeps it.
// Hand-written shaders are the exception: three.js finds those by a live material with the same code. So the first material of
// each code is never really thrown away. Without this the same effect was built anew every time it was played (found Dec 23 in
// Vesperlock's closing doors: two programs, a hiccup each time).
const held = new WeakSet();
const kept = new Map(), MOST = 500;   // MOST = a stop, in case a code ever holds a number that keeps changing
T.ShaderMaterial.prototype.dispose = function () {
  const code = this.vertexShader + '\n//\n' + this.fragmentShader + JSON.stringify(this.defines || null);
  if (kept.get(code) === this) return; if (!kept.has(code) && kept.size < MOST) { kept.set(code, this); return; }
  T.Material.prototype.dispose.call(this);
};
export const keptShaders = kept;   // for automated checks
export function keepPrograms(renderer) {
  const list = renderer.info.programs; if (!list) return;
  for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; if (held.has(p) || p.type === 'ShaderMaterial') continue; held.add(p); p.usedTimes++; }
}

// One small mesh per kind of paint that fight effects, drops and numbers use. Colors, sizes and shapes don't matter here:
// only the switches (see-through or not, picture or not, which side, glowing or not) pick the program.
export function paintSamples(map) {
  const out = [], tri = new T.PlaneGeometry(1, 1), v = new T.PlaneGeometry(1, 1);
  v.setAttribute('color', new T.BufferAttribute(new Float32Array(12).fill(1), 3));
  const mesh = m => { const o = new T.Mesh(tri, m); out.push(o); return o; };
  const inst = m => { const o = new T.InstancedMesh(tri, m, 1); o.setMatrixAt(0, new T.Matrix4()); out.push(o); return o; };
  for (const side of [T.FrontSide, T.BackSide, T.DoubleSide]) for (const pic of [null, map]) for (const toneMapped of [true, false]) {
    const see = new T.MeshBasicMaterial({ side, map: pic, toneMapped, transparent: true, depthWrite: false });
    mesh(see); if (side !== T.BackSide) mesh(new T.MeshBasicMaterial({ side, map: pic, toneMapped }));
    if (side !== T.BackSide && !toneMapped) inst(see);
  }
  // the way js/combatFx.js draws: one pass, sometimes with painted corners, and the kind that fades over the hero
  const over = new T.Group(); out.push(over);
  for (const side of [T.FrontSide, T.DoubleSide]) for (const toneMapped of [true, false]) for (const opt of [{}, { map }, { vertexColors: true }]) {
    const make = () => new T.MeshBasicMaterial({ side, toneMapped, transparent: true, depthWrite: false, forceSinglePass: true, ...opt });
    out.push(new T.Mesh(v, make())); over.add(new T.Mesh(v, make()));
    if (!opt.map) { const i = new T.InstancedMesh(v, make(), 1); i.setMatrixAt(0, new T.Matrix4()); i.setColorAt(0, new T.Color()); out.push(i); }
  }
  keepHeroVisible(over, new T.Vector3());
  for (const toneMapped of [true, false]) for (const pic of [null, map]) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: pic, toneMapped, transparent: true })); out.push(s);
    out.push(new T.Points(v, new T.PointsMaterial({ map: pic, toneMapped, transparent: true, size: .1 })));
  }
  return out;
}
export function solidSamples(toon, map) {
  const out = [], g = new T.BoxGeometry();
  for (const side of [T.FrontSide, T.DoubleSide]) for (const pic of [null, map]) for (const shade of [true, false]) {
    const m = toon(new T.MeshStandardMaterial({ map: pic, side })), o = new T.Mesh(g, m); o.castShadow = shade; o.receiveShadow = !shade; out.push(o);
  }
  return out;
}

// Every shadow is drawn with one shared paint, and three.js looks again which program that needs whenever the kind of thing changes: single, many at once (in one color or many), with bones.
// What it gets then hangs on whoever is drawn first in that picture, so a program could still be missing hours later (a tree trunk in Applebell, Dec 25). These little
// things go through all of them once. They stand behind the camera, inside the light's view: only their shadow is drawn. Returns a function that takes them away
export function shadowSamples(scene, camera, map) {
  const root = new T.Group(), g = new T.PlaneGeometry(.01, .01), n = g.attributes.position.count, bone = new T.Bone(), skin = new T.Skeleton([bone]); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(new Uint16Array(n * 4), 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(Array.from({ length: n * 4 }, (_, i) => i % 4 ? 0 : 1), 4));
  camera.updateMatrixWorld(); root.position.copy(camera.getWorldDirection(new T.Vector3())).multiplyScalar(-3).add(camera.position);
  for (const [side, pic] of [[T.FrontSide, map], [T.FrontSide, null], [T.DoubleSide, map], [T.DoubleSide, null], [T.FrontSide, map]]) { const m = new T.MeshBasicMaterial({ side, map: pic });          // the first kind twice: the very first thing may be of the same kind as whatever was drawn before it
    const many = new T.InstancedMesh(g, m, 1), dyed = new T.InstancedMesh(g, m, 1), body = new T.SkinnedMesh(g, m); many.setMatrixAt(0, new T.Matrix4()); dyed.setMatrixAt(0, new T.Matrix4()); dyed.setColorAt(0, new T.Color()); body.bind(skin); for (const o of [new T.Mesh(g, m), many, body, dyed]) { o.castShadow = true; o.add(o === body ? bone : new T.Object3D()); root.add(o); } }
  scene.add(root); return () => { scene.remove(root); skin.dispose(); g.dispose(); for (const o of root.children) { o.material.dispose(); if (o.isInstancedMesh) o.dispose(); } };
}
// Puts everything in front of the camera for one drawn frame. Returns a function that takes it all away again.
export function stage(scene, at, objects) {
  const root = new T.Group(); root.position.copy(at); root.scale.setScalar(.02);
  for (const o of objects) { o.traverse?.(m => { m.userData.wasCulled = m.frustumCulled; m.frustumCulled = false; }); root.add(o); }
  scene.add(root);
  return () => { for (const o of [...root.children]) { root.remove(o); o.traverse(m => { m.frustumCulled = m.userData.wasCulled; delete m.userData.wasCulled; }); } scene.remove(root); };
}
