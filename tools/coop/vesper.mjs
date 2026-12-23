// CO-OP CHECK, VESPERLOCK: every move, his thresholds and his own wall on two screens. He borrows the dungeon's boss room for it.
//   node tools/coop/vesper.mjs --boss vesperlock [--shots dir]
import fs from 'node:fs'; import { openDuo, server } from './run.mjs';
const i = process.argv.indexOf('--shots'), dir = i > 0 ? process.argv[i + 1] : null; if (dir) fs.mkdirSync(dir, { recursive: true });
const d = await openDuo({ seed: 123, lag: 60, jitter: 30, w: dir ? 800 : 480, h: dir ? 450 : 270 }), P = d.page; let bad = 0, n = 0;
const ok = (name, yes, more = '') => { if (!yes) bad++; console.log((yes ? 'ok    ' : 'WRONG ') + name, yes ? '' : JSON.stringify(more)); };
const shot = async name => { if (!dir) return; await P.evaluate(async () => { for (const f of [F.host, F.guest]) f.__draw = true; await run(.07, { bots: false }); for (const f of [F.host, F.guest]) f.__draw = false; }); await P.screenshot({ path: `${dir}/${n++}_${name}.jpg`, type: 'jpeg', quality: 85 }); };
await P.evaluate(async () => {
  localStorage.setItem('tf_drops', '[]'); F.host.duo.I.coopRestart(5);
  window.go = s => run(s, { bots: false }); window.BR = () => [F.host, F.guest].map(f => f.duo.I.BRAINS.vesperlock);
  window.put = (f, x, z) => { const I = f.duo.I; I.st.hp = I.st.maxHp; I.st.invuln = 0; I.st.dodge = null; I.player.position.set(x, 0, z); I.G.moving = false; };
  window.look = () => BR().map((b, i) => { const e = b.boss, h = b.hazards(); return { boss: !!e, phase: e?.phase, stun: +(e?.stun || 0).toFixed(1), exposed: +(e?.exposed || 0).toFixed(1), x: +e?.g.position.x.toFixed(1), z: +e?.g.position.z.toFixed(1), prints: h.prints.map(p => [p.id, p.x, p.z, p.ang, h.right(p)]), walls: h.walls.length, type: [F.host, F.guest][i].duo.I.G.boss?.type }; });
  await go(4); });
let a = await P.evaluate(() => look()); ok('he stands in both worlds', a.every(b => b.boss && b.type === 'vesperlock'), a); await shot('start');
const r = await P.evaluate(async () => { const out = {}, B = BR(); B[0].test.setAi(false); await go(2); for (const f of [F.host, F.guest]) { f.duo.I.st.regen = 0; f.duo.I.st.maxHp = f.duo.I.st.hp = 1e5; }
  for (const kind of ['melee', 'Q', 'W', 'E', 'R']) { if (kind === 'E') { B[0].test.setPhase(2); await go(1); } const e = B[0].boss, at = e.g.position; put(F.host, at.x + 6, at.z + 6); put(F.guest, at.x - .4, at.z + 2.6); await go(.3); put(F.host, at.x + 6, at.z + 6); put(F.guest, at.x - .4, at.z + 2.6);
    const hurt = [0, 0]; e.prey = true;   // he goes for the friend
    B[0].test.fire(kind); let act = false, gap = 0; await run(kind === 'R' ? 5 : 3.2, { bots: false, every: () => { const g = B[1].boss; if (g?.act || B[1].hazards().fans.length + B[1].hazards().lanes.length + B[1].hazards().drops.length + B[1].hazards().walls.length) act = true; if (g && e) gap = Math.max(gap, Math.hypot(g.g.position.x - at.x, g.g.position.z - at.z)); [F.host, F.guest].forEach((f, i) => { if (f.duo.I.st.hp < f.duo.I.st.maxHp - 1) hurt[i] = 1; }); return false; } }); out[kind] = { act, hurt, gap: +gap.toFixed(1) }; await go(.8); }
  return out; });
for (const k in r) ok(`${k}: the friend sees it, and is hit by it where it lands on them`, r[k].act && r[k].hurt.some(Boolean) && (k === 'E' || r[k].hurt[1] || k === 'R'), r[k]);
// a threshold: the GUEST crosses it, both see the same arrow
a = await P.evaluate(async () => { const B = BR(), e = B[0].boss.g.position; put(F.host, e.x, e.z + 7); await go(.3); B[0].test.yourDoor(false); await go(.5); const p = B[0].hazards().prints.at(-1); put(F.host, e.x + 8, e.z + 4); const ux = e.x - p.x, uz = e.z - p.z, L = Math.hypot(ux, uz);
  for (let k = -2.4; k <= 2.4; k += .2) { put(F.guest, p.x + ux / L * k, p.z + uz / L * k); await go(.07); } await go(.5); return { look: look(), id: p.id }; });
const pr = a.look.map(l => l.prints.find(p => p[0] === a.id)); ok('the friend crosses a threshold: the same door stands up for both, arrow on him', pr.every(p => p && p[4]) && pr[0][3] === pr[1][3], a); await shot('door');
// the trick, on both screens
a = await P.evaluate(async () => { const B = BR(); B[0].test.setPhase(3); await go(.6); for (const f of [F.host, F.guest]) put(f, B[0].boss.g.position.x + 9, B[0].boss.g.position.z + 2); await go(.3); const e = B[0].boss.g.position; put(F.host, e.x, e.z + 8); put(F.guest, e.x + .8, e.z + 8); await go(.4); B[0].test.fire('trick'); const seen = [0, 0]; await run(7, { bots: false, every: () => { B.forEach((b, i) => { seen[i] = Math.max(seen[i], b.boss?.exposed || 0); }); return seen.every(s => s > 3); } }); return { seen, look: look() }; });
ok('his own wall comes back: he is on his knees on both screens', a.seen.every(s => s > 3), a); await shot('kneel');
a = await P.evaluate(async () => { BR()[0].test.setAi(true); for (const f of [F.host, F.guest]) f.duo.I.st.hp = f.duo.I.st.maxHp; F.host.duo.I.damageEnemy(F.host.duo.I.G.boss, 1e8, null, 0, 0, true); await go(6); return [F.host, F.guest].map(f => ({ beaten: f.duo.I.G.bossBeaten, boss: !!f.duo.I.G.boss, left: f.duo.I.BRAINS.vesperlock.hazards().prints.length })); });
ok('he falls for both and nothing of his stays behind', a.every(b => b.beaten && !b.boss && !b.left), a);
console.log(d.errors.length ? 'ERRORS\n' + [...new Set(d.errors)].join('\n') : 'no page errors'); console.log(bad ? bad + ' wrong' : 'all good'); await d.close(); server.close();
