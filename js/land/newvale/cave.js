// THE NEW BELLWAKE VALE, inside the hill: the long cave, the grotto and the hollow behind the top waterfall, with the thick rims of rock round their mouths. One piece of rock each, carved by
// tools/atelier/newvale/caves.py along the same line the walking uses (TUNNELS in shape.js) and never further in than the camera knows (arch() in solid.js). Paint: cavePaint.js. From far away nothing of it is drawn. The grotto has a file of its own (grotto.glb), its mushrooms and its waterfall are in grotto.js.
import * as THREE from 'three';
import { MOUTHS } from '../../data/land/newvale/shape.js';
import { loadPiece } from './masonry.js';
import { cavePaint, heroAt } from './cavePaint.js';
import { plants, water, trickle, shaft, drift, zoneOf } from './caveThings.js';
import { createGrotto } from './grotto.js'; import { GLOW, glowUniforms } from './grottoGlow.js'; import { HITS } from '../../data/land/newvale/grottoCaps.js';
import { CAVES, GROTTOLOOK } from '../../data/land/newvale/colors.js';

const [PIECES, GROTTO] = await Promise.all([loadPiece('caves'), loadPiece('grotto')]);          // the file is here before the land is built, so everything is ready behind the loading screen
const OWN = { cave: {}, grotto: { disc: [85.4, -148.4, 9.6, 1], pool: [72.4, -163.2, 5.5, 35.6] }, hollow: { ripple: 1 } };
export function createCave({ root, H, lift, clock, player, land }) {
  const group = new THREE.Group(); group.name = 'nv:cave'; root.add(group);
  OWN.grotto.glow = { glsl: GLOW, uniforms: glowUniforms() }; const paints = Object.fromEntries(Object.entries(OWN).map(([id, o]) => [id, cavePaint(id, { clock, ...o })])), parts = [];
  for (const [name, g] of [...Object.entries(PIECES), ...Object.entries(GROTTO)]) { const [what, id] = name.split('_'); if (what !== 'rock') continue; const o = new THREE.Mesh(g, paints[id]); o.name = 'nv:' + name; o.userData.painted = true; o.receiveShadow = true; o.matrixAutoUpdate = false; group.add(o); const m = MOUTHS.filter(m => m.cave === id).map(m => new THREE.Vector3(m.at[0], m.floor + 3, m.at[1])).filter(p => g.boundingBox.clone().expandByScalar(6).containsPoint(p)); parts.push({ o, id, mouths: m, next: [] }); }
  for (const p of parts) for (const q of parts) if (p !== q && p.id === q.id && q.mouths.length && p.o.geometry.boundingBox.intersectsBox(q.o.geometry.boundingBox)) p.next.push(...q.mouths);          // what one sees behind the first stretch when one looks in from outside
  for (const p of parts) p.deep = p.mouths.length || p.next.length ? [] : parts.filter(r => r.id === p.id && r.next.length && r.o.geometry.boundingBox.intersectsBox(p.o.geometry.boundingBox)).flatMap(r => r.next);          // and one bend further, or the sky shows at the end of it
  // what grows, lies and drifts in them. `zone` = which part of the long cave
  const add = (id, zone, ...L) => { for (const o of L.flat()) { group.add(o); things.push({ o, id, zone }); } }, things = []; for (const p of plants(PIECES, clock)) { group.add(p.o); things.push(p); }
  const grotto = createGrotto(GROTTO, clock); add('grotto', '', grotto.parts, water('grotto', [[72.4, -163.2, 8.6 * 1.10, 7.6 * 1.10, 35.88, 1.3]], clock, [85.5, 0, -149.5, .5 * GROTTOLOOK.shaft], HITS.at(-1)), shaft('grotto', [85.5, -149.5, 3.4, 2.6, .4, .16, .10], 36, 58.5, 49, clock, GROTTOLOOK.shaft));
  const puddle = (x, z, rx, rz) => [x, z, rx, rz, H.tunnels.at(x, z).floor + .025, 0];
  add('cave', 'Hall', water('cave', [[-146.4, -34.2, 5.2 * 1.08, 4.4 * 1.08, 15.72, 1.1], puddle(-141, -23, 1.5, .9), puddle(-131, -37.5, 1.2, 1.7)], clock, [-134.5, 0, -30, .4]), shaft('cave', [-134.5, -30, 4.2, 2.0, .9, .10, .16], 16.2, 38.5, 29.2, clock), drift('cave', 70, [-141, 16.6, -37, 11, 13, 11], .045, [CAVES.cave.beam, CAVES.cave.day], clock),
    trickle('cave', [[[[-148.9, 22.3, -36.6], [-148.85, 19, -36.5], [-148.8, 15.72, -36.4]], .20, .9, -.4]], clock));
  add('hollow', '', water('hollow', [puddle(-91.3, -109.2, 1.5, 1.0), puddle(-94.6, -115.2, 1.7, 1.2), puddle(-90.6, -117.0, .9, 1.2)], clock));
  const zone = p => zoneOf('cave', p.z), nearHall = p => p.z < 20 && p.z > -75, ends = {}; for (const m of MOUTHS) (ends[m.cave + zoneOf(m.cave, m.at[1])] ??= []).push(new THREE.Vector3(m.at[0], m.floor + 3, m.at[1]));
  const deepIn = (p, cam) => p.deep.some(m => m.distanceTo(cam.position) < 60);
  const AO = land?.look?.ao ?? 0; let rest = 0;          // the picture's own contact shade (js/graphics/post.js) draws ghost edges through falling water: in the grotto it rests, shade is painted there
  // inside one sees the cave one is in, outside only what lies at a mouth
  return { fall: grotto, frame(cam, dt = .016) { heroAt.value.set(player.position.x, lift.heroY + 1.5, player.position.z); const here = lift.hero.under ? H.tunnels.at(player.position.x, player.position.z)?.cave?.id : null; grotto.frame(dt, here === 'grotto', heroAt.value, cam); if (AO) { const to = here === 'grotto' && player.position.x < 126 ? 1 : 0; if (rest !== to) { rest += Math.sign(to - rest) * Math.min(Math.abs(to - rest), dt * 1.5); land.look.ao = AO * (1 - rest); } } for (const p of parts) p.o.visible = here ? p.id === here : p.mouths.some(m => m.distanceTo(cam.position) < 150) || p.next.some(m => m.distanceTo(cam.position) < 100) || deepIn(p, cam);
    for (const t of things) t.o.visible = here ? t.id === here && (!t.zone || t.zone === 'old' || t.zone === zone(player.position) || t.zone === zone(cam.position) || t.zone === 'Hall' && nearHall(player.position)) : !['Hall', 'old'].includes(t.zone) && ends[t.id + (t.zone || '')]?.some(m => m.distanceTo(cam.position) < 110); } };
}
