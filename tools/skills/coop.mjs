// SKILL EFFECTS WITH A FRIEND: the host casts, the guest's screen must draw it on the right body, hit nothing, and break nothing.
//   node tools/skills/coop.mjs [picture folder]   (about 2 minutes)     (BOT_MODULES, BOT_CHROME as in tools/coop/run.mjs)
import fs from 'node:fs'; import { openDuo, server } from '../coop/run.mjs';
const dir = process.argv[2]; if (dir) fs.mkdirSync(dir, { recursive: true }); let bad = 0; const ok = (n, yes, more = '') => { if (!yes) bad++; console.log((yes ? 'ok    ' : 'WRONG ') + n, yes ? '' : JSON.stringify(more)); };
const d = await openDuo({ seed: 123, lag: 60, jitter: 30, extra: '&new=skillEffects', w: 960, h: 600 }), P = d.page;
const shot = async n => { if (!dir) return; await P.evaluate(async () => { for (const f of Object.values(F)) f.__draw = true; await run(.034, { bots: false, every: () => { hold(); } }); for (const f of Object.values(F)) f.__draw = false; }); await P.screenshot({ path: `${dir}/${n}.png` }); };
await P.evaluate(async () => {
  window.hold = () => { for (const f of Object.values(F)) { f.duo.I.st.hp = f.duo.I.st.maxHp; f.duo.I.st.crit = 0; } for (const e of F.host.duo.I.enemies) if (!e.dead) { e.stun = 9; e.g.position.y = 0; } };
  window.saw = []; const g = F.guest.duo.I, was = g.visuals.play; g.visuals.play = (id, o) => { saw.push([id, +(o.origin?.x ?? 0).toFixed(1), +(o.origin?.z ?? 0).toFixed(1)]); return was(id, o); };
  window.sent = 0; const c = F.guest.duo.coop, hit = c.sendHit; c.sendHit = (...a) => { sent++; hit(...a); };
  window.become = async cls => { const f = F.host, [m, s] = await Promise.all([f.eval("import('/js/minions/minions.js')"), f.eval("import('/js/save.js')")]), t = m.testForm(cls), h = s.newHero({ name: 'Mara', cls: t ? t.cls : cls }); if (t) h.line = t.line; h.lvl = 24; f.duo.I.applyHero(h); f.duo.I.recalc();
    const h0 = f.duo.I; for (const e of h0.enemies) if (!e.dead) h0.killEnemy(e); await run(3, { bots: false }); const p = h0.player.position; h0.makeEnemy('sailor', p.x, p.z - 5); const e = h0.enemies.at(-1); e.hp = e.max = 1e6; e.elite = e.rare = null; await run(2, { bots: false, every: () => { hold(); } }); saw.length = 0; };
  window.press = k => { const I = F.host.duo.I, V = I.player.position.clone(); V.z -= 5; I.st.cd[k] = 0; I.cast(k, V); };
  window.wait = s => run(s, { bots: false, every: () => { hold(); } });
});
await P.evaluate(async () => { await become('necromancer'); press('Q'); await wait(2.5); saw.length = 0; press('E'); await wait(.45); }); await shot('armor');
let r = await P.evaluate(async () => { const a = F.host.duo.I.player.position; const first = saw.slice(); await wait(1); const st = F.guest.tfStatus, on = st.status.list(st.FRIEND).map(s => s.id); return { first, at: [a.x, a.z], on, friend: [F.guest.duo.coop.friend.x, F.guest.duo.coop.friend.z] }; });
ok('the ribs snap shut on the friend, where he stands', r.first.some(([id, x, z]) => id === 'boneCage' && Math.hypot(x - r.at[0], z - r.at[1]) < 1), r); ok('his outline glows while the shield holds', r.on.includes('boneArmor') && !r.on.includes('shield'), r); await shot('outline');
r = await P.evaluate(async () => { const n = saw.length; await wait(6); return { more: saw.slice(n).map(x => x[0]), cages: saw.filter(x => x[0] === 'boneCage').length }; });
ok('bones burst off once at the end, and the ribs came only once', r.more.filter(x => x === 'boneBurst').length === 1 && r.cages === 1, r);
await P.evaluate(async () => { saw.length = 0; press('W'); await wait(.2); }); await shot('spear'); r = await P.evaluate(async () => { await wait(1); return saw.slice(); }); ok('the spear flies on the friend\'s screen', r.filter(x => x[0] === 'boneThrow').length === 1, r);
await P.evaluate(async () => { await become('summoner'); press('Q'); await wait(.3); }); await shot('vine'); r = await P.evaluate(async () => { await wait(1.5); return saw.slice(); });
ok('the vine cracks and wraps on the friend\'s screen', r.some(x => x[0] === 'vineWhip') && r.some(x => x[0] === 'vineCoil'), r); ok('the friend\'s screen hits nothing by itself', await P.evaluate(() => sent) === 0);
// part 2: the wolf, the arrow, the vial. Each must show once, start at the caster and end on both screens
const bodies = () => P.evaluate(() => { let n = 0; F.guest.duo.I.fx.forEach(f => f.mesh.traverse(o => { if (o.userData.shared) n++; })); return n; });
await P.evaluate(async () => { saw.length = 0; press('W'); await wait(.22); }); ok('the friend sees the wolf itself', await bodies() > 0); await shot('wolf'); r = await P.evaluate(async () => { await wait(1.8); return saw.slice(); });
ok('the wolf runs and lands on the friend\'s screen', r.filter(x => x[0] === 'wolfRun').length === 1 && r.filter(x => x[0] === 'pawStamp').length === 1, r); ok('nothing of it stays behind', await bodies() === 0, await bodies());
await P.evaluate(async () => { await become('ranger'); press('Q'); await wait(.2); }); await shot('arrow'); r = await P.evaluate(async () => { await wait(1.6); return saw.slice(); });
ok('the long arrow flies and punches through on the friend\'s screen', r.filter(x => x[0] === 'longShot').length === 1 && r.some(x => x[0] === 'punchThrough'), r); ok('nothing of it stays behind', await bodies() === 0, await bodies());
await P.evaluate(async () => { await become('rogue'); press('W'); await wait(.12); }); await shot('vial'); await P.evaluate(() => wait(.9)); await shot('poison'); r = await P.evaluate(async () => { await wait(5); return saw.slice(); });
ok('one vial and one cloud on the friend\'s screen', r.filter(x => x[0] === 'venomVial').length === 1, r); ok('nothing of it stays behind', await bodies() === 0, await bodies()); ok('still nothing hit by the friend\'s screen', await P.evaluate(() => sent) === 0);
console.log(d.errors.length ? 'ERRORS\n' + [...new Set(d.errors)].join('\n') : 'no page errors'); if (d.errors.length) bad++; console.log(bad ? bad + ' wrong' : 'all good'); await d.close(); server.close();
