// CO-OP BOSS SCENES CHECK: the door, the entrance, the fight and the death scene on two screens.
//   node tools/coop/scenes.mjs [--zone iceCaverns] [--boss tollkeeper] [--shots dir]
import fs from 'node:fs'; import { openDuo, server } from './run.mjs'; import { ACTS } from '../../js/data/bossEntrances.js';
const who = process.argv.includes('--boss') ? process.argv[process.argv.indexOf('--boss') + 1] : '', last = ACTS[who]?.die || 0;
const i = process.argv.indexOf('--shots'), dir = i > 0 ? process.argv[i + 1] : null; if (dir) fs.mkdirSync(dir, { recursive: true });
const d = await openDuo({ seed: 123, extra: '&new=bossDoor', lag: 60, jitter: 30, w: dir ? 800 : 480, h: dir ? 450 : 270 }), P = d.page; let bad = 0, n = 0;
const ok = (name, yes, more = '') => { if (!yes) bad++; console.log((yes ? 'ok    ' : 'WRONG ') + name, yes ? '' : JSON.stringify(more)); };
const shot = async name => { if (!dir) return; await P.evaluate(async () => { for (const f of [F.host, F.guest]) f.__draw = true; await run(.07, { bots: false, scenes: true }); for (const f of [F.host, F.guest]) f.__draw = false; }); await P.screenshot({ path: `${dir}/${n++}_${name}.jpg`, type: 'jpeg', quality: 85 }); };
await P.evaluate(() => { localStorage.setItem('tf_drops', '[]'); window.look = () => Object.fromEntries(Object.entries(F).map(([k, f]) => { const I = f.duo.I, b = I.G.boss, s = f.tfScene.scenes; return [k, { kind: s.kind, t: s.time && +s.time.toFixed(2), first: s.cur?.first, room: f.tfRun.info().cur, boss: b && { hp: Math.round(b.hp), max: b.max, entering: !!b.entering, dying: !!b.dying, phase: b.phase, act: b.act?.kind, x: +b.g.position.x.toFixed(1), z: +b.g.position.z.toFixed(1) }, hp: I.st.hp, dead: I.st.dead, beaten: I.G.bossBeaten }]; })); window.go = async (s, o = {}) => { await run(s, { bots: false, scenes: true, ...o }); return look(); }; });
const go = (s, o) => P.evaluate(([s, o]) => go(s, o), [s, o]);
await P.evaluate(() => F.host.duo.I.coopRestart(5)); let a = await go(.8); await shot('door');
ok('both have their hands on the door', a.host.kind === 'door' && a.guest.kind === 'door' && Math.abs(a.host.t - a.guest.t) < .7, a);
a = await go(2.6); await shot('entrance'); ok('both see him arrive, at the same moment', a.host.kind === 'enter' && a.guest.kind === 'enter' && Math.abs(a.host.t - a.guest.t) < .5, a);
await go(1.2); await shot('name');
// one skips, the other keeps watching: he waits
a = await P.evaluate(async () => { F.host.tfScene.skip(true); return go(.2); }); ok('the host skips: his boss still waits for the friend', !a.host.kind && a.guest.kind === 'enter' && a.host.boss.entering, a);
a = await go(10); ok('then the fight starts for both', !a.guest.kind && !a.host.boss.entering && !a.guest.boss.entering, a);
// every move on both screens: the guest's browser hurts its own hero, and the host's never does it for them
const r = await P.evaluate(async () => { const out = {}; const B = [F.host, F.guest].map(f => f.duo.I.BRAINS[f.duo.I.G.boss.type]); B[0].test.setAi(false); await go(3);
  for (const f of [F.host, F.guest]) { f.duo.I.st.regen = 0; f.duo.I.st.maxHp = f.duo.I.st.hp = 1e5; }
  for (const kind of ['melee', 'Q', 'W', 'E', 'R', 'charge']) { if (kind === 'charge' && F.host.duo.I.G.boss.type !== 'iceTroll') continue;
    if (kind === 'E') { B[0].test.setPhase(2); await go(1); } const at = F.host.duo.I.G.boss.g.position; for (const f of [F.host, F.guest]) { const I = f.duo.I; I.st.hp = I.st.maxHp; I.st.invuln = 0; I.player.position.set(at.x + (f === F.host ? 5 : -.6), 0, at.z + (f === F.host ? 5 : 2.6)); I.G.moving = false; }
    if (kind === 'Q' && F.host.duo.I.G.boss.type === 'lighthouseCrab') { F.host.duo.I.player.position.set(at.x, 0, at.z + 3); await run(.6, { bots: false, scenes: true }); }   /* his grab is for one spot: both stand there, and the host knows where the friend stands */ F.host.duo.I.G.boss.prey = true; B[0].test.fire(kind); const seen = new Set(); let hurt = false; const T = kind === 'R' ? 8.5 : kind === 'W' ? 7.5 : 4.5; await run(T, { bots: false, scenes: true, every: () => { const g = F.guest.duo.I; if (g.G.boss?.act) seen.add('act'); if (g.st.hp < g.st.maxHp - 1) { hurt = true; g.st.hp = g.st.maxHp; }   /* light burns a share of the bar: nobody may die here */ return false; } }); if (F.host.duo.I.G.boss.heat) F.host.duo.I.G.boss.heat = 0; out[kind] = { act: seen.size > 0, hurt }; F.guest.duo.I.st.frozen = 0; F.host.duo.I.G.boss.stun = 0; }
  return out; });
for (const k in r) ok(`${k}: the friend sees it` + (k === 'E' ? '' : ' and can be hit by it'), r[k].act && (k === 'E' || r[k].hurt), r[k]);
await shot('fight');
a = await P.evaluate(async () => { for (const f of [F.host, F.guest]) { f.duo.I.st.hp = f.duo.I.st.maxHp; } F.host.duo.I.damageEnemy(F.host.duo.I.G.boss, 1e7, null, 0, 0, true); return go(1.4); }); await shot('death'); ok('his death scene plays for both', a.host.kind === 'die' && a.guest.kind === 'die', a);
a = await P.evaluate(async () => { F.host.tfScene.skip(true); return go(.5); }); ok('the host skips it and has won; the friend still watches', a.host.beaten && !a.guest.beaten && a.guest.kind === 'die', a);
a = await go(Math.max(4.6, last - 1.3)); ok('then the friend has won too', a.guest.beaten && !a.guest.kind, a);
await go(3); a = await P.evaluate(() => [F.host.duo.I.bossChest.waiting, F.guest.duo.I.bossChest.waiting]); ok('a chest for each of them', a.every(Boolean), a);
console.log(d.errors.length ? 'ERRORS\n' + [...new Set(d.errors)].join('\n') : 'no page errors'); console.log(bad ? bad + ' wrong' : 'all good'); await d.close(); server.close();
