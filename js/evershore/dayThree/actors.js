// THE THREE PEOPLE OF DAY THREE (switch `dayThree`): recorded motions only (docs/MOTIONS.md), and everybody turns his head and eyes to whoever is talking. No body is posed by code.
//   const he = createHim({ env })       he.play('Talk' | 'PickUp' | 'SitIdle' | 'StandUp' | null, { loop, at })   he.look = Vector3 | Object3D | null   he.away = [x, y, z] | null = so far from where he stands his body is drawn: in a boat, where the game lets nobody stand   he.hand('Right', out)
//   const she = createHer({ scene, H, player })   she.play(...) as in js/looks/minnowBody.js   she.follow(dt) = walks along behind him (js/evershore/crabFight/kid.js)   she.stand(x, z, yaw)
//   const old = createWendell({ scene })   old.play('stand' | 'talk')   old.seat(height | null)
// All: .root, .head(out), .look, .mood, .before(), .after(dt)
import * as THREE from 'three';
import { gltfLoader } from '../../models.js'; import { createSit } from '../../looks/sitMotion.js'; import { handsOf } from '../../looks/handPose.js'; import { handPose } from '../../data/handPoses.js'; import { faceOf } from '../../looks/face.js';
import { createKid } from '../crabFight/kid.js'; import { createPackPeople } from '../../packs/people.js'; import { seatBack } from '../../packs/motions.js'; import { SEAT } from '../../data/townMotions.js'; import { PACK_PEOPLE } from '../../data/packPeople.js';
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), a = V(), b = V(), q = Q(), q2 = Q(), wrap = x => Math.atan2(Math.sin(x), Math.cos(x)), clamp = (v, m) => Math.max(-m, Math.min(m, v)), soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const TURN = 55 * Math.PI / 180, NOD = .34;
// Everybody lives at height 0 and is lifted to his own ground when he is drawn (js/land/lift.js): two people on different ground look at each other over that difference
export const ground = { at: () => 0 };
export const eyesOf = (o, out, me = null) => { if (o?.isVector3) return out.copy(o); if (!o.head) return out.setFromMatrixPosition(o.matrixWorld); o.head(out); if (me) out.y += ground.at(o.root.position.x, o.root.position.z) - ground.at(me.x, me.z); return out; };

// A head that looks at somebody: neck and head turn together, never farther than a neck goes, and go back before the next clip picture
export function gaze(neck, head) {
  let yaw = 0, nod = 0; const kept = [[neck, Q(), false], [head, Q(), false]];
  const spin = (o, axis, r) => { o.parent.getWorldQuaternion(q2); q.setFromAxisAngle(axis, r); o.quaternion.premultiply(q2.clone().invert().multiply(q).multiply(q2)); o.updateMatrixWorld(true); };
  return {
    before() { for (const k of kept) if (k[2]) { k[0].quaternion.copy(k[1]); k[2] = false; } },
    after(dt, facing, at, me = null, much = 1) {
      let wy = 0, wn = 0; if (at) { a.setFromMatrixPosition(head.matrixWorld); eyesOf(at, b, me).sub(a); const r = wrap(Math.atan2(b.x, b.z) - facing); if (Math.abs(r) < 2.3) { wy = clamp(r, TURN) * much; wn = clamp(-Math.atan2(b.y, Math.hypot(b.x, b.z)), NOD) * much; } }
      const k = 1 - Math.exp(-dt * 4.5); yaw += (wy - yaw) * k; nod += (wn - nod) * k; for (const o of kept) { o[1].copy(o[0].quaternion); o[2] = true; } const side = a.set(Math.cos(facing + yaw), 0, -Math.sin(facing + yaw)).clone(); spin(neck, Y, yaw * .4); spin(head, Y, yaw * .6); spin(head, side, nod);
    }, snap() { yaw = nod = 0; },
  };
}
const boneOf = (body, n) => { let f = null; body.traverse(o => { if (!f && o.isBone && o.name.replace(/^mixamorig:?/, '') === n) f = o; }); return f; };

