// THE TEST TAVERN in the new Bellwake (switch `tavernRoom`, off). Where everything stands: js/data/land/newvale/tavernRoom.js. The furniture: js/packs/furniture.js.
// Drawings: the house, the furniture, the flames, and the few things that open.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadFurniture } from '../../packs/furniture.js'; import { loadVillage } from '../../packs/village.js';
import { createParts, doorLight, dress } from '../../house/index.js'; import { storyFight } from '../../places/calm.js';          // HOUSES
import { DOOR_HIGH, FIRE, FOOT, HANGS, HOUSE, INSIDE, TRY_FIGHT, LAMPS, LOOSE, OPENS, TAVERN, WALLS, WINDOWS } from '../../data/land/newvale/tavernRoom.js';
const PLASTER = '#c0a078', BEAM = '#5b3a2a', PLANK = '#8f6644', ROOF = '#6d4a58';
export function createTavernRoom({ root, player }) {
  const parts = createParts(TAVERN.high); let left = 1, flames = null; const big = [], opens = [], lights = [], sticks = [], [cx, cz] = TAVERN.at, here = new T.Group(); here.position.set(cx, FOOT, cz); here.name = 'tavern'; root.add(here);
  for (const l of LAMPS) { const p = new T.PointLight(l.color, l.power, l.far, 1.8); p.position.set(...l.at); here.add(p); lights.push({ p, ...l }); }          // there from the first picture on, or every paint would be made again
  (async () => {
    const [F, V] = await Promise.all([loadFurniture(), loadVillage(['props'])]); for (const [n, x, z, yaw] of LOOSE) { const o = V.make(n, { ink: 0 }); o.position.set(x, 0, z); o.rotation.y = yaw; here.add(o); parts.wear(o, parts.thing(o)); }
    const add = (g, name) => { const o = new T.Mesh(g, parts.paint(F.paint)); o.name = name; o.castShadow = o.receiveShadow = true; o.updateMatrix(); o.matrixAutoUpdate = false; here.add(o); return o; };
    const walls = HOUSE.walls.map(() => [parts.add(1)]), roof = [parts.add()], floor = parts.add(); add(house(F, parts, walls.map(w => w[0]), roof[0], floor), 'nv:tavern');
    // every piece of furniture is a part of its own, what stands on a table goes with the table: first everything on the floor, then the rest
    const all = [...INSIDE, ...HANGS.map(([x, y, z]) => ['chandelier', x, y, z, 0, { set: 'tavern' }])], id = new Map(), piece = i => { const g = F.melt([i]); if (i[0] === 'chandelier') { const h = TAVERN.high - i[2]; g.dispose(); const both = mergeGeometries([F.melt([i]), F.box('rope', [i[1], i[2] + h / 2 - .15, i[3]], [.06, h - .3, .06])]); id.set(i, parts.thing(both)); return parts.tag(both, id.get(i)); } id.set(i, i[0] === 'rug' ? floor : parts.thing(g)); return parts.tag(g, id.get(i)); };
    add(mergeGeometries([...all].sort((a, b) => a[2] - b[2]).map(piece)), 'nv:tavernThings');
    for (const [n, x, z, yaw, set] of OPENS) { const o = F.make(n, { set }); o.position.set(x, 0, z); o.rotation.y = yaw; here.add(o); parts.wear(o, parts.thing(o)); opens.push({ o, x, z, yaw, k: 0 }); }
    for (const i of all.filter(i => i[0] === 'candle' || i[0] === 'chandelier')) { const [n, x, y, z, yaw] = i; for (const w of F.wicks(n)) sticks.push({ x: x + w.x * Math.cos(yaw) + w.z * Math.sin(yaw), y: y + w.y + .02, z: z - w.x * Math.sin(yaw) + w.z * Math.cos(yaw), s: n === 'candle' ? .75 : 1, part: id.get(i) }); }
    const hearth = id.get(all.find(i => i[0] === 'fireplace'));
    for (let i = 0; i < 7; i++) sticks.push({ x: FIRE[0] - .05 + .1 * (i % 2), y: FIRE[1], z: FIRE[2] - .42 + i * .14, s: 4 - Math.abs(i - 3) * .55, fire: true, part: hearth });
    const g = new T.LatheGeometry([[0, 0], [.022, .02], [.03, .05], [.02, .09], [0, .15]].map(p => new T.Vector2(...p)), 7); flames = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: '#ffffff' }), sticks.length); flames.name = 'flames'; flames.frustumCulled = false; sticks.forEach((s, i) => flames.setColorAt(i, new T.Color(s.fire ? (i % 2 ? '#ff8a2a' : '#ffc04a') : '#ffdc82'))); here.add(flames); flicker(0);
    const doors = HOUSE.doors.map(d => doorLight(HOUSE, d)); here.add(...doors); parts.flush(); dress(HOUSE, { group: here, parts, walls, roof, doors });          // HOUSES: from here on js/house/ does the rest
    here.updateMatrixWorld(true);
  })().catch(e => console.warn('tavern:', e.message)).finally(() => { left--; });
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), at = new T.Vector3(), s3 = new T.Vector3();
  function flicker(t) { for (let i = 0; i < sticks.length; i++) { const s = sticks[i], w = Math.sin(t * (s.fire ? 9 : 5) + i * 2.3) * .5 + Math.sin(t * 13.7 + i * 5.1) * .3; e.set(w * .12, i, Math.cos(t * 4 + i) * .1); m.compose(at.set(s.x, s.y, s.z), q.setFromEuler(e), s3.set(s.s, s.s * (1 + w * (s.fire ? .35 : .15)), s.s).multiplyScalar(Math.max(.001, 1 - parts.of(s.part)))); flames.setMatrixAt(i, m); } flames.instanceMatrix.needsUpdate = true; }
  function update(dt, t) {
    const px = player.position.x - cx, pz = player.position.z - cz; if (!flames || Math.abs(px) > 45 || Math.abs(pz) > 45) return; flicker(t);
    for (const l of lights) l.p.intensity = l.power * (l.fire ? 1 + .13 * Math.sin(t * 9.1) + .09 * Math.sin(t * 14.3 + 1) : 1 + .025 * Math.sin(t * 5));
    for (const o of opens) { const near = Math.hypot(px - o.x - Math.sin(o.yaw) * .9, pz - o.z - Math.cos(o.yaw) * .9) < 1.5; if (near || o.k > 0) { o.k = Math.min(1, Math.max(0, o.k + (near ? dt : -dt) * 1.7)); F_open(o.o, o.k * o.k * (3 - 2 * o.k)); } }
  }
  let F_open = () => {}; loadFurniture().then(F => { F_open = F.open; }, () => {});
  const spot = { x: cx + TRY_FIGHT.x, z: cz + TRY_FIGHT.z, up: 1.4, far: 1.3, get text() { return storyFight.on ? TRY_FIGHT.end : TRY_FIGHT.start; }, run() { storyFight.on ? storyFight.end('test') : storyFight.begin('test'); return true; } };
  return { big: () => big, ready: () => !left, update, *things() { yield spot; } };
}
// walls of plaster between dark beams on a stone foot, a plank floor, and a high open roof: 6.6 m free under it, for the camera
function house(F, parts, wallPart, roofPart, floorPart) {          // HOUSES: every wall, the roof and the floor are parts of their own
  const { x: [x0, x1], z: [z0, z1], high: H, thick: W } = TAVERN, out = []; let now = floorPart; const b = (...a) => out.push(parts.tag(F.box(...a), now)), mx = (x0 + x1) / 2, L = x1 - x0;
  for (let i = 0, n = 20; i < n; i++) { const d = (z1 - z0) / n; b('woodPale', [mx, -.02, z0 + d * (i + .5)], [L + .4, .06, d - .025], ['#8f6644', '#9a6f4a', '#845d3e'][i * 7 % 3]); } b('woodDark', [mx, -.08, 0], [L + .8, .1, z1 - z0 + .8], '#3a271f');
  const wall = (along, at, from, to, y0, y1) => { const l = to - from, m = (from + to) / 2, h = y1 - y0; if (l < .02) return; b('cream', along === 'x' ? [m, y0 + h / 2, at] : [at, y0 + h / 2, m], along === 'x' ? [l, h, W] : [W, h, l], PLASTER); };
  const bar = (along, at, m, y, l, h, t = .1, sq = 'woodDark', c = BEAM) => b(sq, along === 'x' ? [m, y, at] : [at, y, m], along === 'x' ? [l, h, W + t] : [W + t, h, l], c);
  for (const w of WALLS) { now = wallPart[WALLS.indexOf(w)];
    let a = w.from; for (const [from, to] of w.doors) { wall(w.along, w.at, a, from, 0, H); bar(w.along, w.at, (a + from) / 2, .35, from - a, .7, .14, 'stone', '#9c8f86'); wall(w.along, w.at, from, to, DOOR_HIGH, H); bar(w.along, w.at, (from + to) / 2, DOOR_HIGH + .13, to - from + .5, .26, .22); for (const p of [from - .1, to + .1]) bar(w.along, w.at, p, DOOR_HIGH / 2, .22, DOOR_HIGH, .2); a = to; }
    wall(w.along, w.at, a, w.to, 0, H); bar(w.along, w.at, (a + w.to) / 2, .35, w.to - a, .7, .14, 'stone', '#9c8f86');
    for (const y of [3.4, H - .15]) bar(w.along, w.at, (w.from + w.to) / 2, y, w.to - w.from, .24);
    const n = Math.max(1, Math.round((w.to - w.from) / 3.4)); for (let i = 0; i <= n; i++) { const p = w.from + (w.to - w.from) * i / n; if (!w.doors.some(([f, t]) => p > f - .3 && p < t + .3)) bar(w.along, w.at, p, H / 2, .26, H); }
  }
  for (const [along, at, m] of WINDOWS) { now = wallPart[WALLS.findIndex(w => w.along === along && w.at === at)]; bar(along, at, m, 2.1, 1.7, 1.5, .16); bar(along, at, m, 2.1, 1.4, 1.2, .2, 'glass', '#c9b98a'); bar(along, at, m, 2.1, .09, 1.2, .24); bar(along, at, m, 2.1, 1.4, .09, .24); }
  // the roof: two slopes, the ends closed with steps of plaster, beams across the room
  now = roofPart; const rise = 3.2, run = (z1 - z0) / 2 + 1, slope = Math.hypot(rise, run), tilt = Math.atan2(rise, run);
  for (const s of [-1, 1]) { const g = F.box('woodDark', [0, 0, 0], [L + 1.8, .22, slope + .1], ROOF); g.rotateX(s * tilt).translate(mx, H + rise / 2 + .05, s * run / 2); out.push(parts.tag(g, now)); }
  for (const x of [x0 - .2, x1 + .2, TAVERN.split + .2]) for (let i = 0; i < 8; i++) { const h = rise / 8, wide = 2 * run * (1 - (i + 1) / 8); if (wide > .1) b('cream', [x, H + h * (i + .5) - .06, 0], [W, h, wide], PLASTER); }
  for (const x of [-7.3, -3.4, 2.6, 6.9, 11.2]) b('woodDark', [x, H - .3, 0], [.3, .34, z1 - z0 + .4], BEAM);
  return mergeGeometries(out);
}
