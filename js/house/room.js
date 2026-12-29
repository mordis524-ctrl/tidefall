// A FURNISHED ROOM ONE WALKS INTO, for any land: walls of plaster between dark beams on a stone foot, a plank floor, a high open roof, furniture, flames, lamps.
// It is only data: js/data/land/hoist/rooms.js has two of them and says what a room is made of. The camera, the dark outside and the rule about weapons follow by themselves (land.houses, js/house/).
//   const room = createRoom({ root, player }, R, houseOfLand);      parts of a land (js/land/hoist/index.js): room.update(dt, t), room.big(), room.ready(); room.group, room.lit(0..1) = light behind its windows
// Same way of building as the first test tavern (js/land/newvale/tavernRoom.js), but it may be turned.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadFurniture } from '../packs/furniture.js'; import { loadVillage } from '../packs/village.js';
import { createParts, doorLight, dress } from './index.js'; import { createDoors } from './doors.js';
const BEAM = '#5b3a2a', DUSK = new T.Color('#1d2450');          // what one sees through the door at night
export function createRoom({ root, player }, R, house) {
  const parts = createParts(R.high), here = new T.Group(), big = [], opens = [], lights = [], sticks = [], [cx, cz] = R.at; let left = 1, swings = null, flames = null, open = null, panes = null;
  here.position.set(cx, R.foot, cz); here.rotation.y = R.turn; here.name = 'tavern'; root.add(here);
  for (const l of R.lamps) { const p = new T.PointLight(l.color, l.power, l.far, 1.8); p.position.set(...l.at); here.add(p); lights.push({ p, ...l }); }          // there from the first picture on, or every paint would be made again
  (async () => {
    const [F, V] = await Promise.all([loadFurniture(), loadVillage(['props'])]); open = F.open; for (const [n, x, z, yaw] of R.loose) { const o = V.make(n, { ink: 0 }); o.position.set(x, 0, z); o.rotation.y = yaw; here.add(o); parts.wear(o, looseThing(o)); }
    function looseThing(o) { const at = here.matrixWorld.clone(); here.position.set(0, 0, 0); here.rotation.y = 0; here.updateMatrixWorld(true); const id = parts.thing(o); here.position.set(cx, R.foot, cz); here.rotation.y = R.turn; here.updateMatrixWorld(true); return id; }          // measured as if the house stood straight
    const add = (g, name) => { const o = new T.Mesh(g, parts.paint(F.paint)); o.name = name; o.castShadow = o.receiveShadow = true; o.updateMatrix(); o.matrixAutoUpdate = false; here.add(o); return o; };
    const walls = house.walls.map(() => [parts.add(1)]), roof = [parts.add()], floor = parts.add(); big.push(add(build(F, parts, R, walls.map(w => w[0]), roof[0], floor), 'nv:tavern'));
    const all = [...R.inside, ...R.hangs.map(([x, y, z]) => ['chandelier', x, y, z, 0, { set: 'tavern' }])], id = new Map(), piece = i => { const g = F.melt([i]); if (i[0] === 'chandelier') { const h = R.high - i[2]; g.dispose(); const both = mergeGeometries([F.melt([i]), F.box('rope', [i[1], i[2] + h / 2 - .15, i[3]], [.06, h - .3, .06])]); id.set(i, parts.thing(both)); return parts.tag(both, id.get(i)); } id.set(i, i[0] === 'rug' ? floor : parts.thing(g)); return parts.tag(g, id.get(i)); };
    const more = R.stage ? [parts.tag(F.box('woodPale', [R.stage.x, R.stage.h / 2, R.stage.z], [R.stage.w, R.stage.h, R.stage.d], '#9a6f4a'), floor)] : [];
    add(mergeGeometries([...[...all].sort((a, b) => a[2] - b[2]).map(piece), ...more]), 'nv:tavernThings');
    for (const [n, x, z, yaw, set] of R.opens) { const o = F.make(n, { set }); o.position.set(x, 0, z); o.rotation.y = yaw; here.add(o); parts.wear(o, looseThing(o)); opens.push({ o, x, z, yaw, k: 0 }); }
    for (const i of all.filter(i => i[0] === 'candle' || i[0] === 'chandelier')) { const [n, x, y, z, yaw] = i; for (const w of F.wicks(n)) sticks.push({ x: x + w.x * Math.cos(yaw) + w.z * Math.sin(yaw), y: y + w.y + .02, z: z - w.x * Math.sin(yaw) + w.z * Math.cos(yaw), s: n === 'candle' ? .75 : 1, part: id.get(i) }); }
    if (R.fire) { const hearth = id.get(all.find(i => i[0] === 'fireplace')); for (let i = 0; i < 7; i++) sticks.push({ x: R.fire[0] - .05 + .1 * (i % 2), y: R.fire[1], z: R.fire[2] - .42 + i * .14, s: 4 - Math.abs(i - 3) * .55, fire: true, part: hearth }); }
    const g = new T.LatheGeometry([[0, 0], [.022, .02], [.03, .05], [.02, .09], [0, .15]].map(p => new T.Vector2(...p)), 7); flames = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: '#ffffff' }), sticks.length); flames.name = 'flames'; flames.frustumCulled = false; sticks.forEach((s, i) => flames.setColorAt(i, new T.Color(s.fire ? (i % 2 ? '#ff8a2a' : '#ffc04a') : '#ffdc82'))); here.add(flames); flicker(0);
    // light behind the windows at night: thin panes just outside the glass
    panes = new T.MeshBasicMaterial({ color: '#ffc874', transparent: true, opacity: 0, depthWrite: false }); for (const [along, at, m] of R.windows) { const w = new T.Mesh(new T.PlaneGeometry(1.36, 1.16), panes), out = Math.sign(at); w.position.set(along === 'x' ? m : at + out * .33, 2.1, along === 'x' ? at + out * .33 : m); w.rotation.y = along === 'x' ? (out > 0 ? 0 : Math.PI) : out * Math.PI / 2; w.name = 'pane'; w.userData.painted = true; here.add(w); }
    swings = createDoors({ F, parts, house, walls, group: here, trim: R.trim });          // real doors: they open for whoever comes and close behind him
    const doors = house.doors.map(d => doorLight(house, d)); here.add(...doors); glowDoors.push(...doors); shine(); parts.flush(); dress(house, { group: here, parts, walls, roof, doors });
    here.updateMatrixWorld(true);
  })().catch(e => console.warn('room ' + R.id + ':', e.message)).finally(() => { left--; });
  let night = 0, within = false; const glowDoors = []; function shine() { if (panes) { panes.opacity = .95 * night; panes.visible = night > .01 && !within; } }          // from inside one doesn't see the light on the outside of the glass
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), at = new T.Vector3(), s3 = new T.Vector3();
  function flicker(t) { for (let i = 0; i < sticks.length; i++) { const s = sticks[i], w = Math.sin(t * (s.fire ? 9 : 5) + i * 2.3) * .5 + Math.sin(t * 13.7 + i * 5.1) * .3; e.set(w * .12, i, Math.cos(t * 4 + i) * .1); m.compose(at.set(s.x, s.y, s.z), q.setFromEuler(e), s3.set(s.s, s.s * (1 + w * (s.fire ? .35 : .15)), s.s).multiplyScalar(Math.max(.001, 1 - parts.of(s.part)))); flames.setMatrixAt(i, m); } flames.instanceMatrix.needsUpdate = true; }
  function update(dt, t) {
    const dx = player.position.x - cx, dz = player.position.z - cz; if (!flames || Math.abs(dx) > 45 || Math.abs(dz) > 45) return; flicker(t);
    for (const l of lights) l.p.intensity = l.power * (l.fire ? 1 + .13 * Math.sin(t * 9.1) + .09 * Math.sin(t * 14.3 + 1) : 1 + .025 * Math.sin(t * 5));
    const c = Math.cos(R.turn), n = Math.sin(R.turn), px = dx * c - dz * n, pz = dx * n + dz * c, now = px > R.x[0] && px < R.x[1] && pz > R.z[0] && pz < R.z[1]; if (now !== within) { within = now; shine(); }
    swings?.update(dt, px, pz, t);
    for (const o of opens) { const near = Math.hypot(px - o.x - Math.sin(o.yaw) * .9, pz - o.z - Math.cos(o.yaw) * .9) < 1.5; if (near || o.k > 0) { o.k = Math.min(1, Math.max(0, o.k + (near ? dt : -dt) * 1.7)); open(o.o, o.k * o.k * (3 - 2 * o.k)); } }
  }
  return { group: here, parts, big: () => big, ready: () => !left, update, lit(k) { night = k; swings?.lit(k); for (const d of glowDoors) { const c = d.material.uniforms, day = d.userData.day ||= [c.low.value.clone(), c.top.value.clone()]; c.low.value.copy(day[0]).lerp(DUSK, .9 * k); c.top.value.copy(day[1]).lerp(DUSK, .9 * k); } shine(); } };
}
function build(F, parts, R, wallPart, roofPart, floorPart) {
  const { x: [x0, x1], z: [z0, z1], high: H, thick: W, wall: PLASTER, roof: ROOF, windows, walls } = R, DOOR = 2.8, out = []; let now = floorPart; const b = (...a) => out.push(parts.tag(F.box(...a), now)), mx = (x0 + x1) / 2, L = x1 - x0, D = z1 - z0;
  for (let i = 0, n = Math.round(D / .6); i < n; i++) { const d = D / n; b('woodPale', [mx, -.02, z0 + d * (i + .5)], [L + .4, .06, d - .025], ['#8f6644', '#9a6f4a', '#845d3e'][i * 7 % 3]); } b('woodDark', [mx, -.08, 0], [L + .8, .1, D + .8], '#3a271f');
  const wall = (along, at, from, to, y0, y1) => { const l = to - from, m = (from + to) / 2, h = y1 - y0; if (l < .02 || h < .02) return; b('cream', along === 'x' ? [m, y0 + h / 2, at] : [at, y0 + h / 2, m], along === 'x' ? [l, h, W] : [W, h, l], PLASTER); };
  const bar = (along, at, m, y, l, h, t = .1, sq = 'woodDark', c = BEAM) => b(sq, along === 'x' ? [m, y, at] : [at, y, m], along === 'x' ? [l, h, W + t] : [W + t, h, l], c);
  walls.forEach((w, k) => { now = wallPart[k];
    let a = w.from; for (const [from, to] of w.doors) { wall(w.along, w.at, a, from, 0, H); bar(w.along, w.at, (a + from) / 2, .35, from - a, .7, .14, 'stone', '#9c8f86'); wall(w.along, w.at, from, to, DOOR, H); bar(w.along, w.at, (from + to) / 2, DOOR + .13, to - from + .5, .26, .22); for (const p of [from - .1, to + .1]) bar(w.along, w.at, p, DOOR / 2, .22, DOOR, .2); a = to; }
    wall(w.along, w.at, a, w.to, 0, H); bar(w.along, w.at, (a + w.to) / 2, .35, w.to - a, .7, .14, 'stone', '#9c8f86');
    for (const y of [3.4, H - .15]) if (y < H) bar(w.along, w.at, (w.from + w.to) / 2, y, w.to - w.from, .24);
    const n = Math.max(1, Math.round((w.to - w.from) / 3.4)); for (let i = 0; i <= n; i++) { const p = w.from + (w.to - w.from) * i / n; if (!w.doors.some(([f, t]) => p > f - .3 && p < t + .3)) bar(w.along, w.at, p, H / 2, .26, H); } });
  for (const [along, at, m] of windows) { now = wallPart[walls.findIndex(w => w.along === along && w.at === at)]; bar(along, at, m, 2.1, 1.7, 1.5, .16); bar(along, at, m, 2.1, 1.4, 1.2, .2, 'glass', '#86b4c8'); bar(along, at, m, 2.1, .09, 1.2, .24); bar(along, at, m, 2.1, 1.4, .09, .24);
    // outside: shutters, and a box of flowers under the windows of the front
    if (R.trim) { const o = Math.sign(at) * (W / 2 + .1), put = (sq, dm, y, out, l, h, d, c) => b(sq, along === 'x' ? [m + dm, y, at + o + Math.sign(at) * out] : [at + o + Math.sign(at) * out, y, m + dm], along === 'x' ? [l, h, d] : [d, h, l], c); for (const e of [-1, 1]) { put('wood', e * 1.06, 2.1, .02, .5, 1.5, .08, R.trim); put('woodDark', e * 1.06, 2.5, .06, .42, .08, .04, BEAM); put('woodDark', e * 1.06, 1.7, .06, .42, .08, .04, BEAM); } if (along === 'x' && at > 0) { put('woodDark', 0, 1.18, .2, 1.6, .26, .36, BEAM); for (let i = 0; i < 9; i++) put('cream', -.68 + i * .17, 1.36 + .05 * (i % 2), .16 + .08 * (i % 3), .19, .2, .19, ['#6fae74', '#ff8fa8', '#5f9a64', '#ffd36a', '#6fae74', '#ff7f6a', '#5f9a64', '#fff1d0', '#6fae74'][i]); } }
  }
  // crossed beams high on the front
  if (R.trim) walls.forEach((w, k) => { if (w.along !== 'x' || w.at < 0) return; now = wallPart[k]; const n = Math.max(1, Math.round((w.to - w.from) / 3.4)), l = (w.to - w.from) / n; for (let i = 0; i < n; i++) for (const e of [-1, 1]) { const h = H - .3 - 3.5, g = F.box('woodDark', [0, 0, 0], [Math.hypot(l - .3, h) , .17, W + .12], BEAM); g.rotateZ(e * Math.atan2(h, l - .3)).translate(w.from + l * (i + .5), 3.5 + h / 2, w.at); out.push(parts.tag(g, now)); } });
  // the roof: two slopes of planks, thicker toward the eaves, and gables closed with plaster
  now = roofPart; const rise = R.rise, run = D / 2 + 1, slope = Math.hypot(rise, run), tilt = Math.atan2(rise, run), tones = [ROOF, shift(ROOF, .9), shift(ROOF, 1.08)], rows = 7;
  for (const s of [-1, 1]) for (let i = 0; i < rows; i++) { const l = slope / rows, g = F.box('woodDark', [0, .045 * (i % 2), s * (i + .5 - rows / 2) * l], [L + 1.8, .2, l + .08], tones[(i * 5 + (s > 0)) % 3]); g.rotateX(s * tilt).translate(mx, H + rise / 2 + .05, s * run / 2); out.push(parts.tag(g, now)); }
  b('woodDark', [mx, H + rise + .16, 0], [L + 2, .24, .4], BEAM);
  for (const x of [x0 - .2, x1 + .2]) { const n = 14; for (let i = 0; i < n; i++) { const h = rise / n, wide = 2 * (D / 2 + .2) * (1 - (i + .6) / n); if (wide > .1) b('cream', [x, H + h * (i + .5) - .06, 0], [W, h + .01, wide], PLASTER); } b('woodDark', [x, H + rise * .42, 0], [W + .1, .2, D * .56], BEAM); b('woodDark', [x, H + rise * .45, 0], [W + .1, rise * .9, .22], BEAM); }
  for (const x of R.beams) b('woodDark', [x, H - .3, 0], [.3, .34, D + .4], BEAM);
  return mergeGeometries(out);
}
const shift = (hex, k) => { const c = new T.Color(hex).multiplyScalar(k); return '#' + c.getHexString(); };
