// THE SOUL FIGHT, a soul with a real body: the file, her moves laid over each other, both hands on the oar, her eyes on the hero now and then, a rope that swings.
//   const b = await createSoulBody(SOUL_BODIES.nell, { scene });   b.play('Hit1')   b.step(dt, { x, z, y, face, vx, vz, fight, down, a, look })   b.at(out) = her right hand   b.blade(near, far)
// Every clip is cut in two, legs and the rest, so she can run and swing at the same time. The left hand is laid on the shaft after the clips, from wherever they have put it:
// so it stays on the oar while one move turns into the next one. Numbers: js/data/soulBodies.js. Clips: tools/blender-heroes/rig/nell_moves.py.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createSoulPaint } from './soulPaint.js';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = k => { k = clamp(k); return k * k * (3 - 2 * k); }, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), ease = (a, b, k) => a + (b - a) * k;
const LOWER = /(Hips|UpLeg|Leg|Foot|ToeBase)\./;
export async function createSoulBody(def, { scene }) {
  const load = new GLTFLoader(), [g, p] = await Promise.all([load.loadAsync(def.file), def.prop ? load.loadAsync(def.prop) : null]), root = g.scene, paint = createSoulPaint(def.paint, def.hair), bones = {}, veils = [];
  const flag = o => { o.userData.painted = o.userData.noOutline = o.userData.ol = o.userData.keep = o.userData.company = true; };
  const dress = (o, hair) => { const list = []; o.traverse(m => { if (m.isMesh) list.push(m); }); for (const m of list) {
    m.material = paint.skin(m.material.map, hair, !hair); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = 0; m.raycast = () => {}; flag(m); const v = m.isSkinnedMesh ? new THREE.SkinnedMesh(m.geometry, paint.veil(hair)) : new THREE.Mesh(m.geometry, paint.veil(hair)); if (m.isSkinnedMesh) v.bind(m.skeleton, m.bindMatrix); v.frustumCulled = false; v.renderOrder = -1; v.castShadow = false; v.raycast = () => {}; flag(v); m.parent.add(v); veils.push(v); } };
  dress(root, true); flag(root); root.rotation.order = 'YXZ'; scene.add(root); root.traverse(o => { if (o.isBone) bones[o.name.replace('mixamorig', '')] = o; }); root.updateMatrixWorld(true);
  const oar = new THREE.Group(); flag(oar); oar.matrixAutoUpdate = false; if (p) { dress(p.scene, false); oar.add(p.scene); } scene.add(oar);

  // ---------- where a shaft lies in each fist, measured on her own hands at rest ----------
  const pos = n => bones[n].getWorldPosition(V()), G = def.grip, hands = {}; for (const s of ['Left', 'Right']) {
    const w = pos(s + 'Hand'), along = pos(s + 'HandMiddle1').sub(w).normalize(), across = pos(s + 'HandIndex1').sub(pos(s + 'HandPinky1')); across.addScaledVector(along, -across.dot(along)).normalize(); const out = V().crossVectors(along, across), side = out.dot(pos(s + 'HandThumb1').sub(w)) < 0 ? -1 : 1; out.multiplyScalar(side);
    hands[s] = { side, turn: bones[s + 'Hand'].getWorldQuaternion(Q()).invert().multiply(Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(along, across, V().crossVectors(along, across)))) }; }          // from the bone to (along the fingers, across them = up the shaft, the third)
  const arm = [pos('LeftForeArm').distanceTo(pos('LeftArm')), pos('LeftHand').distanceTo(pos('LeftForeArm'))], headRest = bones.Head.getWorldQuaternion(Q()).invert();

  const hook = def.hook ? V().fromArray(def.hook).applyMatrix4(bones.Spine2.matrixWorld.clone().invert()) : V();
  // ---------- the clips: legs and the rest apart, everything runs on our own clock ----------
  const mixer = new THREE.AnimationMixer(root), acts = {}; for (const c of g.animations) { const part = (name, f) => { const a = mixer.clipAction(new THREE.AnimationClip(c.name + name, c.duration, c.tracks.filter(f))); a.play(); a.paused = true; a.enabled = false; return a; }; acts[c.name] = { long: c.duration, low: part('_low', t => LOWER.test(t.name)), up: part('_up', t => !LOWER.test(t.name)), l: 0, u: 0, t: 0, m: def.moves[c.name] || {} }; }
  const C = def.clips, over = []; let clock = Math.random() * 9, foot = 0, mix = { move: 0, run: 0, fight: 0, down: 0 }, grip = { both: 0, roll: 0, slide: 0 }, ready = false, seen = 0, glance = 2 + Math.random() * 3, nod = 9, fade = 1;
  const X = V(), Y = V(), Z = V(), S = V(), E = V(), W = V(), A = V(), B = V(), P = V(), N = V(), O = V(), T = V(), q = Q(), q2 = Q(), hq = Q(), M = new THREE.Matrix4(), was = {}, BENT = ['Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'x_rope0', 'x_rope1'].filter(n => bones[n]), rope = [0, 0, 0, 0], drag = V(), last = V(), hands4 = [];
  const world = (b, r) => { b.parent.getWorldQuaternion(q2).invert(); b.quaternion.copy(q2.multiply(r)); };          // give a bone a turn in the world
  function play(name, { rate = 1, start = 0, fade: f = .10, out = .24 } = {}) { const a = acts[name]; if (!a) return 0; over.push({ a, name, t: start, rate: rate * (a.m.rate || 1), k: 0, f, out }); if (over.length > 3) over.shift(); return (a.long - start) / (rate * (a.m.rate || 1)); }

  function blend(dt, s) {
    const pace = Math.hypot(s.vx, s.vz), go = (k, to, v) => { mix[k] += (to - mix[k]) * (1 - Math.exp(-dt * v)); }; go('move', pace > .45 ? 1 : 0, 9); go('run', soft((pace - 1.9) / 1.3), 8); go('fight', s.fight ? 1 : 0, 6); go('down', s.down ? 1 : 0, s.down ? 9 : 5); clock += dt;
    const speed = ease(pace / def.speed.walk / acts[C.walk].long, pace / def.speed.run / acts[C.run].long, mix.run); foot = (foot + dt * clamp(speed, .5, 2.5)) % 1;
    for (const k in acts) acts[k].l = acts[k].u = 0; const still = 1 - mix.move, base = { [C.idle]: still * (1 - mix.fight), [C.guard]: still * mix.fight, [C.walk]: mix.move * (1 - mix.run), [C.run]: mix.move * mix.run };
    for (const k in base) { acts[k].l = acts[k].u = base[k] * (1 - mix.down); acts[k].t = k === C.walk || k === C.run ? foot * acts[k].long : clock % acts[k].long; } acts[C.down].l = acts[C.down].u = mix.down; acts[C.down].t = clock % acts[C.down].long;
    for (let i = over.length - 1; i >= 0; i--) { const o = over[i]; o.t += dt * o.rate; if (o.t >= o.a.long || mix.down > .6) over.splice(i, 1); }
    for (const o of over) { const left = (o.a.long - o.t) / o.rate, k = soft(Math.min((o.age = (o.age || 0) + dt) / o.f, left / o.out)), legs = k * (1 - .92 * mix.move); for (const n in acts) { acts[n].u *= 1 - k; acts[n].l *= 1 - legs; } o.a.u += k; o.a.l += legs; o.a.t = o.t; }
    let both = 0, roll = 0, slide = 0; for (const n in acts) { const a = acts[n]; for (const [act, w] of [[a.low, a.l], [a.up, a.u]]) { act.enabled = w > .001; act.setEffectiveWeight(w); act.time = Math.min(a.t, a.long - 1e-4); } const h = a.m.both, x = a.t / a.long; if (h && x >= h[0] && x <= h[1]) both += a.u; roll += a.u * (a.m.roll || 0); slide += a.u * (a.m.slide || 0); }
    const k = ready ? 1 - Math.exp(-dt * 16) : 1; grip.both = both; grip.roll = ease(grip.roll, roll, k); grip.slide = ease(grip.slide, slide, k); ready = true;
  }
  // the oar in her right fist
  function hold() {
    const h = bones.RightHand; h.getWorldQuaternion(q); hq.copy(q).multiply(hands.Right.turn); X.set(1, 0, 0).applyQuaternion(hq); Y.set(0, 1, 0).applyQuaternion(hq); N.set(0, 0, hands.Right.side).applyQuaternion(hq); h.getWorldPosition(P).addScaledVector(X, G.along).addScaledVector(N, G.out);
    Z.copy(N).multiplyScalar(Math.cos(grip.roll)).addScaledVector(X, Math.sin(grip.roll)); O.copy(P).addScaledVector(Y, grip.slide); M.makeBasis(T.crossVectors(Y, Z), Y, Z).setPosition(O); oar.matrix.copy(M); oar.matrixWorldNeedsUpdate = true;
  }
  // her left hand on the shaft: the arm bends to it on the shortest way, half of a turned wrist goes into the forearm
  function join(w) {
    const up = bones.LeftArm, fore = bones.LeftForeArm, h = bones.LeftHand, L = hands.Left, most = (arm[0] + arm[1]) * G.reach; up.getWorldPosition(S); fore.getWorldPosition(E); h.getWorldPosition(W); const [near, like, far] = G.left; let d = like;
    const wrist = d => { B.copy(P).addScaledVector(Y, -d); A.copy(B).sub(E); A.addScaledVector(Y, -A.dot(Y)); if (A.lengthSq() < 1e-5) A.copy(X); A.normalize(); N.crossVectors(A, Y).multiplyScalar(L.side); return T.copy(B).addScaledVector(A, -G.along).addScaledVector(N, -G.out); };
    for (let i = 0; i < 3; i++) {
      const base = clamp(V0.copy(S).sub(P).dot(Y) * -1, near, far); d = like; if (wrist(d).distanceTo(S) > most) { let a = base, b = like; for (let j = 0; j < 7; j++) { const m = (a + b) / 2; if (wrist(m).distanceTo(S) > most) b = m; else a = m; } d = a; wrist(d); }
      const dir = V1.copy(T).sub(S), l = Math.min(dir.length(), most); dir.normalize(); const x = (arm[0] ** 2 - arm[1] ** 2 + l * l) / (2 * l), y = Math.sqrt(Math.max(0, arm[0] ** 2 - x * x)); const pole = V2.copy(i ? E0 : E).sub(S); if (!i) E0.copy(E); pole.addScaledVector(dir, -pole.dot(dir)).normalize(); E.copy(S).addScaledVector(dir, x).addScaledVector(pole, y); }
    was2[0].copy(up.quaternion); was2[1].copy(fore.quaternion); was2[2].copy(h.quaternion);
    q.setFromUnitVectors(V1.copy(E0).sub(S).normalize(), V2.copy(E).sub(S).normalize()).multiply(up.getWorldQuaternion(q2)); world(up, q); up.updateMatrixWorld(true);
    h.getWorldPosition(W); fore.getWorldPosition(V3); q.setFromUnitVectors(V1.copy(W).sub(V3).normalize(), V2.copy(T).sub(V3).normalize()).multiply(fore.getWorldQuaternion(q2)); world(fore, q); fore.updateMatrixWorld(true);
    M.makeBasis(A, Y, V1.crossVectors(A, Y)); hq.setFromRotationMatrix(M).multiply(q2.copy(L.turn).invert()); const axis = V2.copy(T).sub(V3).normalize(), rel = q.copy(hq).multiply(h.getWorldQuaternion(q2).invert()); let tw = 2 * Math.atan2(rel.x * axis.x + rel.y * axis.y + rel.z * axis.z, rel.w); if (tw > Math.PI) tw -= 2 * Math.PI; if (tw < -Math.PI) tw += 2 * Math.PI;
    q.setFromAxisAngle(axis, tw * .5).multiply(fore.getWorldQuaternion(q2)); world(fore, q); fore.updateMatrixWorld(true); world(h, hq); if (w < .999) { up.quaternion.slerpQuaternions(was2[0], q.copy(up.quaternion), w); fore.quaternion.slerpQuaternions(was2[1], q.copy(fore.quaternion), w); h.quaternion.slerpQuaternions(was2[2], q.copy(h.quaternion), w); } up.updateMatrixWorld(true); api.wrist = { twist: tw, at: d };
  }
  const V0 = V(), V1 = V(), V2 = V(), V3 = V(), E0 = V(), was2 = [Q(), Q(), Q()], AX = V();
  function look(dt, s) {
    const K = def.look; let want = 0; if (s.look && !s.fight && !over.length && !s.down) { glance -= dt; if (glance < 0) { want = 1; if (glance < -K.seconds) glance = K.every[0] + Math.random() * (K.every[1] - K.every[0]); } } if (s.watch) want = 1; seen += (want - seen) * (1 - Math.exp(-dt * 5)); nod += dt;
    const bow = nod < .5 ? Math.sin(nod / .5 * Math.PI) * .30 : 0; if (seen < .004 && !bow) return; let yaw = 0, pitch = 0; if (s.look && seen > .004) { bones.Head.getWorldPosition(A); yaw = clamp(turn(s.face, Math.atan2(s.look.x - A.x, s.look.z - A.z)), -K.most, K.most) * seen; pitch = clamp(-(s.look.y - A.y) / Math.max(.8, Math.hypot(s.look.x - A.x, s.look.z - A.z)), -K.up, K.up) * seen * .6; }
    for (const [n, k] of [['Neck', .35], ['Head', .65]]) { const b = bones[n]; AX.set(0, 1, 0); q.setFromAxisAngle(AX, yaw * k); AX.set(Math.cos(s.face + yaw), 0, -Math.sin(s.face + yaw)); q.multiply(hq.setFromAxisAngle(AX, (pitch + bow) * k)); hq.copy(q).multiply(b.getWorldQuaternion(q2)); world(b, hq); b.updateMatrixWorld(true); }
  }
  // the loose end of the rope: it hangs, swings after her, and a lifted thigh pushes it ahead
  function swing(dt, s) {
    const a = bones.x_rope0, b = bones.x_rope1; if (!a) return; bones.Hips.getWorldPosition(A); bones.LeftUpLeg.getWorldPosition(S); bones.LeftLeg.getWorldPosition(E); E.sub(S).normalize(); const c = Math.cos(s.face), n = Math.sin(s.face), ahead = E.x * n + E.z * c, out = E.x * c - E.z * n, push = Math.max(0, Math.asin(clamp(ahead, -1, 1)) + .06);
    const v = s.vx * n + s.vz * c, h = Math.min(.034, dt); rope[2] += ((push * .92 - v * .035 - rope[0]) * 90 - rope[2] * 7) * h; rope[0] = Math.max(push * .92, rope[0] + rope[2] * h); rope[3] += ((rope[0] * .55 + rope[2] * -.05 - rope[1]) * 70 - rope[3] * 5) * h; rope[1] = clamp(rope[1] + rope[3] * h, -.5, 1.2);
    AX.set(c, 0, -n); hq.setFromAxisAngle(AX, -clamp(rope[0], -.3, 1.45)); q.copy(hq).multiply(a.getWorldQuaternion(q2)); world(a, q); a.updateMatrixWorld(true); hq.setFromAxisAngle(AX, -clamp(rope[1] - rope[0] * .55, -.6, .6)); q.copy(hq).multiply(b.getWorldQuaternion(q2)); world(b, q); b.updateMatrixWorld(true);
  }
  const api = {
    root, oar, bones, paint, veils, acts, grip, wrist: null, play, get doing() { return over.at(-1)?.name || ''; }, nod() { nod = 0; }, glance() { glance = 0; }, stop() { over.length = 0; },
    step(dt, s) {
      for (const n of BENT) if (was[n]) bones[n].quaternion.copy(was[n]); blend(dt, s); mixer.update(0); for (const n of BENT) (was[n] ??= Q()).copy(bones[n].quaternion);
      root.position.set(s.x, s.y || 0, s.z); root.rotation.set(s.lean || 0, s.face, s.tilt || 0); root.scale.setScalar(def.size); root.updateMatrixWorld(true); look(dt, s); swing(dt, s); hold(); if (grip.both > .01) join(Math.min(1, grip.both)); hold(); oar.updateMatrixWorld(true);
      const u = paint.u; fade = s.a; u.sA.value = fade; u.sT.value += dt * def.hair.speed; u.sHot.value += ((s.hot || 0) - u.sHot.value) * Math.min(1, dt * 12); for (const v of veils) v.visible = fade > .01 && fade < .985; root.visible = oar.visible = fade > .01;
      A.setFromMatrixPosition(bones.Head.matrixWorld); if (dt > 0) { B.copy(A).sub(last).multiplyScalar(1 / dt); if (B.lengthSq() > 400) B.set(0, 0, 0); last.copy(A); drag.lerp(B.multiplyScalar(-def.hair.drag), 1 - Math.exp(-dt * 4)); if (drag.length() > .16) drag.setLength(.16); } bones.Head.getWorldQuaternion(q).multiply(headRest).invert(); u.sDrag.value.copy(drag).applyQuaternion(q);
    },
    at: out => bones.RightHand.getWorldPosition(out),
    // the place on her left shoulder where her wave hangs: it moves with her chest
    shoulder: out => out.copy(hook).applyMatrix4(bones.Spine2.matrixWorld),
    blade(a, b) { a.set(0, .86, 0).applyMatrix4(oar.matrixWorld); b.set(0, 1.44, 0).applyMatrix4(oar.matrixWorld); },
  };
  return api;
}
