// CO-OP LOOKS CHECK: both heroes with every upgrade (?coop&strong). Each in turn uses every ability while the other stands
// still; the friend's screen must draw the upgrades and must never hit anything.   node tools/coop/looks.mjs [--shots dir]
import fs from 'node:fs'; import { openDuo, server } from './run.mjs';
const i = process.argv.indexOf('--shots'), dir = i > 0 ? process.argv[i + 1] : null; if (dir) fs.mkdirSync(dir, { recursive: true });
const d = await openDuo({ seed: 123, lag: 60, jitter: 30, hostExtra: '&strong', w: dir ? 960 : 640, h: dir ? 640 : 400 }), P = d.page; let bad = 0;
const ok = (name, yes, more = '') => { if (!yes) bad++; console.log((yes ? 'ok    ' : 'WRONG ') + name, yes ? '' : JSON.stringify(more)); };
await P.evaluate(async () => {
  window.S = {}; for (const [k, f] of Object.entries(F)) { const c = f.duo.coop, s = S[k] = { fx: {}, sent: 0, hits: 0 }, tell = c.tell, hit = c.sendHit;
    c.tell = (...e) => { if (e[0] === 'fx') { const n = e[1] === 'look' ? e[2] : e[1] === 'stone' ? e[2] : e[1]; s.fx[n] = (s.fx[n] || 0) + 1; } tell(...e); }; c.sendHit = (e, dmg, ...a) => { if (e.max === 1e6) s.sent += dmg; s.hits++; hit(e, dmg, ...a); }; }
  // a ring of sturdy, sleeping enemies around the one who acts
  window.ring = async who => { const h = F.host.duo.I, o = F[who].duo.I.player.position; for (const e of h.enemies) if (!e.dead) h.killEnemy(e); await run(2, { bots: false });
    for (let k = 0; k < 5; k++) { h.makeEnemy('sailor', o.x + Math.sin(k * .5 - 1) * 2.6, o.z - Math.cos(k * .5 - 1) * 2.6); const e = h.enemies.at(-1); e.hp = e.max = 1e6; e.elite = e.rare = null; } await run(1.6, { bots: false }); };
  window.hold = () => { for (const f of Object.values(F)) { f.duo.I.st.hp = f.duo.I.st.maxHp; f.duo.I.st.crit = 0; } for (const e of F.host.duo.I.enemies) if (!e.dead) { e.stun = 9; } };
});
const hero = await P.evaluate(() => Object.fromEntries(Object.entries(F).map(([k, f]) => [k, { lvl: f.duo.I.st.lvl, tree: f.duo.I.G.hero.classProgress.tree, left: f.duo.I.G.hero.classProgress.points, word: f.duo.I.stones.stoneword, bag: f.duo.I.st.inv.length }])));
ok('both heroes have their upgrades', Object.values(hero).every(h => h.lvl === 30 && Object.keys(h.tree.aw).length === 4 && Object.keys(h.tree.apex).length === 3 && h.word && h.left >= 0), hero);
const shot = async n => { if (!dir) return; await P.evaluate(async () => { for (const f of Object.values(F)) f.__draw = true; await run(.034, { bots: false }); for (const f of Object.values(F)) f.__draw = false; }); await P.screenshot({ path: `${dir}/${n}.png` }); };
for (const [who, by] of [['host', 'guest'], ['guest', 'host']]) {
  // the one who watches wears no Tidestones for now: their own Wildfire would answer every kill in the room
  await P.evaluate(async ([who, by]) => { await ring(who); const w = F[by].duo.I.st.eq.weapon; window.kept = w.stones; w.stones = w.stones.map(() => null); for (const f of Object.values(F)) f.duo.I.stones.clear(); await run(.5, { bots: false }); for (const s of Object.values(S)) Object.assign(s, { fx: {}, sent: 0, hits: 0 }); window.hp0 = F.host.duo.I.enemies.filter(e => e.max === 1e6 && !e.dead).reduce((a, e) => a + e.hp, 0); }, [who, by]);
  for (const [k, waits] of [['Q', [.12, .3]], ['W', [.8, 1.6]], ['E', [.75, 1.2]], ['R', [.2, 1]], ['S', [.15, 1]]]) {
    await P.evaluate(async ([who, k]) => { const I = F[who].duo.I, p = I.player.position, V = p.clone(); V.z -= 2.4; I.st.cd[k] = 0; hold(); I.cast(k, V); }, [who, k]);
    for (const [n, w] of waits.entries()) { await P.evaluate(async w => { hold(); await run(w, { bots: false, every: () => { hold(); } }); }, w); await shot(`${who}-${k}${n}`); }
  }
  const r = await P.evaluate(async ([who, by]) => { await run(5, { bots: false, every: () => { hold(); } }); const h = F.host.duo.I; return { fx: S[who].fx, other: S[by].fx, sent: S.guest.sent, hits: S.guest.hits, lost: hp0 - h.enemies.filter(e => e.max === 1e6 && !e.dead).reduce((a, e) => a + e.hp, 0), n: h.enemies.filter(e => e.max === 1e6 && !e.dead).length,
    apart: Math.max(...h.enemies.filter(e => !e.dead).map(e => Math.abs(e.hp - F.guest.duo.I.enemies.find(q => q.nid === e.nid).hp))), glow: (() => { let n = 0; F[by].duo.coop.friend.root.traverse(o => { if (o.userData.wfx) n++; }); return n; })() }; }, [who, by]);
  console.log(`      ${who} acts:`, JSON.stringify(r));
  ok(`the ${by} is told what the ${who}'s upgrades look like`, ['groundCrack', 'impact', 'burst', 'sound'].every(k => r.fx[k]) && (who === 'host' ? r.fx.tideWave && r.fx.burn : r.fx.chain), r);
  ok(`the ${by}'s screen hits nothing by itself`, !Object.keys(r.other).filter(k => k !== 'mark').length && (who === 'host' ? r.hits === 0 : Math.abs(r.sent - r.lost) < 2), r);   // a Tidemark of its own may show; the numbers prove that it hits nothing
  ok(`the ${who}'s weapon glows on the ${by}'s screen`, r.glow > 0, r);
  ok('enemy health is the same on both screens', r.lost > 0 && r.apart < 1, r);
  await P.evaluate(by => { F[by].duo.I.st.eq.weapon.stones = kept; }, by);
}
// Rending Cleave's bleed and Cyclone's pull are not looks: they must work for the one who joined as well as for the host
const power = {}; for (const who of ['host', 'guest']) power[who] = await P.evaluate(async who => {
  const h = F.host.duo.I, I = F[who].duo.I, p = I.player.position; for (const f of Object.values(F)) { const w = f.duo.I.st.eq.weapon; w.stones = w.stones.map(() => null); f.duo.I.stones.clear(); }
  I.G.hero.classProgress.tree.aw.cleave = 0; I.G.kit = (await F[who].eval("import('/js/skills.js')")).loadout(I.G.hero);
  for (const e of h.enemies) if (!e.dead) h.killEnemy(e); await run(3, { bots: false });
  h.makeEnemy('sailor', p.x, p.z - 2.2); const e = h.enemies.at(-1), V = p.clone(); V.z -= 2.4; e.hp = e.max = 1e6; await run(1.6, { bots: false }); const nap = { bots: false, every: () => { hold(); } };
  hold(); I.st.cd.Q = 0; I.cast('Q', V); await run(.3, nap); const hit = 1e6 - e.hp; await run(5, nap); const bleed = 1e6 - e.hp - hit, own = [...I.enemies].find(q => q.nid === e.nid), apart = Math.abs(own.hp - e.hp);
  const far = () => Math.hypot(e.g.position.x - p.x, e.g.position.z - p.z); e.kb.set(0, 0, 0); e.g.position.x = p.x; e.g.position.z = p.z - 4.6; await run(.5, nap); const from = far(); hold(); I.st.cd.W = 0; I.cast('W', V); let near = from; await run(1.4, { bots: false, every: () => { hold(); near = Math.min(near, far()); } }); await run(3, nap);
  return { hit, bleed, share: +(bleed / hit).toFixed(2), apart, from: +from.toFixed(2), near: +near.toFixed(2) }; }, who);
console.log('      bleed and pull:', JSON.stringify(power));
ok('the guest\'s Rending Cleave bleeds like the host\'s', power.guest.bleed > 0 && power.guest.apart < 1 && Math.abs(power.guest.share - power.host.share) < .12, power);
ok('the guest\'s Cyclone pulls like the host\'s', Math.abs(power.guest.near - power.host.near) < .5 && power.guest.near < 2, power);
console.log(d.errors.length ? 'ERRORS\n' + [...new Set(d.errors)].join('\n') : 'no page errors'); if (d.errors.length) bad++; console.log(bad ? bad + ' wrong' : 'all good'); await d.close(); server.close();
