// SMALL ERRANDS in a town, with the Mixamo motions (switch `townMotions`). Data: js/data/townMotions.js. Used by js/town/town.js.
//   WARES     whoever keeps a shop takes something out of a box beside them, and lays it on the counter until later, or only looks it over and puts it back
//   DETOURS   whoever sits gets up now and then, goes somewhere close, looks around and sits down again
//   const E = await createErrands({ scene, town: 'hoist', bodies, places, circles })      E.update(dt, { P, quiet, sees(place), talksTo })      E.place(id) = where a detour wants this person now, or null
import * as T from 'three';
import { DETOURS, MUG, PICK, WARES } from '../data/townMotions.js';
import { loadVillage } from '../packs/village.js'; import { loadFurniture } from '../packs/furniture.js';
const between = ([a, b]) => a + (b - a) * Math.random(), smooth = k => k * k * (3 - 2 * k), ease = (a, b, s) => Math.abs(b - a) <= s ? b : a + Math.sign(b - a) * s, SIDE = Math.PI / 2;

// one fish out of the crate of fish: a loose lump of its shape, long and not flat, and the two halves of the tail that come right after it
function oneFish(crate) {
  crate.updateMatrixWorld(true); let out = null; crate.traverse(o => {
    if (out || !o.isMesh || o.userData.ol) return; const g = o.geometry, P = g.attributes.position, I = g.index.array, up = new Map(), id = [], at = Array.from({ length: P.count }, (_, i) => { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 2000)).join(); if (!up.has(k)) { up.set(k, id.length); id.push(id.length); } return up.get(k); }), top = i => { while (id[i] !== i) i = id[i] = id[id[i]]; return i; };
    for (let i = 0; i < I.length; i += 3) { const a = top(at[I[i]]); id[top(at[I[i + 1]])] = a; id[top(at[I[i + 2]])] = a; } const lumps = new Map(); for (let i = 0; i < I.length; i += 3) { const k = top(at[I[i]]); (lumps.get(k) || lumps.set(k, []).get(k)).push(I[i], I[i + 1], I[i + 2]); }
    const list = [...lumps.values()], v = new T.Vector3(), box = l => { const b = new T.Box3(); for (const i of l) b.expandByPoint(v.fromBufferAttribute(P, i)); return b; }, n = list.findIndex((l, i) => { const s = box(l).getSize(new T.Vector3()); return l.length > 120 && s.x > s.y * 3 && s.x > s.z * 1.5 && s.y > .05 && list[i + 1]?.length === 6 && list[i + 2]?.length === 6; }); if (n < 0) return;
    const ix = [...list[n], ...list[n + 1], ...list[n + 2]], b = box(ix), c = b.getCenter(new T.Vector3()), k = o.getWorldScale(new T.Vector3()), f = new T.BufferGeometry(), m = new T.Mesh(f, o.material); for (const a in g.attributes) f.setAttribute(a, g.attributes[a]); f.setIndex(ix); f.boundingBox = b; f.boundingSphere = b.getBoundingSphere(new T.Sphere()); m.scale.copy(k); m.position.set(-c.x * k.x, -b.min.y * k.y, -c.z * k.z); out = new T.Group(); out.add(m);
  }); return out;
}

