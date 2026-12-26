// THE SWORD COMBOS on a plain figure (js/data/packCombos.js). Only for pack-combos-test.html.
//   const F = await createFigure(scene, x);   F.play('quick', { speed: 1, once: false });   F.single('jog');   F.update(dt);
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { outlineFine, outlineSkinned, toonOf } from '../core.js'; import { COMBOS, FIGHT_MOVES, FIGURE, SHOW, SWORD } from '../data/packCombos.js';
const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), files = new Map(), file = f => files.get(f) || files.set(f, L.loadAsync(f)).get(f);
const at = (keys, t) => { let i = 1; while (i < keys.length - 1 && t > keys[i][0]) i++; const [a, x] = keys[i - 1], [b, y] = keys[i]; return x + (y - x) * Math.min(1, Math.max(0, (t - a) / (b - a))); };
export async function createFigure(scene, x = 0, color = '#c9b7a4') {
  const [g, mv, sw] = await Promise.all([file(FIGURE), file(FIGHT_MOVES), file(SWORD)]), root = new T.Group(), body = clone(g.scene); root.add(body); scene.add(root); root.position.x = x;
  body.traverse(o => { if (o.isMesh) { o.material = toonOf(new T.MeshStandardMaterial({ color: /Joint/.test(o.material.name) ? '#4d5a78' : color, emissive: '#2a2420' })); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); outlineSkinned(body);
  // the way he travels is taken out of the clip and given to `root`, so blows can follow each other
  const clips = {}, way = {}; for (const c of mv.animations) { const k = c.clone(), i = k.tracks.findIndex(t => t.name === 'root.position'); if (i >= 0) { const t = k.tracks.splice(i, 1)[0]; way[c.name] = t.createInterpolant(new Float32Array(3)); } clips[c.name] = k; }
  const rootBone = body.getObjectByName('root'), rootHome = rootBone.position.clone(), turnRoot = rootBone.parent.getWorldQuaternion(new T.Quaternion()), mixer = new T.AnimationMixer(body), slots = [], slotOf = (name, n) => slots[n + name] ??= (() => { const a = mixer.clipAction(n ? Object.assign(clips[name].clone(), { uuid: T.MathUtils.generateUUID() }) : clips[name]); a.play(); a.setEffectiveWeight(0); a.setEffectiveTimeScale(0); return a; })();
  const pathAt = (name, t) => { const w = way[name]; return w ? new T.Vector3().fromArray(w.evaluate(t)).sub(rootHome).applyQuaternion(turnRoot) : new T.Vector3(); };
  // the sword in his right hand: the handle runs from the little finger to the first one
  const B = n => body.getObjectByName(n); slotOf('ready', 0).setEffectiveWeight(1); mixer.update(0); body.updateMatrixWorld(true); const W = n => B(n).getWorldPosition(new T.Vector3()), up = W('index_01_r').sub(W('pinky_01_r')).normalize(), out = W('middle_02_r').sub(W('hand_r')).normalize(), side = new T.Vector3().crossVectors(up, out).normalize(); out.crossVectors(side, up);
  const grip = new T.Group(), palm = W('middle_01_r').lerp(W('middle_03_r'), .45).add(W('ring_01_r').lerp(W('ring_03_r'), .45)).multiplyScalar(.5), blade = new T.Group(); grip.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(out, up, side)); grip.position.copy(palm); scene.add(grip); grip.updateMatrixWorld(true); B('hand_r').attach(grip); grip.add(blade);
  const sword = sw.scene.clone(true); sword.updateMatrixWorld(true); const box = new T.Box3().setFromObject(sword), size = box.getSize(new T.Vector3()), long = Math.max(size.x, size.y, size.z), k = 1.12 / long; sword.traverse(o => { if (o.isMesh) o.material = toonOf(o.material); }); const hold = new T.Group(); hold.add(sword); hold.scale.setScalar(k); sword.position.set(-(box.min.x + box.max.x) / 2, -box.min.y - long * .13, -(box.min.z + box.max.z) / 2); blade.add(hold); outlineFine(hold, .012 / k);
  const tipAt = 1.12 * .87, tip = new T.Vector3(), was = new T.Vector3(), low = new T.Vector3();
  // the ribbon behind the blade
  const N = 56, pos = new Float32Array(N * 6), alpha = new Float32Array(N * 2), idx = []; for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(pos, 3)); rg.setAttribute('a', new T.BufferAttribute(alpha, 1)); rg.setIndex(idx);
  const ribbon = new T.Mesh(rg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;void main(){gl_FragColor=vec4(mix(vec3(.55,.85,1.),vec3(1.),v),v*.75);}' })); ribbon.frustumCulled = false; scene.add(ribbon); const trail = []; let age = 0;
  const me = { root, body, hits: 0, last: 0, home: x, onHit: null };
  let combo = null, one = null, n = 0, t = 0, stop = 0, base = new T.Vector3(x, 0, 0), speed = 1, prev = null, done = false;
  const begin = i => { n = i; t = 0; done = false; const b = combo.blows[i], from = pathAt(b.clip, b.keys[0][1]); base.copy(root.position).sub(from); };
  me.play = (id, o = {}) => { combo = COMBOS.find(c => c.id === id); one = null; speed = o.speed ?? speed; me.reset(); prev = { clip: 'ready', time: 0 }; begin(0); return me; };
  me.single = (name, o = {}) => { one = name; combo = null; t = 0; speed = o.speed ?? speed; me.reset(); return me; };
  me.speed = s => { speed = s; }; me.reset = () => { root.position.set(me.home, 0, 0); trail.length = 0; };
  const pose = list => { for (const k in slots) slots[k].setEffectiveWeight(0); list.forEach(([name, time, w], i) => { const a = slotOf(name, i); a.time = Math.min(time, clips[name].duration - 1e-4); a.setEffectiveWeight(w); }); mixer.update(0); rootBone.position.copy(rootHome); };
  // A cut lasts two or three pictures. To draw its ribbon round, he is moved in small steps, up to eight for each picture.
  me.update = dt => { if (stop > 0) { stop -= dt; step(0); return; } dt *= speed; const n = Math.min(8, Math.max(1, Math.ceil(dt * 300))); for (let i = 0; i < n && !(i && stop > 0); i++) step(dt / n); };
  const step = dt => {
    if (one) { const c = clips[one], loop = /ready|jog|sprint/.test(one); t += dt; if (t > c.duration + (loop ? 0 : .5)) { t = loop ? t - c.duration : 0; if (!loop) me.reset(); } const s = Math.min(t, c.duration - 1e-3); pose([[one, s, 1]]); if (!loop) root.position.copy(pathAt(one, s)).add(new T.Vector3(me.home, 0, 0)); }
    else if (combo) { const b = combo.blows[n], end = b.keys.at(-1)[0], last = n === combo.blows.length - 1; const old = t; t += dt; const src = at(b.keys, t), w = Math.min(1, t / b.blend);
      if (old < b.hit && t >= b.hit) { stop = SHOW.stop[b.big ? 1 : 0]; me.hits++; me.onHit?.(b, n); }
      if (last && t > end) { const k = Math.min(1, (t - end) / .28); pose([[b.clip, src, 1 - k], ['ready', 0, k]]); if (t > end + .28 + SHOW.rest) { me.reset(); prev = { clip: 'ready', time: 0 }; begin(0); me.onLoop?.(); } }
      else { pose(w < 1 ? [[b.clip, src, w], [prev.clip, prev.time, 1 - w]] : [[b.clip, src, 1]]); root.position.copy(base).add(pathAt(b.clip, src)); root.position.y = 0; if (!last && t >= b.next) { prev = { clip: b.clip, time: src }; begin(n + 1); } } }
    root.updateMatrixWorld(true); was.copy(tip); blade.localToWorld(tip.set(0, tipAt, 0)); blade.localToWorld(low.set(0, tipAt * .35, 0)); const v = dt > 0 ? tip.distanceTo(was) / dt : 0, quick = combo && v < 200 ? Math.min(1, Math.max(0, (v - SHOW.quick) / 14)) : 0; me.last = v; if (dt > 0) blade.scale.y += (1 + SHOW.smear * quick - blade.scale.y) * Math.min(1, dt * 60);
    if (dt > 0) { age += dt; trail.unshift([tip.clone(), low.clone(), quick, age]); if (trail.length > N) trail.pop(); } for (let i = 0; i < N; i++) { const q = trail[i] || trail.at(-1); if (!q) break; q[0].toArray(pos, i * 6); q[1].toArray(pos, i * 6 + 3); alpha[i * 2] = q[2] * Math.max(0, 1 - (age - q[3]) / .16); alpha[i * 2 + 1] = 0; } rg.attributes.position.needsUpdate = rg.attributes.a.needsUpdate = true;
  };
  return me;
}
