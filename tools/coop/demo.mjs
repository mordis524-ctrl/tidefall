// THE DEMO WITH A FRIEND, CHECKED (?demo&coop): two players through the real lobby, any two classes, real heroes of the demo.
//   node tools/coop/demo.mjs looks  [--pairs mage+rogue,...] [--shots dir]    every ability of every class, seen and counted on the other screen
//   node tools/coop/demo.mjs run    --pairs warrior+mage [--lvl 1,4] [--from boss] [--lag 60 --jitter 30] [--shots dir]    bots from the first room to the closing page
//   node tools/coop/demo.mjs rules  leaving and coming back, different levels, whose story it counts for, the host going home
// The first name of a pair is the host. Both sit in one window over the LOCAL connection (js/coop/net.js), so both heroes are in one drawer.
import fs from 'node:fs'; import { openDuo, server } from './run.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, mode = process.argv[2] || 'rules', dir = arg('shots', ''); if (dir) fs.mkdirSync(dir, { recursive: true });
let bad = 0; const ok = (name, yes, more = '') => { if (!yes) bad++; console.log((yes ? 'ok    ' : 'WRONG ') + name, yes ? '' : JSON.stringify(more).slice(0, 900)); };
const [w, h] = dir ? [960, 600] : [480, 300], net = { lag: +arg('lag', 60), jitter: +arg('jitter', 30) };
const shooter = d => async n => { if (!dir) return; await d.page.evaluate(async () => { for (const f of Object.values(F)) f.__draw = true; await run(.067, { bots: false }); for (const f of Object.values(F)) f.__draw = false; }); await d.page.screenshot({ path: `${dir}/${n}.jpg`, type: 'jpeg', quality: 86 }); };
const errors = d => { ok('no page errors', !d.errors.length, [...new Set(d.errors)].slice(0, 6)); };
// heroes = { host: {cls,lvl,...}, guest: {...} } laid into the drawer before the lobby, or null = a new one made in the lobby
async function open(pair, { seed = 123, heroes = null } = {}) {
  const [a, b] = pair.split('+'), init = heroes && `if(window===window.top&&location.pathname==='/duo.html')localStorage.setItem('tf_demo_v1',${JSON.stringify(JSON.stringify({ version: 1, last: null, heroes }))});localStorage.setItem('tf_drops','[]');`;
  return openDuo({ seed, ...net, w, h, extra: '&demo', init: init || (() => { localStorage.setItem('tf_drops', '[]'); }), hostExtra: heroes ? '&hero=host' : '&cls=' + a, guestExtra: heroes ? '&hero=guest' : '&cls=' + b });
}
const hero = (id, name, cls, lvl, more = {}) => ({ id, name, cls, lvl, zone: 'applebellGreen', created: 1, played: 1, titles: {}, learned: undefined, ...more });
const ALL = ['warrior+ranger', 'ranger+mage', 'mage+rogue', 'rogue+summoner', 'summoner+warrior'];

