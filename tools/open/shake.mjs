// Do bodies shake? Measures every creature's BODY from frame to frame, not its place.  THREE_DIR=<node_modules/three> node tools/open/shake.mjs <crab | vale> [minutes to play first, 0] [seconds to measure, 40]
//   crab = the small ones of the crab fight on Nolan's island · vale = Halfstorm's animals (CAMPS=ids,comma)
// He runs to and fro in front of them and can't die, so they start and stop all the time: that is when a wrong clock shows. Per kind and state:
//   turn = the most the body tilted in one frame (degrees) · up = the most it went up or down in one frame (cm) · jumps = frames in which the tilt's speed changed by more than 4 degrees at once · leg = the most a bone turned in one frame, against the body · twitch = he turned left and right again from one frame to the next
import { open } from '../speed/harness.mjs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = process.env.REPO || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [, , what = 'crab', minutes = 0, seconds = 40] = process.argv, FPS = +(process.env.FPS || 60);
const Q = what === 'crab' ? '?play&zone=homeIsland&lvl=1&evershore&new=rockCrab' : '?play&zone=newBellwake&lvl=4&new=evershore&noarrival&spot=meadow';
const G = await open(REPO, Q + (process.env.MORE || ''), { w: 480, h: 270, seed: +(process.env.SEED || 1) }), p = G.p; p.setDefaultTimeout(3e6); try { await G.load(600); } catch (e) { console.log(String(e).slice(0, 900)); await G.close(); process.exit(1); }
await p.evaluate(ms => { window.__draw = false; window.__ms = ms; window.keep = () => { const s = tfLand.st; s.hp = s.maxHp; s.invuln = 1; }; }, 1000 / FPS);
const go = (sec, log) => p.evaluate(([sec, log, crab, fps]) => {
  const P = tfLand.player.position, was = new Map(), out = {}, home = window.__home, bad = []; let bones = new Map();
  for (let i = 0; i < sec * fps; i++) {
    keep(); const a = i / fps, k = Math.sin(a * .55) + .35 * Math.sin(a * 1.9), x = home[0] + k * home[2], z = home[1] + Math.cos(a * .4) * home[3]; const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz), s = Math.min(d, 5.4 / fps); if (d > .02 && Math.floor(a / 2.5) % 3) { const X = P.x + dx / d * s, Z = P.z + dz / d * s; if (tfLand.H.walk(X, Z, null, { x: P.x, z: P.z })) { P.x = X; P.z = Z; } }
    __pump(__ms); if (!log) continue;
    for (const [e, f] of tfLand.foes.live) { if (e.dead || e.gone || !f.B?.man || !e.g.visible || Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z) > 34) { was.delete(e); continue; }
      const m = f.B.man, D = 57.2958; let list = bones.get(e); if (!list) { list = []; m.traverse(o => { if (o.isBone) list.push(o); }); bones.set(e, list); }
      const now = { x: m.rotation.x * D, z: m.rotation.z * D, y: m.position.y * 100, s: f.state, r: e.g.rotation.y * D, q: list.map(o => o.quaternion.clone()) }, w = was.get(e); was.set(e, now); if (!w) continue; now.dx = now.x - w.x; now.dz = now.z - w.z; now.dy = now.y - w.y; now.dr = ((now.r - w.r + 540) % 360 + 360) % 360 - 180; if (w.s !== f.state) { now.cut = true; }
      const id = e.type + ' ' + (f.state === 'walk' && f.v < .05 ? 'stands' : f.state), r = out[id] ??= { n: 0, turn: 0, up: 0, jumps: 0, leg: 0, twitch: 0 }; r.n++; const t = Math.max(Math.abs(now.dx), Math.abs(now.dz)); r.turn = Math.max(r.turn, t); r.up = Math.max(r.up, Math.abs(now.dy));
      let leg = 0; now.q.forEach((q, j) => { leg = Math.max(leg, q.angleTo(w.q[j]) * D); }); r.leg = Math.max(r.leg, leg); (r.legs ??= []).push(leg); if (w.dx != null && Math.max(Math.abs(now.dx - w.dx), Math.abs(now.dz - w.dz)) > 4) r.jumps++; if (w.dr != null && now.dr * w.dr < 0 && Math.min(Math.abs(now.dr), Math.abs(w.dr)) > .6) r.twitch++;
    }
  }
  for (const r of Object.values(out)) { r.legs.sort((a, b) => a - b); r.leg99 = +r.legs[Math.floor(r.legs.length * .99)].toFixed(1); delete r.legs; for (const k of ['turn', 'up', 'leg']) r[k] = +r[k].toFixed(1); } return out;
}, [sec, log, what === 'crab', FPS]);
const show = (name, o) => { console.log('== ' + name); for (const [k, r] of Object.entries(o).sort()) console.log(k.padEnd(22), JSON.stringify(r)); };
if (what === 'crab') {
  await p.evaluate(() => { for (let i = 0; i < 90; i++) __pump(); }); await p.evaluate(crabAt => { window.__home = crabAt; tfLand.go(crabAt[0] - 1, crabAt[1]); for (let i = 0; i < 60; i++) { keep(); __pump(); } }, (process.env.AT || '13,9,6,4').split(',').map(Number));
  if (+minutes) { await go(minutes * 60, false); console.log('played', minutes, 'minutes'); } show(minutes + ' minutes in', await go(+seconds, true)); console.log(JSON.stringify(await p.evaluate(() => ({ at: tfCrab.at, foes: tfCrab.foes.length, wave: tfCrab.wave }))));
} else {
  const { CAMPS } = await p.evaluate(async () => { const m = await import('/js/data/land/newvale/camps.js'); return { CAMPS: m.CAMPS.map(c => ({ id: c.id, at: c.at, who: c.who || c.foes || c.pack })) }; }); const ids = (process.env.CAMPS || '').split(',').filter(Boolean); if (!ids.length) { console.log(JSON.stringify(CAMPS).slice(0, 3000)); }
  for (const [n, id] of ids.entries()) { const c = CAMPS.find(q => q.id === id); await p.evaluate(at => { window.__home = [at[0], at[1], 7, 7]; tfLand.go(at[0] + 2, at[1] + 9); tfLand.camps.reset(); for (let i = 0; i < 90; i++) { keep(); __pump(); } }, c.at); for (let i = 0; i < 40; i++) { await p.waitForTimeout(150); await p.evaluate(() => { for (let i = 0; i < 6; i++) { keep(); __pump(); } }); } if (!n && +minutes) { await go(minutes * 60, false); } await p.evaluate(async at => { const { rouse } = await import('/js/peace/peace.js'); for (const [e] of tfLand.foes.live) if (e.calm && Math.hypot(e.g.position.x - at[0], e.g.position.z - at[1]) < 20) rouse(e); }, c.at); show(id, await go(+seconds, true)); }
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined|parallel_shader|accounts\.google/.test(e)).slice(0, 6).join('\n') || 'no errors'); await G.close();
