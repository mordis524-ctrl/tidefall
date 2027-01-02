// THE SOUL FIGHT, a soul with a real body: the file, her moves laid over each other, both hands on the oar, her eyes on the hero now and then, a rope that swings.
//   const b = await createSoulBody(SOUL_BODIES.nell, { scene });   b.play('Hit1')   b.step(dt, { x, z, y, face, vx, vz, fight, down, a, look })   b.at(out) = her right hand   b.blade(near, far)
// Every clip is cut in two, legs and the rest, so she can run and swing at the same time. The left hand is laid on the shaft after the clips, from wherever they have put it:
// so it stays on the oar while one move turns into the next one. Numbers: js/data/soulBodies.js. Clips: tools/blender-heroes/rig/nell_moves.py.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createSoulPaint } from './soulPaint.js';
import { NEW } from '../data/newLooks.js';
import { createSit, sitClips } from '../looks/sitMotion.js'; import { addFace } from '../looks/face.js';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = k => { k = clamp(k); return k * k * (3 - 2 * k); }, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), ease = (a, b, k) => a + (b - a) * k;
const LEGS = ['Left', 'Right'].flatMap(k => ['UpLeg', 'Leg', 'Foot'].map(b => k + b));          // NELLCALL: sitting
const LOWER = /(Hips|UpLeg|Leg|Foot|ToeBase)\./;
export async function createSoulBody(def, { scene, sits = null /* the name of her recorded sitting motion (js/looks/sitMotion.js, switch `benchSit`): without it only her legs are folded */ }) {
  const load = new GLTFLoader(), [g, p, rec] = await Promise.all([load.loadAsync(def.faced && NEW.nellFace ? def.faced : def.file), def.prop ? load.loadAsync(def.prop) : null, sits && NEW.benchSit ? sitClips(sits).catch(e => { console.warn('sitting:', e.message); return null; }) : null]), root = g.scene, paint = createSoulPaint(def.paint, def.hair), bones = {}, veils = [];
  const flag = o => { o.userData.painted = o.userData.noOutline = o.userData.ol = o.userData.keep = o.userData.company = true; };
  const dress = (o, hair) => { const list = []; o.traverse(m => { if (m.isMesh) list.push(m); }); for (const m of list) {
    m.material = paint.skin(m.material.map, hair, !hair); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = 0; m.raycast = () => {}; flag(m); const v = m.isSkinnedMesh ? new THREE.SkinnedMesh(m.geometry, paint.veil(hair)) : new THREE.Mesh(m.geometry, paint.veil(hair)); if (m.isSkinnedMesh) v.bind(m.skeleton, m.bindMatrix); v.frustumCulled = false; v.renderOrder = -1; v.castShadow = false; v.raycast = () => {}; flag(v); m.parent.add(v); veils.push(v); } };
  root.updateMatrixWorld(true); const face = def.face && NEW.nellFace ? addFace(root, def.face) : null;          // FACEKIT: lids, eyes, brows and a mouth
  dress(root, true); flag(root); root.rotation.order = 'YXZ'; scene.add(root); root.traverse(o => { if (o.isBone) bones[o.name.replace('mixamorig', '')] = o; }); root.updateMatrixWorld(true);
  const oar = new THREE.Group(); flag(oar); oar.matrixAutoUpdate = false; if (p) { dress(p.scene, false); oar.add(p.scene); } scene.add(oar);

  const rec2 = rec && createSit(root, rec), REC = { k: 1, high: 0, only: n => !/^Right(Shoulder|Arm|ForeArm|Hand)/.test(n), arms: ['Left'] }, hipAt = V(); let recT = 0, sat = false;          // BENCHES: her right arm stays with the oar
  // ---------- where a shaft lies in each fist, measured on her own hands at rest ----------
  const pos = n => bones[n].getWorldPosition(V()), G = def.grip, hands = {}; for (const s of ['Left', 'Right']) {
    const w = pos(s + 'Hand'), along = pos(s + 'HandMiddle1').sub(w).normalize(), across = pos(s + 'HandIndex1').sub(pos(s + 'HandPinky1')); across.addScaledVector(along, -across.dot(along)).normalize(); const out = V().crossVectors(along, across), side = out.dot(pos(s + 'HandThumb1').sub(w)) < 0 ? -1 : 1; out.multiplyScalar(side);
    hands[s] = { side, turn: bones[s + 'Hand'].getWorldQuaternion(Q()).invert().multiply(Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(along, across, V().crossVectors(along, across)))) }; }          // from the bone to (along the fingers, across them = up the shaft, the third)
  const arm = [pos('LeftForeArm').distanceTo(pos('LeftArm')), pos('LeftHand').distanceTo(pos('LeftForeArm'))], easy = { fore: bones.LeftForeArm.quaternion.clone(), hand: bones.LeftHand.quaternion.clone() }, headRest = bones.Head.getWorldQuaternion(Q()).invert();

  const onChest = bones.Spine2.matrixWorld.clone().invert(), hooks = Object.fromEntries(Object.entries(def.hooks || { back: [0, 1.43, -.13] }).map(([k, a]) => [k, V().fromArray(a).applyMatrix4(onChest)]));
  // ---------- the clips: legs and the rest apart, everything runs on our own clock ----------
  const mixer = new THREE.AnimationMixer(root), acts = {}; for (const c of g.animations) { const part = (name, f) => { const a = mixer.clipAction(new THREE.AnimationClip(c.name + name, c.duration, c.tracks.filter(f))); a.play(); a.paused = true; a.enabled = false; return a; }; acts[c.name] = { long: c.duration, low: part('_low', t => LOWER.test(t.name)), up: part('_up', t => !LOWER.test(t.name)), l: 0, u: 0, t: 0, m: def.moves[c.name] || {} }; }
  const C = def.clips, over = []; let clock = Math.random() * 9, foot = 0, mix = { move: 0, run: 0, fight: 0, down: 0 }, grip = { both: 0, roll: 0, slide: 0 }, ready = false, seen = 0, glance = 2 + Math.random() * 3, nod = 9, fade = 1, bent = 0;
  const X = V(), Y = V(), Z = V(), S = V(), E = V(), W = V(), A = V(), B = V(), P = V(), N = V(), O = V(), T = V(), q = Q(), q2 = Q(), hq = Q(), M = new THREE.Matrix4(), was = {}, BENT = ['Spine', 'Spine1', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'x_rope0', 'x_rope1', ...LEGS /* NELLCALL */, ...(rec2 ? Object.keys(bones) : [])].filter((n, i, a) => bones[n] && a.indexOf(n) === i), rope = [0, 0, 0, 0], drag = V(), last = V(), hands4 = [];
  const world = (b, r) => { b.parent.getWorldQuaternion(q2).invert(); b.quaternion.copy(q2.multiply(r)); };          // give a bone a turn in the world
  function play(name, { rate = 1, start = 0, fade: f = .10, out = .24 } = {}) { const m = def.moves[name] || {}, a = acts[m.clip || name]; if (!a) return 0; over.push({ a, name, bow: m.bow || 0, more: m.more || 0, t: start, rate: rate * (m.rate || 1), k: 0, f, out }); if (over.length > 3) over.shift(); return (a.long - start) / (rate * (m.rate || 1)); }          // a move may borrow another one's clip (`clip`), and bend her forward on top of it (`bow`) and push the oar further out of her fist (`more`)

  function blend(dt, s) {
    const pace = Math.hypot(s.vx, s.vz), go = (k, to, v) => { mix[k] += (to - mix[k]) * (1 - Math.exp(-dt * v)); }; go('move', pace > .45 ? 1 : 0, 9); go('run', soft((pace - 1.9) / 1.3), 8); go('fight', s.fight ? 1 : 0, 6); go('down', s.down ? 1 : 0, s.down ? 9 : 5); clock += dt;
    const speed = ease(pace / def.speed.walk / acts[C.walk].long, pace / def.speed.run / acts[C.run].long, mix.run); foot = (foot + dt * clamp(speed, .5, 2.5)) % 1;
    for (const k in acts) acts[k].l = acts[k].u = 0; const still = 1 - mix.move, base = { [C.idle]: still * (1 - mix.fight), [C.guard]: still * mix.fight, [C.walk]: mix.move * (1 - mix.run), [C.run]: mix.move * mix.run };
    for (const k in base) { acts[k].l = acts[k].u = base[k] * (1 - mix.down); acts[k].t = k === C.walk || k === C.run ? foot * acts[k].long : clock % acts[k].long; } acts[C.down].l = acts[C.down].u = mix.down; acts[C.down].t = clock % acts[C.down].long;
    for (let i = over.length - 1; i >= 0; i--) { const o = over[i]; o.t += dt * o.rate; if (o.t >= o.a.long || mix.down > .6) over.splice(i, 1); }
    bent = 0; let more = 0; for (const o of over) { const left = (o.a.long - o.t) / o.rate, k = soft(Math.min((o.age = (o.age || 0) + dt) / o.f, left / o.out)), legs = k * (1 - .92 * mix.move); for (const n in acts) { acts[n].u *= 1 - k; acts[n].l *= 1 - legs; } o.a.u += k; o.a.l += legs; o.a.t = o.t; bent = bent * (1 - k) + o.bow * k; more = more * (1 - k) + o.more * k; }
    let both = 0, roll = 0, slide = more; for (const n in acts) { const a = acts[n]; for (const [act, w] of [[a.low, a.l], [a.up, a.u]]) { act.enabled = w > .001; act.setEffectiveWeight(w); act.time = Math.min(a.t, a.long - 1e-4); } const h = a.m.both, x = a.t / a.long; if (h && x >= h[0] && x <= h[1]) both += a.u; roll += a.u * (a.m.roll || 0); slide += a.u * (a.m.slide || 0); }
    const k = ready ? 1 - Math.exp(-dt * 16) : 1; grip.both = both; grip.roll = ease(grip.roll, roll, k); grip.slide = ease(grip.slide, slide, k); ready = true;
  }
  // the oar in her right fist
  function hold() {
    const h = bones.RightHand; h.getWorldQuaternion(q); hq.copy(q).multiply(hands.Right.turn); X.set(1, 0, 0).applyQuaternion(hq); Y.set(0, 1, 0).applyQuaternion(hq); N.set(0, 0, hands.Right.side).applyQuaternion(hq); h.getWorldPosition(P).addScaledVector(X, G.along).addScaledVector(N, G.out);
    Z.copy(N).multiplyScalar(Math.cos(grip.roll)).addScaledVector(X, Math.sin(grip.roll)); O.copy(P).addScaledVector(Y, grip.slide); M.makeBasis(T.crossVectors(Y, Z), Y, Z).setPosition(O); oar.matrix.copy(M); oar.matrixWorldNeedsUpdate = true;
  }
  // Her left hand on the shaft. The shaft says where the palm has to be, but the hand may still turn around it, lie on it at a slant and sit a little higher or lower, and the
  // elbow may swing out or in. Of all these the most natural one is taken: the straightest wrist, close to the arm the clip had, nothing in her belly, no jump since the last picture.
  const FI = 24, TILT = [-.5, -.25, 0, .25, .5], SWING = [-1, -.66, -.33, 0, .33, .66, 1]; let kept = null;
  function join(w) {
    const up = bones.LeftArm, fore = bones.LeftForeArm, h = bones.LeftHand, L = hands.Left, [a1, a2] = arm, most = (a1 + a2) * G.reach; up.getWorldPosition(S); fore.getWorldPosition(E0); h.getWorldPosition(W); root.getWorldQuaternion(q); bones.Hips.getWorldPosition(H0); bones.Spine2.getWorldPosition(H1);
    hq.copy(h.getWorldQuaternion(q2)).multiply(L.turn); clipA.set(1, 0, 0).applyQuaternion(hq); clipN.set(0, 0, L.side).applyQuaternion(hq); U0.copy(X); U0.addScaledVector(Y, -U0.dot(Y)).normalize(); U1.crossVectors(Y, U0); if (kept) { lastA.copy(kept.a).applyQuaternion(q); lastE.copy(kept.e).applyQuaternion(q); }
    let best = 1e9, bf = 0, bt = 0, bs = 0, bd = G.left[1]; const sx = H1.x - H0.x, sy = H1.y - H0.y, sz = H1.z - H0.z, sl = sx * sx + sy * sy + sz * sz;
    const cost = (f, t, sw, d) => {
      const c = Math.cos(f), n = Math.sin(f), ax = U0.x * c + U1.x * n, ay = U0.y * c + U1.y * n, az = U0.z * c + U1.z * n, ct = Math.cos(t), st = Math.sin(t), lx = ax * ct + Y.x * st, ly = ay * ct + Y.y * st, lz = az * ct + Y.z * st, nx = (ay * Y.z - az * Y.y) * L.side, ny = (az * Y.x - ax * Y.z) * L.side, nz = (ax * Y.y - ay * Y.x) * L.side;
      const tx = P.x - Y.x * d - lx * G.along - nx * G.out, ty = P.y - Y.y * d - ly * G.along - ny * G.out, tz = P.z - Y.z * d - lz * G.along - nz * G.out; let dx = tx - S.x, dy = ty - S.y, dz = tz - S.z; const r = Math.hypot(dx, dy, dz) || 1e-4, l = Math.min(r, most); dx /= r; dy /= r; dz /= r;
      const x = (a1 * a1 - a2 * a2 + l * l) / (2 * l), y = Math.sqrt(Math.max(0, a1 * a1 - x * x)); let px = E0.x - S.x, py = E0.y - S.y, pz = E0.z - S.z; const k = px * dx + py * dy + pz * dz; px -= dx * k; py -= dy * k; pz -= dz * k; const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
      const qx = dy * pz - dz * py, qy = dz * px - dx * pz, qz = dx * py - dy * px, cs = Math.cos(sw), sn = Math.sin(sw), ex = S.x + dx * x + (px * cs + qx * sn) * y, ey = S.y + dy * x + (py * cs + qy * sn) * y, ez = S.z + dz * x + (pz * cs + qz * sn) * y, fx = tx - ex, fy = ty - ey, fz = tz - ez, fl = Math.hypot(fx, fy, fz) || 1;
      const bend = Math.acos(clamp((fx * lx + fy * ly + fz * lz) / fl, -1, 1)), over = Math.max(0, bend - .62), hand = 1 - (lx * clipA.x + ly * clipA.y + lz * clipA.z), roll = 1 - (nx * clipN.x + ny * clipN.y + nz * clipN.z); let v = bend * bend + over * over * 14 + sw * sw * .22 + t * t * .35 + hand * .22 + roll * .45 + (d - G.left[1]) ** 2 * 14 + Math.max(0, r - most) ** 2 * 900;
      for (const [mx, my, mz, room] of [[(tx + ex) / 2, (ty + ey) / 2, (tz + ez) / 2, .150], [tx, ty, tz, .165]]) { const u = clamp(((mx - H0.x) * sx + (my - H0.y) * sy + (mz - H0.z) * sz) / sl), g = Math.hypot(mx - H0.x - sx * u, my - H0.y - sy * u, mz - H0.z - sz * u); if (g < room) v += (room - g) * 14; }
      if (kept) { v += (1 - (lx * lastA.x + ly * lastA.y + lz * lastA.z)) * .9; const ox = ex - S.x, oy = ey - S.y, oz = ez - S.z; v += (1 - (ox * lastE.x + oy * lastE.y + oz * lastE.z) / a1) * .6; } return v;
    };
    for (const d of G.left) for (let i = 0; i < FI; i++) for (const t of TILT) for (const sw of SWING) { const v = cost(i / FI * 6.28319, t, sw, d); if (v < best) { best = v; bf = i / FI * 6.28319; bt = t; bs = sw; bd = d; } }
    for (let r = 0, a = .13, b = .13, c = .17, e = .04; r < 4; r++, a /= 2, b /= 2, c /= 2, e /= 2) for (const [i, j, k, m] of STEPS) { const d = clamp(bd + m * e, G.left[0], G.left[2]), v = cost(bf + i * a, clamp(bt + j * b, -.55, .55), clamp(bs + k * c, -1.2, 1.2), d); if (v < best) { best = v; bf += i * a; bt = clamp(bt + j * b, -.55, .55); bs = clamp(bs + k * c, -1.2, 1.2); bd = d; } }
    // the one that won, a little smoothed over time, as real turns of the bones
    A.copy(U0).multiplyScalar(Math.cos(bf)).addScaledVector(U1, Math.sin(bf)); N.crossVectors(A, Y).multiplyScalar(L.side); V0.copy(A).multiplyScalar(Math.cos(bt)).addScaledVector(Y, Math.sin(bt)); V3.copy(Y).multiplyScalar(Math.cos(bt)).addScaledVector(A, -Math.sin(bt)); T.copy(P).addScaledVector(Y, -bd).addScaledVector(V0, -G.along).addScaledVector(N, -G.out);
    const dir = V1.copy(T).sub(S), l = Math.min(dir.length(), most); dir.normalize(); const x = (a1 * a1 - a2 * a2 + l * l) / (2 * l), y = Math.sqrt(Math.max(0, a1 * a1 - x * x)); V2.copy(E0).sub(S); V2.addScaledVector(dir, -V2.dot(dir)).normalize(); B.crossVectors(dir, V2); E.copy(S).addScaledVector(dir, x).addScaledVector(V2, y * Math.cos(bs)).addScaledVector(B, y * Math.sin(bs)); T.copy(S).addScaledVector(dir, l);
    q.invert(); (kept ??= { a: V(), e: V() }).a.copy(V0).applyQuaternion(q); kept.e.copy(E).sub(S).normalize().applyQuaternion(q);
    was2[0].copy(up.quaternion); was2[1].copy(fore.quaternion); was2[2].copy(h.quaternion); q.setFromUnitVectors(V1.copy(E0).sub(S).normalize(), V2.copy(E).sub(S).normalize()).multiply(up.getWorldQuaternion(q2)); world(up, q); fore.quaternion.copy(easy.fore); h.quaternion.copy(easy.hand); up.updateMatrixWorld(true);          // a relaxed arm first, then only as much turn as the grip needs, shared by forearm and wrist
    h.getWorldPosition(W); fore.getWorldPosition(E); q.setFromUnitVectors(V1.copy(W).sub(E).normalize(), V2.copy(T).sub(E).normalize()).multiply(fore.getWorldQuaternion(q2)); world(fore, q); fore.updateMatrixWorld(true);
    M.makeBasis(V0, V3, V1.crossVectors(V0, V3)); hq.setFromRotationMatrix(M).multiply(q2.copy(L.turn).invert()); const axis = V2.copy(T).sub(E).normalize(), rel = q.copy(hq).multiply(h.getWorldQuaternion(q2).invert()); let tw = 2 * Math.atan2(rel.x * axis.x + rel.y * axis.y + rel.z * axis.z, rel.w); if (tw > Math.PI) tw -= 2 * Math.PI; if (tw < -Math.PI) tw += 2 * Math.PI;
    q.setFromAxisAngle(axis, tw * .6).multiply(fore.getWorldQuaternion(q2)); world(fore, q); fore.updateMatrixWorld(true); world(h, hq); if (w < .999) { up.quaternion.slerpQuaternions(was2[0], q.copy(up.quaternion), w); fore.quaternion.slerpQuaternions(was2[1], q.copy(fore.quaternion), w); h.quaternion.slerpQuaternions(was2[2], q.copy(h.quaternion), w); } up.updateMatrixWorld(true); api.wrist = { twist: tw, at: bd, cost: best };
  }
  const H0 = V(), H1 = V(), U0 = V(), U1 = V(), clipA = V(), clipN = V(), lastA = V(), lastE = V(), STEPS = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const k of [-1, 0, 1]) for (const m of [-1, 0, 1]) if (i || j || k || m) STEPS.push([i, j, k, m]);
  const V0 = V(), V1 = V(), V2 = V(), V3 = V(), E0 = V(), was2 = [Q(), Q(), Q()], AX = V();
  function look(dt, s) {
    const K = def.look; let want = 0; if (s.look && !s.fight && !over.length && !s.down) { glance -= dt; if (glance < 0) { want = 1; if (glance < -K.seconds) glance = K.every[0] + Math.random() * (K.every[1] - K.every[0]); } } if (s.watch) want = 1; seen += (want - seen) * (1 - Math.exp(-dt * 5)); nod += dt;
    const bow = nod < .5 ? Math.sin(nod / .5 * Math.PI) * .30 : 0; if (seen < .004 && !bow) return; let yaw = 0, pitch = 0; if (s.look && seen > .004) { bones.Head.getWorldPosition(A); yaw = clamp(turn(s.face, Math.atan2(s.look.x - A.x, s.look.z - A.z)), -K.most, K.most) * seen; pitch = clamp(-(s.look.y - A.y) / Math.max(.8, Math.hypot(s.look.x - A.x, s.look.z - A.z)), -K.up, K.up) * seen * .6; }
    for (const [n, k] of [['Neck', .35], ['Head', .65]]) { const b = bones[n]; AX.set(0, 1, 0); q.setFromAxisAngle(AX, yaw * k); AX.set(Math.cos(s.face + yaw), 0, -Math.sin(s.face + yaw)); q.multiply(hq.setFromAxisAngle(AX, (pitch + bow) * k)); hq.copy(q).multiply(b.getWorldQuaternion(q2)); world(b, hq); b.updateMatrixWorld(true); }
  }
  // NELLCALL: she sits (0 = stands, 1 = sits; `seat` = how high her hips are then). Her back, arms and head keep moving as they do when she stands, only her legs are folded: knees ahead, feet on the ground
  function sit(k, s) {
    const c = Math.cos(s.face), n = Math.sin(s.face), aim = (b, to, x, y, z) => { bones[b].getWorldPosition(A); bones[to].getWorldPosition(S); q.setFromUnitVectors(V1.copy(S).sub(A).normalize(), V2.set(x * c + z * n, y, -x * n + z * c).normalize()); hq.identity().slerp(q, k).multiply(bones[b].getWorldQuaternion(q2)); world(bones[b], hq); bones[b].updateMatrixWorld(true); };
    for (const [side, o, knee] of [['Left', 1, 0], ['Right', -1, .16]]) { aim(side + 'UpLeg', side + 'Leg', o * .24, -.42 - knee, 1); aim(side + 'Leg', side + 'Foot', o * .05, -1, -.10 + knee * 1.5); aim(side + 'Foot', side + 'ToeBase', o * .22, -.42, 1); }
  }
  // the same with the recorded motion: back, head, legs and her free hand. s.rise (0 to 1) = she gets up; at the end of it she stands rec2.ahead farther on, and there her own clips take over
  function sitOn(dt, s) {
    recT = (recT + dt) % rec2.long.SitIdle; const u = s.rise || 0; REC.high = s.seat - (rec2.sits.y - rec2.under) * def.size; REC.k = 1 - soft((u - .72) / .28); const o = rec2.ahead * def.size * (1 - REC.k); root.position.x += Math.sin(s.face) * o; root.position.z += Math.cos(s.face) * o; root.updateMatrixWorld(true);
    rec2.pose(u > 0 ? 'StandUp' : 'SitIdle', u > 0 ? u * rec2.long.StandUp : recT, REC);
  }
  // the loose end of the rope: it hangs, swings after her, and a lifted thigh pushes it ahead
  function swing(dt, s) {
    const a = bones.x_rope0, b = bones.x_rope1; if (!a) return; bones.Hips.getWorldPosition(A); bones.LeftUpLeg.getWorldPosition(S); bones.LeftLeg.getWorldPosition(E); E.sub(S).normalize(); const c = Math.cos(s.face), n = Math.sin(s.face), ahead = E.x * n + E.z * c, out = E.x * c - E.z * n, push = Math.max(0, Math.asin(clamp(ahead, -1, 1)) + .06);
    const v = s.vx * n + s.vz * c, h = Math.min(.034, dt); rope[2] += ((push * .62 - v * .035 - rope[0]) * 90 - rope[2] * 7) * h; rope[0] = Math.max(push * .62, rope[0] + rope[2] * h); rope[3] += ((rope[0] * .55 + rope[2] * -.05 - rope[1]) * 70 - rope[3] * 5) * h; rope[1] = clamp(rope[1] + rope[3] * h, -.5, 1.2);
    AX.set(c, 0, -n); hq.setFromAxisAngle(AX, -clamp(rope[0], -.3, 1.45)); q.copy(hq).multiply(a.getWorldQuaternion(q2)); world(a, q); a.updateMatrixWorld(true); hq.setFromAxisAngle(AX, -clamp(rope[1] - rope[0] * .55, -.6, .6)); q.copy(hq).multiply(b.getWorldQuaternion(q2)); world(b, q); b.updateMatrixWorld(true);
  }
  const api = {
    root, oar, bones, paint, sits: rec2, veils, acts, grip, wrist: null, play, get doing() { return over.at(-1)?.name || ''; }, nod() { nod = 0; }, glance() { glance = 0; }, stop() { over.length = 0; },
    step(dt, s) {
      for (const n of BENT) if (was[n]) bones[n].quaternion.copy(was[n]); if (sat) bones.Hips.position.copy(hipAt); blend(dt, s); mixer.update(0); for (const n of BENT) (was[n] ??= Q()).copy(bones[n].quaternion); if (rec2) hipAt.copy(bones.Hips.position); sat = !!rec2 && s.sit > .002;
      root.position.set(s.x, (s.y || 0) + (s.sit && !rec2 ? s.sit * (s.seat - .906) : 0), s.z); root.rotation.set(s.lean || 0, s.face, s.tilt || 0); root.scale.setScalar(def.size); root.updateMatrixWorld(true); if (bent > .004) for (const n of ['Spine', 'Spine1']) { AX.set(Math.cos(s.face), 0, -Math.sin(s.face)); hq.setFromAxisAngle(AX, bent * .5).multiply(bones[n].getWorldQuaternion(q2)); world(bones[n], hq); bones[n].updateMatrixWorld(true); } if (sat) sitOn(dt, s); else if (s.sit > .002) sit(s.sit, s); look(dt, s); swing(dt, s); hold(); if (grip.both > .01) join(Math.min(1, grip.both)); else kept = null; oar.updateMatrixWorld(true);
      if (NEW.calmEdge && def.paint.calm) { paint.u.sRim.value.set(def.paint.calm.rim); paint.u.sK.value = def.paint.calm.rimK; }          // CALM EDGE: never green, in a fight neither (the owner, Dec 29, 11:07 pm)
      const u = paint.u; fade = s.a; u.sA.value = fade; u.sT.value += dt * def.hair.speed; u.sHot.value += ((s.hot || 0) - u.sHot.value) * Math.min(1, dt * 12); for (const v of veils) v.visible = fade > .01 && fade < .985; root.visible = oar.visible = fade > .01;
      A.setFromMatrixPosition(bones.Head.matrixWorld); if (dt > 0) { B.copy(A).sub(last).multiplyScalar(1 / dt); if (B.lengthSq() > 400) B.set(0, 0, 0); last.copy(A); drag.lerp(B.multiplyScalar(-def.hair.drag), 1 - Math.exp(-dt * 4)); if (drag.length() > .16) drag.setLength(.16); } bones.Head.getWorldQuaternion(q).multiply(headRest).invert(); u.sDrag.value.copy(drag).applyQuaternion(q);
    },
    at: out => bones.RightHand.getWorldPosition(out),
    // the places her cape hangs from (`back`, `left`, `right`): they move with her chest. hips: what it falls over
    shoulder: (out, which = 'back') => out.copy(hooks[which]).applyMatrix4(bones.Spine2.matrixWorld), hips: out => bones.Hips.getWorldPosition(out),
    blade(a, b) { a.set(0, .86, 0).applyMatrix4(oar.matrixWorld); b.set(0, 1.44, 0).applyMatrix4(oar.matrixWorld); },
  };
  return api;
}