const MOVES = ['SitDown', 'SitIdle', 'StandUp', 'Talk', 'PickUp']; let file = null;
const clips = () => file ??= gltfLoader.loadAsync(new URL('../../../assets/films/motions/nolan.glb', import.meta.url).href).then(g => g.animations.filter(c => MOVES.includes(c.name)));
export function createHim({ env }) {
  const { player } = env, hero = () => env.game.G.filmKit?.hero; let list = null, body = null, sit = null, head = null, face = null, turn = null, bones = {}, now = null, k = 0, was = null; clips().then(c => { list = c; }).catch(e => { console.warn('day three, his motions:', e.message); list = []; });
  const raw = [], at = V();
  function fit() { const h = hero(), mine = h?.body; if (!mine || !list) return false; if (mine !== body) { body = mine; sit = list.length ? createSit(body, list) : null; head = boneOf(body, 'Head'); turn = gaze(boneOf(body, 'Neck'), head); face = faceOf(body); bones = { Right: boneOf(body, 'RightHand'), Left: boneOf(body, 'LeftHand') }; } if (h.over !== over) h.over = over; return true; }
  const over = {
    before() { turn?.before(); for (const [o, r] of raw) o.quaternion.copy(r); raw.length = 0; if (was) { was[0].position.copy(was[1]); body.position.copy(was[2]); was = null; } },
    after(b, dt) {
      if (b !== body || !me.on) return; was = sit ? [sit.bones.Hips, sit.bones.Hips.position.clone(), b.position.clone()] : null;
      if (sit && now) { now.t += dt; const L = sit.long[now.n]; if (now.t >= L) { if (now.loop) now.t %= L; else if (now.then) { const f = now.then; now = { n: f, t: 0, loop: true, k: 1 }; } else now.t = L; } k = now.k ?? soft(Math.min(now.t / .35, now.ends ? (now.ends -= dt) / .35 : 9)); if (now.ends !== undefined && now.ends <= 0) now = null; else { for (const o of Object.values(sit.bones)) raw.push([o, o.quaternion.clone()]); sit.pose(now.n, now.t, { k, high: me.seat ?? sit.under }); } }
      if (me.away) { const c = Math.cos(player.rotation.y), s = Math.sin(player.rotation.y), [x, y, z] = me.away; b.position.x += x * c - z * s; b.position.y += y; b.position.z += x * s + z * c; } b.updateMatrixWorld(true); turn.after(dt, player.rotation.y, me.look, player.position); if (face) { face.look = me.look ? eyesOf(me.look, at, player.position) : null; face.mood = me.mood; } me.pin?.();
    },
  };
  const me = {
    on: false, look: null, mood: 'calm', away: null, seat: null, pin: null, root: player, ready: fit, get body() { return body; }, get face() { return face; }, get doing() { return now?.n || null; }, get time() { return now?.t || 0; }, long: n => sit?.long[n] || 1,
    play(n, { loop = false, then = null, full = false } = {}) { if (!n) { if (now && now.ends === undefined) now.ends = .35; return; } if (now?.n === n && loop && now.ends === undefined) return; now = { n, t: 0, loop, then, k: full ? 1 : undefined }; }, stop() { now = null; },
    head: out => head ? out.setFromMatrixPosition(head.matrixWorld).addScaledVector(Y, .07) : out.copy(player.position).setY(1.6), hand: (s, out) => bones[s] ? out.setFromMatrixPosition(bones[s].matrixWorld) : out.copy(player.position), handBone: s => bones[s], sits: () => sit?.sits,
    leave() { const h = hero(); if (h?.over === over) { over.before(); h.over = null; } me.on = false; },
  }; return me;
}

