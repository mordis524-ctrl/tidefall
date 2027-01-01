// THE BODIES OF A TOWN: free pack people (js/packs/people.js) that can sit, wave, work and look after somebody. For any town.
//   const crew = await createBodies({ scene, people: [{ id, look, set, size, head, child }] })
//   crew.get(id): { root, walk(on), pose(name), gesture(name, seconds), look(x, z | null), seat([dx, dz], y), show(on), hop() }      crew.update(dt, eye)
import * as T from 'three';
import { createPackPeople } from '../packs/people.js';
import { POSES, SITS } from './poses.js'; import { NEW } from '../data/newLooks.js'; import { FOLK, OWN, WAITING } from '../data/packPeople.js';
const LIMIT = 1.15, clamp = (v, a) => Math.max(-a, Math.min(a, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export async function createBodies({ scene, people }) {
  people = people.map(p => { const w = WAITING[p.id], n = w && NEW[w[0]] ? w.slice(1) : NEW.newFolk && !p.child && (OWN[p.id] || FOLK[p.look]?.[p.set || 0]); return n ? { ...p, look: n[0], set: n[1] } : p; });          // NEW FOLK
  const pack = await createPackPeople({ scene, ink: false /* no black outline, near or far (the owner, Dec 28) */, people: people.map(p => ({ look: p.look, set: p.set, size: p.size || 1, head: p.head, alive: true, pace: p.quick || 1 })) }), byId = new Map(); let turn = 0;
  pack.list.forEach((b, i) => {
    const p = people[i], me = { id: p.id, p, root: b.root, body: b.body, walking: false, t: i * 1.7, name: '', k: 0, was: '', g: null, gk: 0, gt: 0, at: null, yaw: 0, pitch: 0, hold: 0, from: '', fm: 0, fixed: false, off: [0, 0, 0], want: [0, 0, 0], up: 0, vy: 0, far: false, sink: 0, deep: 0, idle: b.def.idle === 'arms' ? 'arms' : 'stand' };
    b.root.updateMatrixWorld(true); me.hip = b.body.getObjectByName('pelvis').getWorldPosition(new T.Vector3()).y - b.root.getWorldPosition(new T.Vector3()).y - .1;          // how far he sinks to sit: his hips, less his own thighs (everybody sat 35 cm too high before Dec 29)
    b.root.name = 'folk:' + p.id; b.root.traverse(o => { if (o.isMesh) o.userData.folk = p.id; });
    me.walk = on => { me.walking = on; }; me.pose = n => { if (n === me.name) return; if (SITS.has(n) && SITS.has(me.name)) { me.from = me.name; me.fm = 1; me.was = me.name = n; /* he stays seated */ } else { me.was = me.name; me.name = n || ''; } }; me.gesture = (n, s = 2) => { me.g = n; me.gt = s; }; me.look = (x, z, s = 0) => { me.at = x === null || x === undefined ? null : [x, z]; me.hold = s; };          // s: seconds he looks at the hero, js/town/react.js follows the hero with it
    me.seat = (d, y = 0, shift = false) => { me.want = d ? [d[0], y, d[1]] : [0, 0, 0]; me.shift = shift; }; /* shift: he only stands somewhere the ground doesn't say, on steps down in the water */ me.show = on => { b.body.visible = on; }; me.hop = (v = 3.4) => { if (me.up <= 0) me.vy = v; }; me.say = on => { me.talking = on; };
    me.lean = () => { const c = Math.cos(b.root.rotation.y), s = Math.sin(b.root.rotation.y), [x, y, z] = me.off; return [x * c + z * s, y, z * c - x * s]; };
    const tmp = new T.Vector3();
    b.after = bend => {
      const B = b.bones, t = me.t; if (me.name && POSES[me.name] && me.k > .01) { POSES[me.name](bend, B, t, me.k * (1 - me.fm)); if (me.fm) POSES[me.from](bend, B, t, me.k * me.fm); } else if (me.was && POSES[me.was] && me.k > .01) POSES[me.was](bend, B, t, me.k); if (me.g && POSES[me.g] && me.gk > .01) POSES[me.g](bend, B, t, me.gk);
      if (Math.abs(me.yaw) > .01) { bend(B.chest, 0, 1, 0, me.yaw * .15); bend(B.neck, 0, 1, 0, me.yaw * .35); bend(B.head, 0, 1, 0, me.yaw * .5); } if (Math.abs(me.pitch) > .01) bend(B.head, 1, 0, 0, me.pitch); void tmp;
    };
    me.step = (dt, eye) => {
      me.t += dt; me.hold = Math.max(0, me.hold - dt); me.fm = Math.max(0, me.fm - dt * 4); const d = Math.hypot(b.root.position.x - eye.x, b.root.position.z - eye.z), on = !!me.name && !me.walking, sits = on && SITS.has(me.name); me.far = d > 26; if (!b.body.visible || !b.root.visible) return;
      if (me.name !== me.was && me.was) { me.k -= dt * 5; if (me.k <= 0) { me.k = 0; me.was = me.name; } } else { me.was = me.name; me.k += ((on || me.name === 'push' ? 1 : 0) - me.k) * Math.min(1, dt * 6); } me.gk += ((me.gt > 0 ? 1 : 0) - me.gk) * Math.min(1, dt * 9); if (me.gt > 0) me.gt -= dt; else if (me.gk < .02) me.g = null;
      b.sitting = sits; b.play(me.walking || me.name === 'push' ? 'walk' : me.talking ? 'talk' : on && !['think'].includes(me.name) ? 'stand' : me.idle);
      let yaw = 0, pitch = 0; if (me.at) { const a = wrap(Math.atan2(me.at[0] - b.root.position.x, me.at[1] - b.root.position.z) - b.root.rotation.y); if (me.hold > 0 || Math.abs(a) < 2.2) { yaw = Math.abs(a) > 2.6 && Math.abs(me.yaw) > .3 ? Math.sign(me.yaw) * LIMIT /* behind him: over the shoulder he already looks over */ : clamp(a, LIMIT); if (p.child) pitch = -.28; } } me.yaw += (yaw - me.yaw) * Math.min(1, dt * 5); me.pitch += (pitch - me.pitch) * Math.min(1, dt * 5);
      // onto the stool or the bench: the body moves, the person stays where the way to him ends
      const c = Math.cos(b.root.rotation.y), s = Math.sin(b.root.rotation.y), [wx, wy, wz] = sits || me.shift ? me.want : [0, 0, 0], lx = wx * c - wz * s, lz = wx * s + wz * c, tall = me.hip, e = Math.min(1, dt * 7); if (me.vy || me.up > 0) { me.vy -= 11 * dt; me.up = Math.max(0, me.up + me.vy * dt); if (!me.up) me.vy = 0; }
      me.deep += Math.max(-dt * .55, Math.min(dt * .55, me.sink - me.deep)); me.off[0] += (lx - me.off[0]) * e; me.off[1] += ((sits ? wy - tall : me.shift ? wy : 0) - me.off[1]) * e; me.off[2] += (lz - me.off[2]) * e; b.body.position.set(me.off[0], me.off[1] + me.up - me.deep + (me.name === 'dance' && on ? Math.abs(Math.sin(me.t * 6)) * .07 : 0), me.off[2]);
      if (me.far && (Math.floor(me.t * 20) + i) % 2) return; b.update(me.far ? dt * 2 : dt);
    };
    byId.set(p.id, me);
  });
  return { list: [...byId.values()], get: id => byId.get(id), update(dt, eye) { turn++; for (const m of byId.values()) m.step(dt, eye); }, dispose: pack.dispose };
}
