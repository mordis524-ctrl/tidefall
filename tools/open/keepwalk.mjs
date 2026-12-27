// A hero walks the new Drowned Keep from the beach to the Captain's chest with the camera behind him, and everything about the camera is measured.
//   node tools/open/keepwalk.mjs <folder> [more switches]      real keys for running; the camera is turned the way a hand would (never faster than the stick, 165 degrees a second)
// STRONG=0 = no help in the fights. Fails when he gets stuck, leaves the floor, or the camera is inside a wall.
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = process.argv[2] || '/tmp/keepwalk', more = process.argv[3] ? ',' + process.argv[3] : ''; fs.mkdirSync(out, { recursive: true });
const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(0) + 's', G = await open(REPO, `?play&zone=drownedKeep&lvl=5&new=openKeep${more}&seed=11${process.env.QUERY || ''}`, { w: 960, h: 540 }), p = G.p, MOST = +(process.env.MOST || 500);
await G.load(300); console.log('loaded', T());
await p.evaluate(strong => {
  const O = tfOpen, L = tfRun.layout, by = L.by, w = globalThis.W = { log: [], frames: 0, inWall: 0, jumps: 0, near: 0, dist: 0, off: 0, stuck: 0, places: [], worst: 0, far: 0 };
  if (strong) { O.G.godMode = true; O.st.dmg *= 5; }
  const c = id => by[id].c, P = id => L.paths.find(q => q.id === id).def.pts;
  // where he goes, one spot after the other. A name = wait until that room is done
  w.way = [...P('shore'), c('toll'), 'toll', ...P('tollgate'), [-40, 84], ...P('steps'), [-36, 48.5], ...P('hall'), [5, 47], ...P('sluice'), [38, 29], 'lock', ...P('quay'), [6, 4], 'table', [-3.4, -11], ...P('arch'), [-10, -39], [-13.6, -44], ...P('gallery'), [-38, -46], 'ropes', ...P('tower'), [-68.6, -21.4], 'chest'];
  w.i = 0; w.t = 0; w.side = 0;
  w.tick = n => {
    const f = window.__pump; for (let k = 0; k < n; k++) {
      const a = { ...O.rig.out }, was = [O.P.x, O.P.z]; f(); const b = O.rig.out; if (!O.playing) continue; w.frames++;
      const eye = O.eye.position, s = O.solid(eye.x, eye.z); if (s > eye.y) { w.inWall++; if (w.inWall < 9) w.log.push(`eye in stone at ${eye.x.toFixed(1)},${eye.z.toFixed(1)} he ${was.map(v => v.toFixed(1))}`); }
      if (O.keep.hidden(eye, O.P.x, O.P.y + 1.3, O.P.z)) w.behind = (w.behind || 0) + 1;
      const moved = Math.hypot(O.P.x - was[0], O.P.z - was[1]); if (moved < 3) { const dd = Math.abs(b.dist - a.dist) / .0333; w.worst = Math.max(w.worst, dd); if (dd > 17) { w.jumps++; if (w.jumps < 25) w.log.push(`   camera ${a.dist.toFixed(1)} -> ${b.dist.toFixed(1)} at ${O.P.x.toFixed(1)},${O.P.z.toFixed(1)} yaw ${b.yaw.toFixed(0)} pitch ${b.pitch.toFixed(0)}`); } }
      w.dist += b.dist; if (b.dist < 3) w.near++; if (!O.game.walkable(O.P.x, O.P.z) && !O.jump.air) w.off++;
    }
  };
  w.think = dt => {
    const S = tfRun.info().S, q = w.way[w.i]; w.t += dt; if (q === undefined) return 'done'; const foes = O.foes(20).filter(e => !e.calm).sort((a, b) => a.g.position.distanceTo(O.P) - b.g.position.distanceTo(O.P)), foe = foes[0]; let aim = null, hit = false, stop = false;
    const next = () => { w.log.push(`${w.t.toFixed(0)}s ${typeof q === 'string' ? q + ' done' : 'at ' + q}`); w.i++; w.best = 1e9; };
    if (foe && (foe.g.position.distanceTo(O.P) < 7 || typeof q === 'string')) { const e = foe.g.position; aim = [e.x, e.z]; hit = e.distanceTo(O.P) < 4.5; stop = e.distanceTo(O.P) < 2.2; w.best = 1e9; }
    else if (q === 'chest') { const b = O.game.bossChest; if (b.waiting) aim = [b.spot.x, b.spot.z]; if (!b.waiting) next(); else if (Math.hypot(aim[0] - O.P.x, aim[1] - O.P.z) < 2.4) { O.hands.press('use'); w.opened = true; } }
    else if (typeof q === 'string') { if (S.st[by[q].i] === 'cleared') next(); else if (q === 'ropes') { const r = tfRun.director.rules.spots.ropes.filter(r => tfRun.director.rules.spots.wet.has(r.k) && !S.flags['rope:' + r.k])[0]; if (r) { aim = [r.x, r.z]; stop = Math.hypot(r.x - O.P.x, r.z - O.P.z) < .7; } } else stop = true; if (S.st[by[q].i] !== 'cleared' && S.st[by[q].i] !== 'active') { aim ??= c(q); stop = false; } }
    else { aim = q; if (Math.hypot(q[0] - O.P.x, q[1] - O.P.z) < 1.5) next(); }
    if (hit) O.hands.press('light'); else O.hands.release('light');
    if (aim) { const y = O.yawTo(aim[0], aim[1]), d = O.wrap(y - O.rig.yaw), most = 165 * dt; O.rig.turn(Math.max(-most, Math.min(most, d)), 0); stop ||= Math.abs(d) > 100; }
    // no headway: a step to the side, like anybody would
    const at = [O.P.x, O.P.z]; w.still = w.last && Math.hypot(at[0] - w.last[0], at[1] - w.last[1]) < .08 && !stop && !hit ? (w.still || 0) + dt : Math.max(0, (w.still || 0) - dt * .5); w.last = at;
    if (w.still > 1.2 && !(w.side > 0)) { w.stuck++; w.side = .7; w.dir = w.dir === 'KeyA' ? 'KeyD' : 'KeyA'; w.still = 0; w.log.push(`no headway at ${at.map(v => v.toFixed(1))} on the way to ${q}`); } w.side = Math.max(0, w.side - dt);
    return { w: !!aim && !stop, side: w.side > 0 ? w.dir : null, boss: O.game.bossScene.active };
  };
}, process.env.STRONG !== '0');
let keys = {}; const key = async (k, on) => { if (!!keys[k] !== on) { keys[k] = on; await p.keyboard[on ? 'down' : 'up'](k); } };
let done = false, told = 0; const N = 5, dt = N * .0333;
for (let t = 0; t < MOST; t += dt) { const r = await p.evaluate(([n, dt]) => { window.__draw = false; W.tick(n); return W.think(dt); }, [N, dt]); if (r === 'done') { done = true; break; } await key('KeyW', r.w); await key('KeyA', r.side === 'KeyA'); await key('KeyD', r.side === 'KeyD'); if (r.boss) await p.evaluate(() => tfScene.skip());
  if (t - told > 25) { told = t; console.log(T(), 'game', t.toFixed(0) + 's', await p.evaluate(() => `${W.way[W.i]} at ${tfOpen.P.x.toFixed(1)},${tfOpen.P.z.toFixed(1)} enemies ${tfOpen.enemies.length} hp ${tfOpen.st.hp | 0}`)); if (process.env.SHOTS) { await G.step(1, true); await p.screenshot({ path: path.join(out, `w${String(t | 0).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 80 }); } } }
const w = await p.evaluate(() => { const { log, frames, inWall, behind = 0, jumps, near, dist, off, stuck, worst, opened } = W; return { log, frames, inWall, behind, jumps, near, mean: dist / frames, off, stuck, worst, opened }; });
console.log(w.log.join('\n')); delete w.log; console.log(JSON.stringify(w)); const errs = [...new Set(G.errs)].filter(e => !/value of undefined/.test(e)); console.log(errs.slice(0, 10).join('\n') || 'no errors');
await G.step(1, true); await p.screenshot({ path: path.join(out, 'end.jpg'), type: 'jpeg' }); await G.close();
const ok = done && !w.inWall && !w.off && !errs.length; console.log(ok ? 'OK: from the beach to the chest' : 'NOT OK'); process.exit(ok ? 0 : 1);
