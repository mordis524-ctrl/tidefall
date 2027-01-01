// SMALL ERRANDS in a town, with the Mixamo motions (switch `townMotions`). Data: js/data/townMotions.js. Used by js/town/town.js.
//   WARES     whoever keeps a shop takes something out of a box beside them, and lays it on the counter until later, or only looks it over and puts it back
//   DETOURS   whoever sits gets up now and then, goes somewhere close, looks around and sits down again
//   const E = await createErrands({ scene, town: 'hoist', bodies, places, circles })      E.update(dt, { P, quiet, sees(place), talksTo })      E.place(id) = where a detour wants this person now, or null
import * as T from 'three';
import { DETOURS, PICK, WARES } from '../data/townMotions.js';
import { loadVillage } from '../packs/village.js'; import { loadFurniture } from '../packs/furniture.js';
const between = ([a, b]) => a + (b - a) * Math.random(), smooth = k => k * k * (3 - 2 * k), ease = (a, b, s) => Math.abs(b - a) <= s ? b : a + Math.sign(b - a) * s, SIDE = Math.PI / 2;

// one fish out of the crate of fish: the biggest loose lump of its shape
function oneFish(crate) {
  let best = null; crate.traverse(o => {
    if (!o.isMesh || o.userData.ol) return; const g = o.geometry, P = g.attributes.position, I = g.index.array, up = new Map(), id = []; const at = Array.from({ length: P.count }, (_, i) => { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 2000)).join(); if (!up.has(k)) { up.set(k, id.length); id.push(id.length); } return up.get(k); }), top = i => { while (id[i] !== i) i = id[i] = id[id[i]]; return i; };
    for (let i = 0; i < I.length; i += 3) { const a = top(at[I[i]]); id[top(at[I[i + 1]])] = a; id[top(at[I[i + 2]])] = a; } const lumps = new Map(); for (let i = 0; i < I.length; i += 3) { const k = top(at[I[i]]); (lumps.get(k) || lumps.set(k, []).get(k)).push(I[i], I[i + 1], I[i + 2]); }
    for (const list of lumps.values()) { const b = new T.Box3(), v = new T.Vector3(); for (const i of list) b.expandByPoint(v.fromBufferAttribute(P, i)); const s = b.getSize(v).clone(), long = Math.max(s.x, s.z); if (b.max.y > .25 && long > .2 && long < .6 && s.y < .2 && (!best || list.length > best.list.length)) best = { list, o, b }; }
  });
  if (!best) return null; const g = new T.BufferGeometry(); for (const n in best.o.geometry.attributes) g.setAttribute(n, best.o.geometry.attributes[n]); g.setIndex(best.list); const c = best.b.getCenter(new T.Vector3()), m = new T.Mesh(g, best.o.material), out = new T.Group(); m.position.set(-c.x, -best.b.min.y, -c.z); m.castShadow = true; out.add(m); return out;
}