if (mode === 'looks') for (const pair of arg('pairs', ALL.join()).split(',')) {
  const [a, b] = pair.split('+'), d = await open(pair, { heroes: { host: hero('host', 'Mara', a, 4, { cosmetics: { owned: [], wardrobe: { dye: { main: 'royal', trim: null, metal: null } } } }), guest: hero('guest', 'Finn', b, 4, { cosmetics: { owned: [], wardrobe: { dye: { main: 'crimson', trim: null, metal: null } } } }) } }), shot = shooter(d);
  console.log('== ' + pair);
  await d.page.evaluate(async () => { window.nap = s => run(s, { bots: false, every: () => { for (const f of Object.values(F)) { f.duo.I.st.hp = f.duo.I.st.maxHp; f.duo.I.st.crit = 0; } for (const e of F.host.duo.I.enemies) if (!e.dead) { e.stun = Math.max(e.stun, 2); e.kb.set(0, 0, 0); } } });
    for (const f of Object.values(F)) { const c = f.duo.coop, s = f.S = { fx: [], hits: 0, cast: [] }, tell = c.tell, hit = c.sendHit; c.tell = (...e) => { if (e[0] === 'fx') s.fx.push(e[1] === 'look' || e[1] === 'sound' ? e[1] + ':' + e[2] : e[1]); if (e[0] === 'cast') s.cast.push(e[1]); tell(...e); }; c.sendHit = (...e) => { s.hits++; hit(...e); }; } });
  for (const [who, by] of [['host', 'guest'], ['guest', 'host']]) {
    const cls = who === 'host' ? a : b, res = {};
    await d.page.evaluate(async who => { const h = F.host.duo.I, o = F[who].duo.I.player.position; for (const e of h.enemies) if (!e.dead) h.killEnemy(e); await run(3, { bots: false }); for (let k = 0; k < 4; k++) { h.makeEnemy('sailor', o.x + (k - 1.5) * 1.1, o.z - 2); const e = h.enemies.at(-1); e.hp = e.max = 1e6; e.elite = e.rare = null; } await nap(2); }, who);
    for (const k of ['basic', 'Q', 'W', 'E', 'R', 'S']) {
      const r = await d.page.evaluate(async ([who, by, k]) => { const f = F[who], I = f.duo.I, h = F.host.duo.I, p = I.player.position, big = () => h.enemies.filter(e => e.max === 1e6 && !e.dead), sum = () => big().reduce((s, e) => s + e.hp, 0);
        const home = [p.x, p.z]; Object.assign(f.S, { fx: [], hits: 0, cast: [] }); Object.assign(F[by].S, { fx: [], hits: 0, cast: [] }); window.was = sum(); window.home = home;
        const near = I.enemies.filter(e => e.max === 1e6 && !e.dead).sort((x, y) => Math.hypot(x.g.position.x - p.x, x.g.position.z - p.z) - Math.hypot(y.g.position.x - p.x, y.g.position.z - p.z))[0];
        if (k === 'basic') { I.st.atkCd = 0; I.st.target = near; } else { I.st.cd[k] = 0; I.cast(k, near.g.position); } await nap(k === 'R' ? .95 : .22); return true; }, [who, by, k]);
      await shot(`${pair}-${who}-${k}`);
      res[k] = await d.page.evaluate(async ([who, by, k]) => { await nap(k === 'basic' ? .5 : .4); F[who].duo.I.st.target = null; F[who].duo.I.G.moving = false; await nap(k === 'S' ? 1 : 4.5); const f = F[who], h = F.host.duo.I, g = F.guest.duo.I, big = h.enemies.filter(e => e.max === 1e6 && !e.dead), sum = big.reduce((s, e) => s + e.hp, 0);
        const apart = Math.max(0, ...big.map(e => Math.abs(e.hp - (g.foeOf(e.nid)?.hp ?? 0)))), out = { lost: Math.round(was - sum), apart: +apart.toFixed(1), fx: [...new Set(f.S.fx)], cast: f.S.cast, other: F[by].S.hits };
        const p = f.duo.I.player.position; p.x = home[0]; p.z = home[1]; await nap(.5); return out; }, [who, by, k]);
    }
    const look = await d.page.evaluate(([who, by]) => { const m = F[by].duo.I.friendModel?.() || null, own = F[who].duo.I.heroModel; return { own: own.modelKey, weapon: own.weaponId, there: m?.modelKey, theirWeapon: m?.weaponId, friend: F[by].duo.coop.friend }; }, [who, by]);
    ok(`${cls} (${who}): the ${by} sees the right body and weapon`, look.own === look.there && look.weapon === look.theirWeapon, { ...look, friend: undefined });
    ok(`${cls} (${who}): every attack counts on the host and both screens agree`, ['basic', 'Q', 'W', 'E', 'R'].every(k => (res[k].lost > 0 || cls === 'ranger' && k === 'E') && res[k].apart < 1), Object.fromEntries(Object.entries(res).map(([k, v]) => [k, [v.lost, v.apart]])));
    ok(`${cls} (${who}): the ${by} is told what every spell looks like and hits nothing with it`, ['Q', 'W', 'E', 'R'].every(k => cls === 'warrior' ? res[k].cast.length : res[k].fx.some(x => x.startsWith('look:'))) && Object.values(res).every(v => !v.other), Object.fromEntries(Object.entries(res).map(([k, v]) => [k, [v.fx, v.cast, v.other]])));
    console.log('      ' + Object.entries(res).map(([k, v]) => `${k} ${v.lost}`).join('  '), dir ? JSON.stringify(Object.fromEntries(Object.entries(res).map(([k, v]) => [k, v.fx]))) : '');
  }
  errors(d); await d.close();
}
// opens the chest, turns the cards, puts them in the Bag
const treasure = (d, who) => d.page.evaluate(async who => { const f = F[who], I = f.duo.I, T = f.document.getElementById('treasure'), p = I.player.position; const o = { waiting: I.bossChest.waiting };
  if (I.bossChest.spot) { const s = I.bossChest.spot; p.x = s.x + 5; p.z = s.z; await run(.3, { bots: false }); p.x = s.x + 1.2; await run(2, { bots: false }); } o.open = T.open; o.other = F[who === 'host' ? 'guest' : 'host'].document.getElementById('treasure').open;
  for (let i = 0; i < 8 && T.open; i++) { T.querySelector('[data-open]')?.click(); await run(1.5, { bots: false }); const all = T.querySelector('[data-all]'); if (all && !all.hidden) all.click(); await run(2, { bots: false }); const bag = T.querySelector('[data-bag]'); if (bag && !bag.hidden) { bag.click(); break; } }
  await run(.3, { bots: false }); I.toggleInv(false); f.document.getElementById('hatch').classList.remove('on'); I.G.paused = false; I.G.running = true; o.cards = I.G.hero.treasure.items.map(i => i.name + ' (' + i.rar + ')'); o.gold = I.G.hero.treasure.gold; o.bag = I.st.inv.length; return o; }, who);