export async function createErrands({ scene, town, bodies, places, circles }) {
  const V = new T.Vector3(), shops = [], D = DETOURS[town], list = (WARES[town] || []).filter(w => bodies.get(w.who)?.picks && places[w.place]), drinkers = bodies.list.filter(b => b.drinks && Object.values(places).some(q => q.pose === 'drink' && (b.p.day || []).some(d => d[1] === q.id)));
  const [K, F] = list.length || drinkers.length ? await Promise.all([list.length && loadVillage(['props']), loadFurniture()]) : [], make = n => n.startsWith('food:') ? F.make(n.slice(5)) : n === 'fish' ? oneFish(K.make('crate_fish', { ink: 0 })) : K.make(n, { ink: 0 });
  for (const w of list) {
    const b = bodies.get(w.who), q = places[w.place], size = b.body.scale.y, yaw = q.face + w.side * SIDE, spot = (x, z, a) => [q.at[0] + (x * Math.cos(a) + z * Math.sin(a)) * size, q.at[1] + (z * Math.cos(a) - x * Math.sin(a)) * size], item = make(w.item); if (!item) continue; item.scale.setScalar(w.size);
    const [X, Z] = spot(PICK.at[0], PICK.at[2], yaw), x = X - q.at[0], z = Z - q.at[1], low = PICK.at[1] * size - w.hang, root = new T.Group(); root.name = 'ware:' + w.who; root.position.set(q.at[0], 0, q.at[1]) /* the land lifts a thing by the ground under its middle (js/land/lift.js): the same ground he stands on */; scene.add(root);
    if (!w.alone) { const box = K.make('crate_open', { ink: 0 }); box.scale.setScalar(.85); box.position.set(x, 0, z); box.rotation.y = yaw; root.add(box); for (const [dx, dz, turn] of [[-.16, .03, .4], [.15, -.02, 1.2]]) { const m = make(w.item); m.scale.setScalar(w.size); m.position.set(x + dx * Math.cos(yaw) + dz * Math.sin(yaw), .03, z + dz * Math.cos(yaw) - dx * Math.sin(yaw)); m.rotation.y = yaw + turn; root.add(m); } }
    root.add(item); root.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); circles?.push({ x: X, z: Z, r: .34 }); item.position.set(x, low, z); item.rotation.order = 'YXZ'; item.rotation.y = yaw;
    shops.push({ w, b, q, item, root, yaw, home: [x, low, z, yaw], out: false, step: '', t: 0, wait: between(PICK.wait) * .5, hand: b.body.getObjectByName('middle_02_r'), from: null, k: 0 });
  }
  // ---------- a mug for whoever sits with the pose `drink`: it stands upright between his fingers and his thumb, and only tips when he has it at his mouth ----------
  const mugs = drinkers.map(b => { const o = F.make(MUG.piece), B = Object.fromEntries(['middle_02', 'middle_03', 'thumb_03', 'index_01', 'pinky_01', 'hand'].map(n => [n, b.body.getObjectByName(n + '_r')])); o.name = 'mug:' + b.id; o.visible = false; o.traverse(x => { if (x.isMesh) x.castShadow = true; }); B.hand.add(o); return { b, o, B, head: b.body.getObjectByName('Head') }; });
  const [a_, c_, up_, out_, x_] = Array.from({ length: 5 }, () => new T.Vector3()), UP = new T.Vector3(0, 1, 0), TURN = new T.Matrix4(), QH = new T.Quaternion(), at = (o, v) => v.setFromMatrixPosition(o.matrixWorld);
  function grip({ b, o, B, head }) {
    at(B.middle_02, a_).add(at(B.middle_03, c_)).multiplyScalar(.5).lerp(at(B.thumb_03, c_), .5); at(B.index_01, up_).sub(at(B.pinky_01, c_)).normalize(); const near = 1 - T.MathUtils.smoothstep(at(head, c_).distanceTo(a_), .24, .42), tip = up_.angleTo(UP), most = MUG.tips[0] + (MUG.tips[1] - MUG.tips[0]) * near; if (tip > most) up_.lerp(UP, 1 - most / tip).normalize();
    at(B.hand, out_).sub(a_); out_.addScaledVector(up_, -out_.dot(up_)).normalize(); x_.crossVectors(up_, out_); TURN.makeBasis(x_, up_, out_); const k = MUG.size * b.body.scale.y; a_.addScaledVector(up_, -MUG.low * k);
    o.quaternion.setFromRotationMatrix(TURN).premultiply(B.hand.getWorldQuaternion(QH).invert()); o.position.copy(B.hand.worldToLocal(a_)); o.scale.setScalar(k / B.hand.getWorldScale(c_).x);
  }
  // where his hand with the thing in it is
  const inHand = s => { s.hand.getWorldPosition(V); const u = s.w.tips ? smooth(Math.max(0, Math.min(1, (V.y - s.w.hang - s.home[1] - .05) / .45))) : 0; s.item.position.set(V.x - s.root.position.x, V.y - s.w.hang - u * (s.w.tips || 0), V.z - s.root.position.z); s.item.rotation.x = u * SIDE; s.item.rotation.y = s.b.root.rotation.y + s.b.body.rotation.y + (s.turn0 || 0); };
  const steps = {          // each one: true when it is done
    turn: (s, dt) => { s.b.task = { yaw: s.w.side * SIDE, step: true }; return Math.abs(s.b.body.rotation.y - s.b.task.yaw) < .03; },
    down: (s, dt) => run(s, dt, 0, PICK.grab), up: (s, dt) => { const d = run(s, dt, PICK.lift, PICK.high); s.held = true; return d; },
// with a counter before them: the thing is held up over its edge, then laid down; `pose` = held still like that
    front: s => { s.b.task = pose(s, 0, 1, 0, true); return Math.abs(s.b.body.rotation.y) < .03; }, aside: s => { s.b.task = pose(s, s.w.side * SIDE, 1, 0, true); return Math.abs(s.b.body.rotation.y - s.b.task.yaw) < .03; },
    raise: (s, dt) => { s.t += dt; s.b.task = pose(s, s.b.task.yaw, smooth(Math.min(1, s.t / .5)), 0); return s.t > .5; }, lower: (s, dt) => { s.t += dt; s.b.task = pose(s, s.b.task.yaw, 1 - smooth(Math.min(1, s.t / .5)), 0); return s.t > .5; },
    look: (s, dt) => { s.b.task = pose(s, 0, 1, 0); return (s.t += dt) > 1; }, lay: (s, dt) => { s.t += dt; s.b.task = pose(s, 0, 1, smooth(Math.min(1, s.t / .6))); if (s.t < .6) return false; drop(s, null); return true; }, leave: (s, dt) => { s.t += dt; s.b.task = pose(s, 0, 1 - smooth(Math.min(1, s.t / .4)), 1); return s.t > .4; },
    reach: (s, dt) => { s.t += dt; s.b.task = pose(s, 0, smooth(Math.min(1, s.t / .6)), 1); if (s.t < .6) return false; s.held = true; return true; }, lift: (s, dt) => { s.t += dt; s.b.task = pose(s, 0, 1, 1 - smooth(Math.min(1, s.t / .6))); return s.t > .6; },
    judge: (s, dt) => { s.b.task = { clip: PICK.clip, t: PICK.high - .25 * smooth(Math.abs((s.t / 1.1) % 2 - 1)), yaw: s.w.side * SIDE }; return (s.t += dt) > 2.2; },          // he turns it a little before his eyes
    sink: (s, dt) => { const d = run(s, dt, PICK.high, PICK.lift); if (d) drop(s, s.home); return d; }, rise: (s, dt) => run(s, dt, PICK.grab, 0),
    back: s => { s.b.task = { yaw: 0, step: true }; return Math.abs(s.b.body.rotation.y) < .03; },
  }, OUT = ['turn', 'down', 'up', 'raise', 'front', 'look', 'lay', 'leave'], IN = ['reach', 'lift', 'look', 'aside', 'lower', 'sink', 'rise', 'back'], CHECK = ['turn', 'down', 'up', 'judge', 'sink', 'rise', 'back'];
  const pose = (s, yaw, arm, low, step = false) => ({ clip: PICK.clip, t: PICK.high, yaw, arm, low, step, soft: .5 });
  function run(s, dt, a, b) { const long = Math.abs(b - a) / PICK.pace; s.t += dt; const k = Math.min(1, s.t / long), e = long > .8 ? k * .35 + smooth(k) * .65 : k; s.b.task = { clip: PICK.clip, t: a + (b - a) * e, yaw: s.b.task?.yaw ?? 0 }; return k >= 1; }
  function drop(s, to) { s.held = false; s.item.rotation.x = 0; s.from = s.item.position.toArray(); s.k = 0; const p = s.item.position; s.to = to ? to : [p.x, s.w.top, p.z, s.item.rotation.y]; }

  // ---------- getting up for a moment ----------
  let wait = D ? between(D.wait) * .6 : 0, trip = null;
  function stroll(dt, o) {
    if (!D) return; if (trip) { const b = trip.b, p = b.root.position; if (trip.home) { if (b.sat || !b.root.visible || (trip.t += dt) > 30) { trip = null; wait = between(D.wait); } return; } const there = Math.hypot(p.x - trip.at[0], p.z - trip.at[1]) < .35; if (there) trip.t += dt; trip.all += dt; if (trip.t > trip.w.stay || trip.all > 40) { trip.home = true; trip.t = 0; } return; }
    if (o.quiet || (wait -= dt) > 0) return; wait = 4; const can = D.ways.filter(w => places[w.to] && bodies.list.some(b => b.sat && b.spot === w.from && !b.talking && !b.busyWith && b.body.visible && Math.hypot(b.root.position.x - o.P.x, b.root.position.z - o.P.z) < D.near && !o.keeps?.(b.id))); if (!can.length) return;
    const w = can[Math.floor(Math.random() * can.length)], b = bodies.list.find(b => b.sat && b.spot === w.from); trip = { w, b, id: b.id, at: places[w.to].at, t: 0, all: 0, home: false };
  }
  return {
    shops, get trip() { return trip; }, place: id => trip && trip.id === id && !trip.home ? places[trip.w.to] : null, now(from) { wait = 0; if (from) D.ways = D.ways.filter(w => w.from === from); },
    update(dt, o) {
      if (!dt) return; stroll(dt, o); for (const m of mugs) { m.o.visible = m.b.sips; if (m.o.visible) grip(m); }
      for (const s of shops) {
        const b = s.b, p = b.root.position, d = Math.hypot(s.q.at[0] - o.P.x, s.q.at[1] - o.P.z); s.root.visible = d < 45 && o.sees(s.q);
        if (s.from) { s.k = Math.min(1, s.k + dt / .16); for (let i = 0; i < 3; i++) s.item.position.setComponent(i, s.from[i] + (s.to[i] - s.from[i]) * s.k); if (s.k === 1) { s.item.rotation.y = s.to[3]; s.from = null; } }
        const there = b.spot === s.w.place && Math.hypot(p.x - s.q.at[0], p.z - s.q.at[1]) < .3 && !b.walking && b.root.visible && b.body.visible, talks = o.talksTo === b.id || b.talking;
        if (!s.step) { if (!there || d > 24 || talks || o.quiet || b.g || !s.root.visible) continue; if ((s.wait -= dt) > 0) continue; s.list = [...(!s.w.top ? CHECK : s.out ? IN : OUT)]; s.step = s.list.shift(); s.t = 0; }
        else if (!there) { b.task = null; s.step = ''; s.held = false; s.out = false; s.from = null; s.item.position.set(...s.home.slice(0, 3)); s.item.rotation.set(0, s.home[3], 0); s.wait = between(PICK.wait); continue; }          // he is gone: the thing lies in its box again
        if (talks && ['turn', 'look', 'judge', 'reach'].includes(s.step)) { if (s.held) { inHand(s); continue; } b.task = null; s.step = ''; s.wait = 6; continue; }          // somebody talks to him: he stays as he is, or doesn't start
        if (steps[s.step](s, dt)) { s.t = 0; s.step = s.list.shift() || ''; if (!s.step) { b.task = null; if (s.w.top) s.out = !s.out; s.wait = between(PICK.wait); } }
        if (s.held) inHand(s);
      }
    },
    dispose() { for (const m of mugs) m.o.removeFromParent(); for (const s of shops) s.root.removeFromParent(); },
  };
}
