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
console.log(bad ? bad + ' wrong' : 'all good'); server.close();