const pages = d => d.page.evaluate(() => Object.fromEntries(Object.entries(F).map(([k, f]) => { const n = f.document.getElementById('demoEnd'); return [k, n && { guest: n.querySelector('.deCard small').textContent, name: n.querySelector('.deCard b').textContent, form: n.querySelector('.deCard span').textContent, rows: [...n.querySelectorAll('.deRows div')].map(r => r.textContent) }]; })));
const saved = d => d.page.evaluate(() => { const db = JSON.parse(localStorage.getItem('tf_demo_v1')); return Object.fromEntries(Object.entries(F).map(([k, f]) => { const st = f.duo.I.st, h = f.duo.I.G.hero, q = db.heroes[h.id]; return [k, { now: [h.name, st.lvl, st.gold, st.inv.length, Math.round(st.xp)], kept: q && [q.name, q.lvl, q.gold, q.inv.length, Math.round(q.xp)], zone: q?.zone, stones: q && Object.values(q.stones || q.tidestones || {}).length, treasure: q?.treasure?.id, demo: q?.demo }]; })); });

if (mode === 'run') for (const pair of arg('pairs', ALL.join()).split(',')) {
  const lv = arg('lvl', ''), [la, lb] = lv.split(',').map(Number), [a, b] = pair.split('+'), d = await open(pair, { seed: +arg('seed', 123), heroes: lv ? { host: hero('host', 'Mara', a, la), guest: hero('guest', 'Finn', b, lb) } : null }), shot = shooter(d), t0 = Date.now(), [ha, ga] = arg('skills', 'careful,careful').split(',');
  console.log('== ' + pair + (lv ? ' levels ' + lv : ' new heroes'));
  const r = await d.page.evaluate(async ({ from, limit, ha, ga }) => { F.host.duo.start(ha); F.guest.duo.start(ga); if (from === 'boss') F.host.duo.I.coopRestart(5); else if (from) F.host.duo.I.coopRestart(+from); let boss = 0;
    const t = await run(limit, { every: (x, y) => { if (x.I.G.boss) boss += 1 / 30; return x.I.G.bossBeaten && y.I.G.bossBeaten; } }); const show = f => { const s = f.duo.state(), l = f.duo.log; return { cls: f.duo.I.G.hero.cls, lvl: s.lvl, lift: f.duo.coop.lift, won: s.beaten, hp: s.hp + '/' + s.max, gold: s.gold, downs: l.downs, restarts: l.restarts, levels: l.levels, hurt: l.hurt, rooms: l.rooms }; }; return { t: Math.round(t), boss: Math.round(boss), host: show(F.host), guest: show(F.guest) }; }, { from: arg('from', ''), limit: +arg('limit', 900), ha, ga });
  console.log(`      ${r.t} s, the Captain ${r.boss} s (${Math.round((Date.now() - t0) / 1000)} s real)\n      host  ${JSON.stringify(r.host)}\n      guest ${JSON.stringify(r.guest)}`);
  ok('both beat the Captain', r.host.won && r.guest.won); if (!r.host.won) { errors(d); await d.close(); continue; }
  await d.page.evaluate(() => run(3.5, { bots: false })); await shot(pair + '-chest');
  const g = await treasure(d, 'guest'), early = await pages(d), h2 = await treasure(d, 'host'); console.log('      cards', JSON.stringify({ host: h2.cards, guest: g.cards, gold: [h2.gold, g.gold] }));
  ok('each opens their own chest and gets their own cards', g.waiting && h2.waiting && g.open && h2.open && !g.other && g.cards.length && h2.cards.length, { g, h2 });
  ok('the page waits for the other one’s cards', !early.guest && !early.host, early);
  await d.page.evaluate(() => run(4, { bots: false })); const pg = await pages(d); ok('the closing page comes up for both', pg.host && pg.guest && pg.host.guest === 'Guest 28' && pg.guest.guest === 'Guest 29' && !pg.host.rows.some(x => /hit0$/.test(x)), pg); console.log('      ' + JSON.stringify(pg)); await shot(pair + '-page');
  const s = await saved(d); ok('both heroes are in the drawer with everything they earned', ['host', 'guest'].every(k => s[k].kept && s[k].now.join() === s[k].kept.join() && s[k].zone === 'applebellGreen'), s); console.log('      ' + JSON.stringify(s));
  const after = await d.page.evaluate(async () => { F.guest.document.querySelectorAll('#demoEnd .deBtns button')[1].click(); await run(1, { bots: false }); const c = F.guest.duo.state(), o = { card: c.card, on: c.cardOn, hostStill: !!F.host.document.getElementById('demoEnd'), runs: F.guest.duo.I.G.running, btns: [...F.guest.document.querySelectorAll('.coCard button')].map(b => b.textContent) }; F.host.document.querySelectorAll('#demoEnd .deBtns button')[1].click(); await run(1, { bots: false }); return o; });
  ok('the friend can walk on while the other one still reads', after.on && after.hostStill && after.runs, after); await shot(pair + '-after');
  const more = await d.page.evaluate(async () => { F.guest.document.querySelector('.coCard [data-a]').click(); await run(1, { bots: false }); const say = F.host.document.querySelector('.coCard p').textContent; F.host.document.querySelector('.coCard [data-a]').click(); await run(2, { bots: false }); return { say, room: [F.host.tfRun.info().cur, F.guest.tfRun.info().cur], beaten: [F.host.duo.I.G.bossBeaten, F.guest.duo.I.G.bossBeaten], card: F.host.duo.state().cardOn }; });
  ok('once more, together: the Keep starts over for both', more.room.join() === '0,0' && !more.beaten.some(Boolean) && !more.card, more);
  errors(d); await d.close();
}
console.log(bad ? bad + ' wrong' : 'all good'); server.close();