export async function createErrands({ scene, town, bodies, places, circles }) {
  const V = new T.Vector3(), shops = [], D = DETOURS[town], list = (WARES[town] || []).filter(w => bodies.get(w.who)?.picks && places[w.place]);
  const [K, F] = list.length ? await Promise.all([loadVillage(['props']), loadFurniture()]) : [], make = n => n.startsWith('food:') ? F.make(n.slice(5)) : n === 'fish' ? oneFish(K.make('crate_fish', { ink: 0 })) : K.make(n, { ink: 0 });
  for (const w of list) {
    const b = bodies.get(w.who), q = places[w.place], size = b.body.scale.y, yaw = q.face + w.side * SIDE, spot = (x, z, a) => [q.at[0] + (x * Math.cos(a) + z * Math.sin(a)) * size, q.at[1] + (z * Math.cos(a) - x * Math.sin(a)) * size], item = make(w.item); if (!item) continue; item.scale.setScalar(w.size);
    const [X, Z] = spot(PICK.at[0], PICK.at[2], yaw), x = X - q.at[0], z = Z - q.at[1], low = PICK.at[1] * size - w.hang, root = new T.Group(); root.name = 'ware:' + w.who; root.position.set(q.at[0], 0, q.at[1]) /* the land lifts a thing by the ground under its middle (js/land/lift.js): the same ground he stands on */; scene.add(root);
    if (!w.alone) { const box = K.make('crate_open', { ink: 0 }); box.scale.setScalar(.85); box.position.set(x, 0, z); box.rotation.y = yaw; root.add(box); for (const [dx, dz, turn] of [[-.16, .03, .4], [.15, -.02, 1.2]]) { const m = make(w.item); m.scale.setScalar(w.size); m.position.set(x + dx * Math.cos(yaw) + dz * Math.sin(yaw), .03, z + dz * Math.cos(yaw) - dx * Math.sin(yaw)); m.rotation.y = yaw + turn; root.add(m); } }
    root.add(item); root.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); circles?.push({ x: X, z: Z, r: .34 }); item.position.set(x, low, z); item.rotation.y = yaw;
    shops.push({ w, b, q, item, root, yaw, home: [x, low, z, yaw], out: false, step: '', t: 0, wait: between(PICK.wait) * .5, hand: b.body.getObjectByName('middle_02_r'), from: null, k: 0 });
  }
  // where his hand with the thing in it is
  const inHand = s => { s.hand.getWorldPosition(V); s.item.position.set(V.x - s.root.position.x, V.y - s.w.hang, V.z - s.root.position.z); s.item.rotation.y = s.b.root.rotation.y + s.b.body.rotation.y + (s.turn0 || 0); };
  // seconds of the clip at which his hand is as high as the counter: his own hand, so it fits everybody
  function layAt(s) { if (s.lay) return s.lay; const want = (s.w.top + s.w.hang) / s.b.body.scale.y; return s.lay = s.b.handTime(PICK.clip, 'middle_02_r', want, PICK.lift, PICK.high); }
  const steps = {          // each one: true when it is done
    turn: (s, dt) => { s.b.task = { yaw: s.w.side * SIDE, step: true }; return Math.abs(s.b.body.rotation.y - s.b.task.yaw) < .03; },
    down: (s, dt) => run(s, dt, 0, PICK.grab), up: (s, dt) => { const d = run(s, dt, PICK.lift, PICK.high); s.held = true; return d; },
    front: s => { s.b.task = { clip: PICK.clip, t: PICK.high, yaw: 0, step: true }; return Math.abs(s.b.body.rotation.y) < .03; }, aside: s => { s.b.task = { clip: PICK.clip, t: PICK.high, yaw: s.w.side * SIDE, step: true }; return Math.abs(s.b.body.rotation.y - s.b.task.yaw) < .03; },
    judge: (s, dt) => { s.b.task = { clip: PICK.clip, t: PICK.high - .25 * smooth(Math.abs((s.t / 1.1) % 2 - 1)), yaw: s.w.side * SIDE }; return (s.t += dt) > 2.2; },          // he turns it a little before his eyes
    look: (s, dt) => { s.b.task = { clip: PICK.clip, t: PICK.high, yaw: 0 }; return (s.t += dt) > 1; }, lay: (s, dt) => { const d = run(s, dt, PICK.high, layAt(s)); if (d) drop(s, null); return d; },
    reach: (s, dt) => { s.b.task = { clip: PICK.clip, t: layAt(s), yaw: 0, soft: .55 }; const d = (s.t += dt) > .6; if (d) s.held = true; return d; }, lift: (s, dt) => run(s, dt, layAt(s), PICK.high),
    sink: (s, dt) => { const d = run(s, dt, PICK.high, PICK.lift); if (d) drop(s, s.home); return d; }, rise: (s, dt) => run(s, dt, PICK.grab, 0),
    back: s => { s.b.task = { yaw: 0, step: true }; return Math.abs(s.b.body.rotation.y) < .03; },
  }, OUT = ['turn', 'down', 'up', 'front', 'look', 'lay'], IN = ['reach', 'lift', 'look', 'aside', 'sink', 'rise', 'back'], CHECK = ['turn', 'down', 'up', 'judge', 'sink', 'rise', 'back'];
  function run(s, dt, a, b) { const long = Math.abs(b - a) / PICK.pace; s.t += dt; const k = Math.min(1, s.t / long), e = long > .8 ? k * .35 + smooth(k) * .65 : k; s.b.task = { clip: PICK.clip, t: a + (b - a) * e, yaw: s.b.task?.yaw ?? 0 }; return k >= 1; }
  function drop(s, to) { s.held = false; s.from = s.item.position.toArray(); s.k = 0; const p = s.item.position; s.to = to ? to : [p.x, s.w.top, p.z, s.item.rotation.y]; }

  // ---------- getting up for a moment ----------
  let wait = D ? between(D.wait) * .6 : 0, trip = null;
  function stroll(dt, o) {
    if (!D) return; if (trip) { const b = trip.b, p = b.root.position; if (trip.home) { if (b.seated || !b.root.visible || (trip.t += dt) > 30) { trip = null; wait = between(D.wait); } return; } const there = Math.hypot(p.x - trip.at[0], p.z - trip.at[1]) < .35; if (there) trip.t += dt; trip.all += dt; if (trip.t > trip.w.stay || trip.all > 40) { trip.home = true; trip.t = 0; } return; }
    if (o.quiet || (wait -= dt) > 0) return; wait = 4; const can = D.ways.filter(w => places[w.to] && bodies.list.some(b => b.seated && b.spot === w.from && !b.talking && !b.busyWith && b.body.visible && Math.hypot(b.root.position.x - o.P.x, b.root.position.z - o.P.z) < D.near && !o.keeps?.(b.id))); if (!can.length) return;
    const w = can[Math.floor(Math.random() * can.length)], b = bodies.list.find(b => b.seated && b.spot === w.from); trip = { w, b, id: b.id, at: places[w.to].at, t: 0, all: 0, home: false };
  }
  return {
    shops, get trip() { return trip; }, place: id => trip && trip.id === id && !trip.home ? places[trip.w.to] : null, now(from) { wait = 0; if (from) D.ways = D.ways.filter(w => w.from === from); },
    update(dt, o) {
      if (!dt) return; stroll(dt, o);
      for (const s of shops) {
        const b = s.b, p = b.root.position, d = Math.hypot(s.q.at[0] - o.P.x, s.q.at[1] - o.P.z); s.root.visible = d < 45 && o.sees(s.q);
        if (s.from) { s.k = Math.min(1, s.k + dt / .16); for (let i = 0; i < 3; i++) s.item.position.setComponent(i, s.from[i] + (s.to[i] - s.from[i]) * s.k); if (s.k === 1) { s.item.rotation.y = s.to[3]; s.from = null; } }
        const there = b.spot === s.w.place && Math.hypot(p.x - s.q.at[0], p.z - s.q.at[1]) < .3 && !b.walking && b.root.visible && b.body.visible, talks = o.talksTo === b.id || b.talking;
        if (!s.step) { if (!there || d > 24 || talks || o.quiet || b.g || !s.root.visible) continue; if ((s.wait -= dt) > 0) continue; s.list = [...(!s.w.top ? CHECK : s.out ? IN : OUT)]; s.step = s.list.shift(); s.t = 0; }
        else if (!there) { b.task = null; s.step = ''; s.held = false; s.out = false; s.from = null; s.item.position.set(...s.home.slice(0, 3)); s.item.rotation.y = s.home[3]; s.wait = between(PICK.wait); continue; }          // he is gone: the thing lies in its box again
        if (talks && ['turn', 'look', 'judge', 'reach'].includes(s.step)) { if (s.held) { inHand(s); continue; } b.task = null; s.step = ''; s.wait = 6; continue; }          // somebody talks to him: he stays as he is, or doesn't start
        if (steps[s.step](s, dt)) { s.t = 0; s.step = s.list.shift() || ''; if (!s.step) { b.task = null; if (s.w.top) s.out = !s.out; s.wait = between(PICK.wait); } }
        if (s.held) inHand(s);
      }
    },
    dispose() { for (const s of shops) s.root.removeFromParent(); },
  };
}
