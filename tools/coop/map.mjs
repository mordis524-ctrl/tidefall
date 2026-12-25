// CO-OP IN A DUNGEON MAP: two copies of the game play a whole map together, on a fast clock with a delay between them. On the way the friend
// leaves and comes back, both die once, and every second both must agree on rooms, ways, tide, secrets and chests.
//   node tools/coop/map.mjs [--seed 11] [--from 0] [--limit 1500] [--new bossDoor] [--last captain] [--zone emberDepths --strong] [--plain]     (--plain = no trouble on purpose)
// Needs BOT_MODULES and BOT_CHROME like tools/coop/run.mjs.
import { openDuo, server } from './run.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, seed = +arg('seed', 11);
const LAST = arg('last') ? arg('last') !== 'none' : arg('zone', 'drownedKeep') === 'drownedKeep';   // somebody lives behind the last door: the map ends with him
const WHERE = { emberDepths: ['rejects', 'molds', 'drop'], iceCaverns: ['wide', 'slope', 'slope'] }[arg('zone', '')] || ['drying', 'lock', 'ropes'];   // where the friend leaves, where both fall, where the friend falls
const DEMO = process.argv.includes('--demo');   // the new Keep as the demo has it: real heroes, their place cards, the closing page
const d = await openDuo({ seed, lag: 60, jitter: 30, w: 320, h: 200, ...(DEMO ? { guestExtra: '&cls=mage' } : {}), hostExtra: DEMO ? '&cls=warrior' : process.argv.includes('--strong') ? '&strong' : '', extra: (DEMO ? '&demo' : '&map=new') + (arg('new') ? '&new=' + arg('new') : '') + (arg('last') ? '&last=' + arg('last') : '') }), t0 = Date.now(); let bad = 0;
const ok = (name, yes, more) => { if (!yes) bad++; console.log((yes ? 'ok    ' : 'WRONG ') + name, more === undefined ? '' : JSON.stringify(more)); };
if (process.argv.includes('--talk')) d.page.on('console', m => { if (m.text().startsWith('MAP')) console.log(m.text()); });
const r = await d.page.evaluate(async ({ from, limit, plain, seed, last, where }) => {
  let q = seed * 7919 >>> 0; const rnd = () => { q = (q + 0x6D2B79F5) | 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ready = async f => { f.eval("import('/tools/coop/mapDuo.js').then(m=>window.md=m)"); while (!f.md) await new Promise(r => setTimeout(r, 50)); f.Math.random = rnd; f.md.start({ secrets: true }); };
  await ready(F.host); await ready(F.guest); const src = document.querySelectorAll('iframe')[1].src;
  const out = { apart: [], notes: [], rejoin: null, wipe: null, fellAt: null }, same = () => { const a = { ...F.host.md.state().S }, b = { ...F.guest.md.state().S }; return JSON.stringify(a) === JSON.stringify(b); };
  const step = async (s, o = {}) => run(s, { bots: false, scenes: true, ...o });
  window.play = async (seconds, until) => { let off = 0, n = 0; return step(seconds, { every: (A, B, t) => {
    for (const f of [F.host, F.guest]) if (f.md) f.md.tick(1 / 30); if (n % 900 === 0) console.log('MAP', Math.round(limit - left + t), 's', JSON.stringify([F.host, F.guest].map(f => { const { S, ...o } = f.md.state(); return o; })), F.host.md.state().S.st.join());
    if (++n % 30 === 0) { if (!same()) { if (++off === 3) out.apart.push([Math.round(t), JSON.stringify(F.host.md.state().S), JSON.stringify(F.guest.md.state().S)]); } else off = 0; }
    return until(F.host.md, F.guest.md); } }); };
  if (from) { F.host.md.I.coopRestart(from); await step(1); }
  const L = F.host.tfRun.layout, st = id => F.host.md.state().S.st[L.by[id].i], won = () => last ? F.host.md.state().beaten && F.guest.md.state().beaten : !!F.host.md.state().S.flags.home && !!F.guest.md.state().S.flags.home; let left = limit; const go = async until => { const t = await play(left, (a, b) => won() || until(a, b)); left -= t; return t; };
  if (!plain) {
    // 1. the friend closes the page in the middle of the map, and comes back a moment later with the same code
    await go(() => st(where[0]) !== 'ahead'); const before = F.guest.md.state(); document.querySelectorAll('iframe')[1].src = 'about:blank'; await new Promise(r => setTimeout(r, 300));
    const hostOnly = async (s, until) => { for (let t = 0; t < s; t += 1 / 30) { F.host.md.tick(1 / 30); F.host.__v.step(1 / 30); await new Promise(r => setTimeout(r, 0)); if (until?.()) return true; } };
    await hostOnly(10); out.alone = { friend: !!F.host.md.coop.friend, room: F.host.md.state().side }; F.host.md.start({ secrets: true, idle: true });
    const fr = document.querySelectorAll('iframe')[1]; fr.src = src; F.guest = fr.contentWindow; const w0 = Date.now(); while (!(F.guest.tfCoop?.on && F.guest.tfRun && !F.guest.document.getElementById('load') && F.guest.document.body)) { F.host.__v.step(1 / 60); await new Promise(r => setTimeout(r, 16)); if (Date.now() - w0 > 200000) { out.notes.push('the friend never came back: ' + F.guest.document.body?.innerText.slice(0, 200)); return out; } }
    F.guest.eval("import('/tools/coop/duo.js').then(m=>window.duo=m)"); while (!F.guest.duo) await new Promise(r => setTimeout(r, 50)); await ready(F.guest); F.guest.__v.go(); await new Promise(r => setTimeout(r, 200)); await step(4);
    const a = F.host.md.state(), b = F.guest.md.state(); out.rejoin = { live: F.guest.md.coop.live, same: same(), near: Math.hypot(a.x - b.x, a.z - b.z) < 4, at: [a.x, a.z, b.x, b.z, a.side, b.side], lvl: [before.lvl, b.lvl], gold: [before.gold, b.gold], S: same() ? 0 : [a.S, b.S], foes: [a.foes, b.foes] }; F.host.md.start({ secrets: true });
    // 2. both go down in the Lock: back at its door, what was opened stays open
    await go(() => st(where[1]) === 'active' && F.host.md.state().foes > 2); { const open = Object.keys(F.host.md.state().S.open).join(); for (const f of [F.host, F.guest]) { const I = f.md.I; I.st.invuln = 0; I.st.hp = 1; I.st.dodge = I.st.jump = null; I.hurtPlayer(9999); } const down = [F.host, F.guest].map(f => f.md.state().dead);
      await step(5); const a = F.host.md.state(), b = F.guest.md.state(); out.wipe = { down, up: !a.dead && !b.dead, hp: [a.hp, b.hp], at: [a.x, a.z, b.x, b.z], lock: a.S.st[L.by[where[1]].i], same: same(), foes: [a.foes, b.foes], open: open === Object.keys(a.S.open).join() }; }
    // 3. the friend falls alone in the Ropes room and is raised
    await go(() => st(where[2]) === 'active' && F.host.md.state().foes > 2); { const I = F.guest.md.I; I.st.invuln = 0; I.st.dodge = I.st.jump = null; I.hurtPlayer(9999); await step(.3); const t = await play(40, (a, b) => !b.state().dead); out.raised = { t: +t.toFixed(1), up: !F.guest.md.state().dead }; }
  }
  await go(() => false); await step(3); const a = F.host.md.state(), b = F.guest.md.state(); out.won = won(); out.t = Math.round(limit - left); out.end = [a, b].map(({ S, ...o }) => o); out.S = a.S; out.same = same(); for (let i = 0; i < 15 && !out.same; i++) { await step(.1); out.same = same(); }   /* a message may be on its way */ out.logs = [F.host.md.log, F.guest.md.log]; out.portal = [F.host, F.guest].map(f => f.document.querySelector('.coCard h2')?.textContent); return out;
}, { from: +arg('from', 0), limit: +arg('limit', 1500), plain: process.argv.includes('--plain'), seed, last: LAST, where: WHERE });
for (const n of r.notes) ok(n, false); if (r.rejoin) { ok('the host plays on alone', !r.alone.friend, r.alone); ok('the friend is back: same rooms, same place, own level', r.rejoin.live && r.rejoin.same && r.rejoin.near && r.rejoin.lvl[1] >= r.rejoin.lvl[0], r.rejoin); }
if (r.wipe) ok('both fell and stand at the door of that room again', r.wipe.down.every(Boolean) && r.wipe.up && r.wipe.lock === 'ahead' && r.wipe.same && r.wipe.open, r.wipe); if (r.raised) ok('the friend is raised', r.raised.up, r.raised);
ok('they finish the map together', r.won, { t: r.t, end: r.end, portal: r.portal }); ok('both agree on everything, all the way', !r.apart.length && r.same, r.apart.slice(0, 3)); if (!r.won) console.log(JSON.stringify(r.S));
for (const l of r.logs || []) console.log('  ', JSON.stringify(l)); const errs = [...new Set(d.errors)]; ok('no page errors', !errs.length, errs.slice(0, 6));
console.log(bad ? bad + ' wrong' : 'all good', `(${Math.round((Date.now() - t0) / 1000)} s)`); await d.close(); server.close(); process.exit(bad ? 1 : 0);
