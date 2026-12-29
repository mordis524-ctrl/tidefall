// THE DOORS OF A HOUSE ONE WALKS INTO: two leaves in every door of js/data/houses.js. AN OPEN DOOR = ONE CAN GO IN (the owner, Dec 29): from outside they always stand open and one sees the lit room. Once he is in they
// close behind him, and open again when he walks up to one from inside. A lantern hangs on both sides. Every other door in a village is only painted on, shut, and has no lantern.
//   const doors = createDoors({ F, parts, house, walls: [[part]], group, trim });  doors.update(dt, x, z, t) in the house's own meters;  doors.lit(0..1) = night
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const DOORS = { inside: 2, side: 1.5, open: 2.6, shut: 1.7, wide: 1.75 };          // meters before the door where it begins to open, from inside · how far beside it · how quickly (share a second) · how far a leaf turns (radians)
export function createDoors({ F, parts, house, walls, group, trim = '#7a4e38' }) {
  const list = [], glow = [], halos = [], soft = k => k * k * (3 - 2 * k), glass = new T.MeshBasicMaterial({ color: '#ffd28a' }), ring = halo();
  for (const d of house.doors) {
    const w = house.walls[d.wall], along = w.along === 'x', mid = ((along ? house.z[0] + house.z[1] : house.x[0] + house.x[1]) / 2), way = Math.sign(w.at - mid) || 1, L = (d.to - d.from) / 2, id = walls[d.wall][0], leaves = [];
    // a frame of its own in the wall: +z points out of the house
    const frame = new T.Group(); frame.position.set(along ? (d.from + d.to) / 2 : w.at, 0, along ? w.at : (d.from + d.to) / 2); frame.rotation.y = along ? (way > 0 ? 0 : Math.PI) : way * Math.PI / 2; group.add(frame);
    for (const e of [-1, 1]) {
      const W = L - .004, H = d.high - .04, G = [], b = (sq, x, y, z, a, c, q, col) => G.push(F.box(sq, [x, y, z], [a, c, q], col)); for (let i = 0; i < 4; i++) b('wood', -e * W * (i + .5) / 4, H / 2 + .02, 0, W / 4 - .012, H, .08, trim);
      for (const y of [.42, H - .42]) { b('woodDark', -e * W / 2, y, .055, W - .06, .2, .05, '#4d3026'); b('woodDark', -e * W / 2, y, -.055, W - .06, .2, .05, '#4d3026'); b('iron', -e * W * .3, y, .085, W * .55, .07, .02, '#3a3038'); }
      for (const s of [-1, 1]) b('brass', -e * (W - .12), H * .46, s * .1, .09, .09, .12, '#c4964a');
      const o = new T.Mesh(parts.tag(mergeGeometries(G), id), parts.paint(F.paint)); o.castShadow = o.receiveShadow = true; o.name = 'nv:doorLeaf'; o.userData.painted = true; o.position.set(e * L, 0, 0); frame.add(o); leaves.push({ o, e });
      // the lantern beside it
      const x = e * (L + .52), y = 2.25, z = .52, I = []; for (const q of [['woodDark', x, y + .42, z - .2, .07, .07, .5], ['iron', x, y + .28, z, .05, .16, .05], ['iron', x, y + .2, z, .3, .05, .3], ['iron', x, y - .2, z, .26, .05, .26]]) I.push(F.box(q[0], q.slice(1, 4), q.slice(4), '#3a3038')); for (const a of [-1, 1]) for (const c of [-1, 1]) I.push(F.box('iron', [x + a * .11, y, z + c * .11], [.025, .4, .025], '#3a3038'));
      const cage = new T.Mesh(parts.tag(mergeGeometries(I), id), parts.paint(F.paint)); cage.castShadow = true; cage.name = 'nv:doorLamp'; frame.add(cage); const lamp = new T.Mesh(parts.tag(new T.BoxGeometry(.17, .34, .17).translate(x, y, z), id), parts.paint(glass)); lamp.name = 'nv:doorGlow'; lamp.userData.painted = true; frame.add(lamp); glow.push(lamp);
      const s = new T.Sprite(ring); s.position.set(x, y, z); s.scale.setScalar(1.7); s.userData.painted = true; s.name = 'nv:doorHalo'; frame.add(s); halos.push(s);
    }
    list.push({ along, at: w.at, mid: (d.from + d.to) / 2, L, way, k: 0, last: -1, leaves });
  }
  // OPEN WHILE HE IS OUTSIDE, SHUT ONCE HE IS IN (the owner, Dec 29: "let them be open so people can see that you can walk through them, but then when you go in, they close")
  const inside = (x, z) => x > house.x[0] && x < house.x[1] && z > house.z[0] && z < house.z[1]; for (const d of list) { d.k = d.last = 1; for (const q of d.leaves) q.o.rotation.y = q.e * DOORS.wide; }          // open from the first picture on, also from far away
  return { list,
    update(dt, x, z, t) { let far = 0;
      for (const d of list) { const out = (d.along ? z : x) - d.at, off = Math.abs((d.along ? x : z) - d.mid), outside = out * d.way > 0 || !inside(x, z), on = outside || Math.abs(out) < DOORS.inside && off < d.L + DOORS.side; d.k = Math.min(1, Math.max(0, d.k + (on ? dt * DOORS.open : -dt * DOORS.shut))); if (d.k !== d.last) { d.last = d.k; for (const q of d.leaves) q.o.rotation.y = q.e * soft(d.k) * DOORS.wide; } if (outside) far = 1; }
      for (const s of halos) s.visible = !!far; ring.opacity = ring.userData.base * (.94 + .06 * Math.sin(t * 7));          // from inside one doesn't see them through the wall
    },
    lit(k) { ring.userData.base = .28 + .45 * k; },
  };
}
function halo() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(.3, 'rgba(255,180,90,.32)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const m = new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .3 }); m.userData.base = .3; return m; }