export function createHer({ scene, H, player }) {
  const kid = createKid({ scene, player, H }), her = kid.her; let head = null, turn = null, hands = null, bones = {}; const at = V(), hold = { on: null };
  const fit = () => { if (!her.ready()) return false; if (!head) { const B = her.body; head = boneOf(B, 'Head'); turn = gaze(boneOf(B, 'Neck'), head); hands = handsOf(B); bones = { Right: boneOf(B, 'RightHand'), Left: boneOf(B, 'LeftHand') }; const o = boneOf(B, 'x_bracelet'); if (o) o.scale.setScalar(1.15); } return true; };
  const me = {
    kid, her, root: her.root, look: null, mood: 'calm', follows: false, hold, ready: fit, get face() { return her.face; }, play: (n, o) => { if (her.doing !== n) her.play(n, o); }, head: out => head ? out.setFromMatrixPosition(head.matrixWorld).addScaledVector(Y, .07) : out.copy(her.root.position).setY(1.5), hand: (s, out) => bones[s] ? out.setFromMatrixPosition(bones[s].matrixWorld) : out.copy(her.root.position), handBone: s => bones[s],
    stand(x, z, yaw, y = 0) { kid.stand(x, z, yaw); her.root.position.y = y; me.follows = false; her.play('stand', { soft: 0 }); turn?.snap(); },
    rate: 1, skip: 0, update(dt) { if (!fit()) return; turn.before(); if (me.follows) kid.update(dt); else { her.update(dt * me.rate + me.skip); me.skip = 0; } her.root.updateMatrixWorld(true); if (hands && hold.on) for (const s of ['Left', 'Right']) if (hold.on[s]) hands[s].apply(handPose(...hold.on[s])); turn.after(dt, her.root.rotation.y, me.follows && her.doing !== 'stand' ? null : me.look, her.root.position); if (her.face) { her.face.look = me.look ? eyesOf(me.look, at, her.root.position) : null; if (!me.follows) her.face.mood = me.mood; } me.pin?.(); },
  }; return me;
}

export function createWendell({ scene }) {
  let b = null, left = 1, low = .4, back = 0, k = 0, want = 0, yaw = 0, nod = 0, high = 0; const at = V();
  const me = {
    look: null, talking: false, root: new THREE.Group(), ready: () => !left, get body() { return b?.body; }, get arms() { const L = b?.bones.arms; return L?.length ? [L[0], L[1], L[2], L[3], L[6], L[7]] : null; } /* upper arms, lower arms, hands, left before right */, show(on) { me.root.visible = on; },
    stand(x, z, yaw_, y = 0) { me.root.position.set(x, y, z); me.root.rotation.y = yaw_; want = k = 0; if (b) { b.sitting = false; b.body.position.set(0, 0, 0); } }, sit(x, z, yaw_, y, seat) { me.root.position.set(x, y, z); me.root.rotation.y = yaw_; want = k = 1; high = seat; if (b) { b.sitting = true; b.body.position.set(0, seat - low, back); } },
    head: out => b ? out.setFromMatrixPosition(b.bones.head.matrixWorld).addScaledVector(Y, .09) : out.copy(me.root.position).setY(1.6),
    update(dt) {
      if (!b || !me.root.visible) return; if (k > .5) { b.sitting = true; b.body.position.set(0, high - low, back); } b.speaks = me.talking; b.play(k > .5 ? 'SitIdle' : me.talking ? 'Talk' : 'stand', k > .5 ? 0 : .35); let wy = 0, wn = 0; if (me.look) { me.root.updateMatrixWorld(true); me.head(at); eyesOf(me.look, a, me.root.position).sub(at); wy = clamp(wrap(Math.atan2(a.x, a.z) - me.root.rotation.y), 1); wn = clamp(-Math.atan2(a.y, Math.hypot(a.x, a.z)), .3); } const e = 1 - Math.exp(-dt * 4.5); yaw += (wy - yaw) * e; nod += (wn - nod) * e; b.update(dt);
    },
  };
  scene.add(me.root); me.root.name = 'day:wendell';
  createPackPeople({ scene: me.root, ink: false, motions: true, people: [{ look: 'wendell', set: 0, alive: true, pace: 1 / PACK_PEOPLE.wendell.pace }] }).then(p => {
    b = p.list[0]; b.light = false; b.root.updateMatrixWorld(true); back = seatBack('wendell') * b.body.scale.z; low = SEAT.wendell ?? SEAT;
    b.after = bend => { const B = b.bones; if (Math.abs(yaw) > .01) { bend(B.chest, 0, 1, 0, yaw * .12); bend(B.neck, 0, 1, 0, yaw * .36); bend(B.head, 0, 1, 0, yaw * .52); } if (Math.abs(nod) > .01) bend(B.head, 1, 0, 0, nod); };
  }).catch(e => console.warn('day three, Wendell:', e.message)).finally(() => { left = 0; });
  return me;
}
