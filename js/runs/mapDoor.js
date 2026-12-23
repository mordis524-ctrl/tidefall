// THE LAST DOOR OF A DUNGEON MAP IN GRAY: too big for anyone you have met, and no handle. Only drawn while the real one (js/boss/door.js) is off.
import * as T from 'three';
import { toonRamp } from '../core.js';
import { MAP_GRAY as C } from '../data/mapLooks.js';

export function grayDoor({ scene, groundY, gate: g, colors = {} }) {
  const c = { ...C, eyes: '#7fe0cf', ...colors }, toon = k => new T.MeshToonMaterial({ color: k, gradientMap: toonRamp }), s = toon(c.wall), d = toon(c.dark), side = toon(c.side);
  const add = (geo, m, x, y, z, to) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = !!m.isMeshToonMaterial; o.userData.painted = true; to.add(o); return o; };
  const o = new T.Group(), leaves = new T.Group(); o.add(leaves); o.position.set(g.x, groundY(g.x, g.z), g.z); o.rotation.y = Math.atan2(-g.ux, -g.uz); scene.add(o);
  const eye = new T.MeshBasicMaterial({ color: c.eyes, toneMapped: false });
  for (const e of [-1, 1]) { add(new T.BoxGeometry(1.3, 5.6, 1.5), s, e * 3.5, 2.8, 0, o); add(new T.BoxGeometry(2.8, 4.9, .4), side, e * 1.42, 2.45, 0, leaves); for (let i = 0; i < 3; i++) add(new T.BoxGeometry(2.6, .16, .1), d, e * 1.42, 1 + i * 1.5, .24, leaves); add(new T.SphereGeometry(.3, 12, 8), eye, e * 1.42, 3.3, .2, leaves).scale.set(1, .5, .4); }
  add(new T.BoxGeometry(8.6, 1.1, 1.7), toon(c.wallTop), 0, 5.9, 0, o); add(new T.BoxGeometry(.07, 4.9, .44), d, 0, 2.45, 0, leaves);
  add(new T.ConeGeometry(1, 1.6, 12, 1, true), new T.MeshToonMaterial({ color: c.bell, gradientMap: toonRamp, side: T.DoubleSide }), 0, 7.2, 0, o);
  return { move(open, dt) { const y = open ? -5.4 : 0; leaves.position.y += Math.sign(y - leaves.position.y) * Math.min(Math.abs(y - leaves.position.y), dt * 3); } };
}
