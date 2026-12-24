// ROUND THE CORNER: every small enemy, put behind something solid with the hero right on the other side. All must reach him (or shoot at him).
//   node tools/bots/corner.mjs [zone] [seed]
import { open } from '../speed/harness.mjs';
const root = new URL('../..', import.meta.url).pathname, zone = process.argv[2] || 'drownedKeep', seed = process.argv[3] || 12, g = await open(root, `?play&zone=${zone}&seed=${seed}&cls=summoner&lvl=4`, { w: 320, h: 180 }); await g.load(300); await g.step(120, false);
const r = await g.p.evaluate(async () => { window.__draw = false; const I = await import('/js/game/index.js'), W = await import('/js/world.js'), P = I.player.position, out = []; I.G.godMode = true;
  const free = (x, z) => { const q = { x, z }; W.collide(q, .5); return W.walkable(x, z) && Math.hypot(q.x - x, q.z - z) < .02; };
  const only = keep => { for (const e of [...I.enemies]) if (e !== keep) { I.clearAim(e); e.g.parent?.remove(e.g); I.enemies.splice(I.enemies.indexOf(e), 1); } };
  const rooms = tfRun.layout.rooms;
  for (let k = 0; k < rooms.length; k++) { if (!['fight', 'elite'].includes(rooms[k].type)) continue; tfRun.start(k); for (let i = 0; i < 30; i++) __pump();
    const spots = [], c = rooms[k].c; for (let i = 0; i < 4000 && spots.length < 4; i++) { const a = i * 2.4, d = (i * .37) % 11, x = c[0] + Math.sin(a) * d, z = c[1] + Math.cos(a) * d, q = { x, z }; if (!W.walkable(x, z)) continue; W.collide(q, .5); if (Math.hypot(q.x - x, q.z - z) < .35) continue;
      for (const [ux, uz] of [[1, 0], [0, 1]]) { const A = [x - ux * 2.8, z - uz * 2.8], B = [x + ux * 2.8, z + uz * 2.8]; if (free(...A) && free(...B) && spots.every(s => Math.hypot(s.x - x, s.z - z) > 1.5)) { spots.push({ x, z, A, B }); break; } } }
    for (const s of spots) for (const type of ['sailor', 'skeleton', 'crab', 'archer']) {
      only(null); P.x = s.A[0]; P.z = s.A[1]; I.G.moving = false; I.st.target = null; I.makeEnemy(type, ...s.B); const e = I.enemies.at(-1); let t = 0, ok = false;
      for (; t < 14 && !ok; t += 1 / 30) { only(e); P.x = s.A[0]; P.z = s.A[1]; I.st.target = null; __pump(); const d = Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z); ok = e.dead || (e.def.ranged ? I.arrows.length > 0 : d <= e.def.reach + .1); }
      for (const a of I.arrows) a.m.parent?.remove(a.m); I.arrows.length = 0; out.push([type, 'room' + k, s.x.toFixed(1) + ',' + s.z.toFixed(1), ok ? +t.toFixed(1) : 'STUCK']); } }
  return out; });
if (process.argv.includes('--all')) console.log(r.map(x => x.join(' ')).join('\n')); const bad = r.filter(x => x[3] === 'STUCK'); console.log(r.length, 'tries,', bad.length, 'stuck, slowest', Math.max(...r.map(x => +x[3] || 0)) + ' s'); console.log(bad.slice(0, 12).join(' | ')); console.log('errors', g.errs.filter(e => !/KHR|404|undefined\.$/.test(e)).slice(0, 3)); await g.close();
