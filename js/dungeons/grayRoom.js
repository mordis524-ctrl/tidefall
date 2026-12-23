// A ROOM WITHOUT A MODEL YET: gray-warm boxes from the plan (js/data/dungeons/), with the same part names the finished rooms have, so the rules can be played first.
import * as THREE from 'three';
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, ...o });
export function grayRoom(plan) {
  const root = new THREE.Group(), [w, d] = plan.size, wood = mat('#8a6a58'), wall = mat('#6a5a72'), top = mat('#a98a6a'), iron = mat('#4a4a5e'), red = mat('#d3273c', { emissive: '#7a0f1e' }), lamp = mat('#ffcf80', { emissive: '#ffb04a', emissiveIntensity: 1.6 });
  const box = (m, x, y, z, a, b, c, name) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (name) o.name = name; root.add(o); return o; };
  const floor = new THREE.Mesh(plan.round ? new THREE.CircleGeometry(w / 2, 48).rotateX(-Math.PI / 2) : new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat('#9a7a60')); floor.receiveShadow = true; root.add(floor);
  if (!plan.round) { box(wall, 0, 1.6, -d / 2 - .2, w + .8, 3.2, .4); box(wall, -w / 2 - .2, 1.2, 0, .4, 2.4, d); box(wall, w / 2 + .2, 1.2, 0, .4, 2.4, d); box(wall, 0, .25, d / 2 + .2, w + .8, .5, .4); }
  const lights = [], H = { shelf: 2.4, drawers: 3, counter: 1.05, crates: 1.5, cages: 1.8, bench: .5, desk: 1, deskOnPillar: 2.6, coatRail: 1.7 };
  for (const p of plan.props) { if (p.what === 'lamp') { box(iron, p.at[0], .9, p.at[1], .14, 1.8, .14); box(lamp, p.at[0], 1.95, p.at[1], .34, .38, .34); lights.push([p.at[0], 1.95, p.at[1]]); continue; } const [a, b] = p.size || [.8, .8], h = H[p.what] || .8; box(p.what === 'cages' ? iron : wood, p.at[0], h / 2, p.at[1], a, h, b); box(top, p.at[0], h + .04, p.at[1], a + .08, .08, b + .08); }
  for (const g of plan.gates) { const side = Math.abs(Math.abs(g.at[0]) - w / 2) < .1, m = box(iron, g.at[0], 1.3, g.at[1], side ? .24 : 2.2, 2.6, side ? 2.2 : .24, 'gate_' + g.id); m.userData.lift = 2.5; }
  for (const c of plan.cleats) { box(iron, c.at[0], .7, c.at[1], .2, 1.4, .2); const g = plan.gates.find(g => g.cleat?.split(' ').includes(c.id)) || (plan.walls || []).map(q => ({ at: [q.gap, q.z] })).find((q, i) => plan.walls[i].cleat === (c.same || c.id));
    for (const [n, sag] of [['tight', 0], ['slack', .9]]) { const a = new THREE.Vector3(c.at[0], 1.35, c.at[1]), b = new THREE.Vector3(...(g ? [g.at[0], 2.7, g.at[1]] : [c.at[0], 2.7, c.at[1] - 1])), mid = a.clone().lerp(b, .5); mid.y += .5 - sag * 1.6; const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 20, .06, 6), red); t.name = `rope_${c.id}_${n}`; root.add(t); } }
  for (const q of plan.walls || []) { const m = new THREE.Group(); m.name = 'wall_' + q.id; m.position.set(0, 0, q.z); for (const [x0, x1] of [[-w / 2 - 3, q.gap - 1.3], [q.gap + 1.3, w / 2 + 3]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(Math.max(.1, x1 - x0), 1.5, .8), wood); b.position.set((x0 + x1) / 2, .75, 0); b.castShadow = b.receiveShadow = true; m.add(b); } const plug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, .8), wood); plug.name = 'plug'; plug.position.set(q.gap, .75, 0); m.add(plug); root.add(m); }
  root.traverse(o => { o.userData.painted = true; });
  return { root, info: { lights, clips: {} }, clips: [] };
}
export function grayLoad(what, r) {
  const s = { bathtub: ['#e8e4dc', 2.2, 1, 1.2], piano: ['#4a2430', 2.4, 1.3, 1.8], grandfatherClock: ['#8a5230', 1, 2.6, .8], stove: ['#4a4f66', 1.2, 1.6, 1.2], wardrobe: ['#7a4a34', 2, 2.6, 1.1] }[what] || ['#9a7050', 1.4, 1.2, 1.2];
  const m = new THREE.Mesh(new THREE.BoxGeometry(s[1], s[2], s[3]), mat(s[0])); m.position.y = s[2] / 2; m.castShadow = true; m.userData.painted = true; const g = new THREE.Group(); g.add(m); return g;
}
