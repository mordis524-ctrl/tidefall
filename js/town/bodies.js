// THE BODIES OF A TOWN: free pack people (js/packs/people.js) that can sit, wave, work and look after somebody. For any town.
//   const crew = await createBodies({ scene, people: [{ id, look, set, size, head, child }] })
//   motions: true (with the switch `townMotions`) = the Mixamo motions: they sit down, sit, get up and talk with them (js/town/seating.js, docs/MOTIONS.md)
//   crew.get(id): { root, walk(on), pose(name), gesture(name, seconds), look(x, z | null), seat([dx, dz], y), show(on), hop() }      crew.update(dt, eye)
import * as T from 'three';
import { createPackPeople } from '../packs/people.js';
import { hold, LAP, POSES, SITS } from './poses.js'; import { createSeating } from './seating.js'; import { seatBack } from '../packs/motions.js'; import { BARE_LAP, SEAT } from '../data/townMotions.js'; import { NEW } from '../data/newLooks.js'; import { FOLK, OWN, WAITING } from '../data/packPeople.js';
const LIMIT = 1.15, clamp = (v, a) => Math.max(-a, Math.min(a, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export async function createBodies({ scene, people, motions = false }) {
  people = people.map(p => { const w = WAITING[p.id], n = w && NEW[w[0]] ? w.slice(1) : NEW.newFolk && !p.child && (OWN[p.id] || FOLK[p.look]?.[p.set || 0]); return n ? { ...p, look: n[0], set: n[1] } : p; });          // NEW FOLK
  const pack = await createPackPeople({ scene, motions: motions && NEW.townMotions, ink: false /* no black outline, near or far (the owner, Dec 28) */, people: people.map(p => ({ look: p.look, set: p.set, size: p.size || 1, head: p.head, alive: true, pace: p.quick || 1 })) }), byId = new Map(); let turn = 0;
  pack.list.forEach((b, i) => {
    const p = people[i], me = { tk: 0, id: p.id, p, root: b.root, body: b.body, walking: false, t: i * 1.7, name: '', k: 0, was: '', g: null, gk: 0, gt: 0, at: null, yaw: 0, pitch: 0, hold: 0, from: '', fm: 0, fixed: false, off: [0, 0, 0], want: [0, 0, 0], up: 0, vy: 0, far: false, sink: 0, deep: 0, idle: b.def.idle === 'arms' ? 'arms' : 'stand' };
    b.root.updateMatrixWorld(true); me.hip = b.body.getObjectByName('pelvis').getWorldPosition(new T.Vector3()).y - b.root.getWorldPosition(new T.Vector3()).y - .1;          // how far he sinks to sit: his hips, less his own thighs (everybody sat 35 cm too high before Dec 29)
    b.root.name = 'folk:' + p.id; b.root.traverse(o => { if (o.isMesh) o.userData.folk = p.id; });
    me.walk = on => { me.walking = on; }; me.pose = n => { if (n === me.name) return; if (SITS.has(n) && SITS.has(me.name)) { me.from = me.name; me.fm = 1; me.was = me.name = n; /* he stays seated */ } else { me.was = me.name; me.name = n || ''; } }; me.gesture = (n, s = 2) => { me.g = n; me.gt = s; }; me.look = (x, z, s = 0) => { me.at = x === null || x === undefined ? null : [x, z]; me.hold = s; };          // s: seconds he looks at the hero, js/town/react.js follows the hero with it
    me.seat = (d, y = 0, shift = false, swing = 0) => { me.want = d ? [d[0], y, d[1]] : [0, 0, 0]; me.shift = shift; me.swing = swing; me.has = !!d; }; /* shift: he only stands somewhere the ground doesn't say, on steps down in the water */ me.show = on => { b.body.visible = on; }; me.hop = (v = 3.4) => { if (me.up <= 0) me.vy = v; }; me.say = on => { me.talking = on; };
    me.lean = () => { const c = Math.cos(b.root.rotation.y), s = Math.sin(b.root.rotation.y), [x, y, z] = me.off; return [x * c + z * s, y, z * c - x * s]; };
    const sitter = b.has('SitDown') && !p.child ? createSeating(b, { back: seatBack(p.look), high: SEAT, skirt: !!b.def.own?.wear.includes('skirt') }) : null, of = n => sitter && SITS.has(n) ? LAP[n] : POSES[n], last = new T.Vector3(1e9, 0, 0), lap = BARE_LAP[p.look], bare = lap && !b.def.own?.wear.includes(lap.piece) ? lap.down * Math.PI / 180 : 0;
    // he has to get up first: whoever moves him asks this before he takes a step (js/quests/world.js)
    me.rising = () => (!!sitter?.state && sitter.state !== 'back' || !!me.task) && !me.far && b.body.visible && b.root.visible;
    // small errands (js/town/errands.js): task = { clip, t: which second of it, yaw: how far he turns from where he looks, step: he walks on the spot while he turns, arm and low: how he holds a thing over a counter (`hold` in poses.js) }
    me.picks = b.has('PickUp');
    Object.defineProperty(me, 'sat', { get: () => sitter?.state === 'sat' }); me.seated = () => me.has && me.name && !me.walking ? [b.root.position.x + me.want[0], b.root.position.z + me.want[2]] : null;          // where he sits: js/town/benches.js keeps that place free
    b.after = bend => {
      const B = b.bones, t = me.t; if (sitter?.state) { sitter.plant(bend); if (bare && sitter.down > .01) for (const i of [0, 1]) bend(B.arms[i], 1, 0, 0, bare * sitter.down * (me.name === 'eat' || me.name === 'mend' ? 1 - me.k : 1)); } if (me.name && of(me.name) && me.k > .01) { of(me.name)(bend, B, t, me.k * (1 - me.fm)); if (me.fm) of(me.from)(bend, B, t, me.k * me.fm); } else if (me.was && of(me.was) && me.k > .01) of(me.was)(bend, B, t, me.k); if (me.g && POSES[me.g] && me.gk > .01) POSES[me.g](bend, B, t, me.gk);
      if (me.task?.arm) hold(bend, B, me.task.arm, me.task.low || 0);
      if (sitter && me.tk > .01 && (me.name === 'sit' || me.name === 'slump')) LAP.tell(bend, B, t, me.tk);
      const calm = sitter?.state ? 1 : 0;          // MOTIONS: his hands lie on his lap, so only neck and head turn
      if (Math.abs(me.yaw) > .01) { if (!calm) bend(B.chest, 0, 1, 0, me.yaw * .15); bend(B.neck, 0, 1, 0, me.yaw * (calm ? .42 : .35)); bend(B.head, 0, 1, 0, me.yaw * (calm ? .58 : .5)); } if (Math.abs(me.pitch) > .01) bend(B.head, 1, 0, 0, me.pitch);
    };
    me.step = (dt, eye) => {
      me.t += dt; me.hold = Math.max(0, me.hold - dt); me.fm = Math.max(0, me.fm - dt * 4); const d = Math.hypot(b.root.position.x - eye.x, b.root.position.z - eye.z), sits = !!me.name && !me.walking && SITS.has(me.name); me.far = d > 26; if (!b.body.visible || !b.root.visible) { last.x = 1e9; return; }
      if (sitter) { if (last.distanceTo(b.root.position) > 1.2 || me.walking && sitter.state && sitter.state !== 'back' /* far away nobody waits for him to get up */) sitter.gone(); last.copy(b.root.position); } const seated = sitter && seatStep(dt, sits), on = !!me.name && !me.walking && (!sitter || !SITS.has(me.name) || sitter.state === 'sat');
      if (me.name !== me.was && me.was) { me.k -= dt * 5; if (me.k <= 0) { me.k = 0; me.was = me.name; } } else { me.was = me.name; me.k += ((on || me.name === 'push' ? 1 : 0) - me.k) * Math.min(1, dt * 6); } me.gk += ((me.gt > 0 ? 1 : 0) - me.gk) * Math.min(1, dt * 9); if (me.gt > 0) me.gt -= dt; else if (me.gk < .02) me.g = null;
      me.tk += ((me.talking && sitter?.state === 'sat' ? 1 : 0) - me.tk) * Math.min(1, dt * 4); b.speaks = me.talking; b.sitting = sits || !!seated; if (me.task && !seated && !me.walking) { const K = me.task, turns = K.step && Math.abs(b.body.rotation.y - K.yaw) > .03; if (K.clip) { if (b.doing !== K.clip) b.play(K.clip, K.soft || .3, { once: true }); b.action.paused = true; b.action.time = K.t; } else b.play(turns ? 'walk' : 'stand', .2); const s = dt * 3.2, a = K.yaw - b.body.rotation.y; b.body.rotation.y += Math.abs(a) < s ? a : Math.sign(a) * s; }
      else if (!seated) b.play(me.walking || me.name === 'push' ? 'walk' : me.talking ? b.has('Talk') ? 'Talk' : 'talk' : on && !['think'].includes(me.name) ? 'stand' : me.idle);
      let yaw = 0, pitch = 0; if (me.at) { const a = wrap(Math.atan2(me.at[0] - b.root.position.x, me.at[1] - b.root.position.z) - b.root.rotation.y); if (me.hold > 0 || Math.abs(a) < 2.2) { yaw = Math.abs(a) > 2.6 && Math.abs(me.yaw) > .3 ? Math.sign(me.yaw) * LIMIT /* behind him: over the shoulder he already looks over */ : clamp(a, LIMIT); if (p.child) pitch = -.28; } } me.yaw += (yaw - me.yaw) * Math.min(1, dt * 5); me.pitch += (pitch - me.pitch) * Math.min(1, dt * 5);
      // onto the stool or the bench: the body moves, the person stays where the way to him ends
      const c = Math.cos(b.root.rotation.y), s = Math.sin(b.root.rotation.y), [wx, wy, wz] = sits && !sitter || me.shift ? me.want : [0, 0, 0], lx = wx * c - wz * s, lz = wx * s + wz * c, tall = me.hip, e = Math.min(1, dt * 7); if (me.vy || me.up > 0) { me.vy -= 11 * dt; me.up = Math.max(0, me.up + me.vy * dt); if (!me.up) me.vy = 0; }
      me.deep += Math.max(-dt * .55, Math.min(dt * .55, me.sink - me.deep)); me.off[0] += (lx - me.off[0]) * e; me.off[1] += ((sits && !sitter ? wy - tall : me.shift ? wy : 0) - me.off[1]) * e; me.off[2] += (lz - me.off[2]) * e;
      if (seated) { const [x, y, z] = sitter.off, k = sitter.down, r = sitter.yaw, far = seatBack(p.look) * b.body.scale.y * k; b.body.position.set(x, y - me.deep, z); b.body.rotation.y = r; me.off = [x - Math.sin(r) * far, (me.seatY - me.hip) * k, z - Math.cos(r) * far]; /* where his head is, for the camera of a talk and for bubbles */ }
      else { if (sitter && !me.task) b.body.rotation.y += (0 - b.body.rotation.y) * e; b.body.position.set(me.off[0], me.off[1] + me.up - me.deep + (me.name === 'dance' && on ? Math.abs(Math.sin(me.t * 6)) * .07 : 0), me.off[2]); }
      const rest = me.far ? sitter?.state === 'sat' ? 4 : 2 : 1; if (rest > 1 && (Math.floor(me.t * 20) + i) % rest) return; b.update(dt * rest);
    };
    function seatStep(dt, sits) {
      const r = b.root.rotation.y, c = Math.cos(r), s = Math.sin(r), [wx, wy, wz] = me.want, face = b.root.userData.stand?.face; if (!sitter.state) { sitter.off = [...me.off]; sitter.yaw = b.body.rotation.y; } if (sits && me.has) me.seatY = wy;
      const was = sitter.state, now = sitter.step(dt, { sits: sits && me.has, turned: face === undefined || Math.abs(wrap(face - r)) < .2, at: [wx * c - wz * s, wy, wx * s + wz * c], swing: me.swing }); if (was && !now) me.off = [sitter.off[0], 0, sitter.off[2]]; return now;
    }
    byId.set(p.id, me);
  });
  return { list: [...byId.values()], get: id => byId.get(id), update(dt, eye) { turn++; for (const m of byId.values()) m.step(dt, eye); }, dispose: pack.dispose };
}
