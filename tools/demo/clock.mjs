// DEMO: how long is it? Walks the demo's routes in the real game at the hero's real speed (nobody to fight) and adds the rest up from what was measured:
// talk at 3 words a second, fights from tools/demo/valebot.mjs, the Keep from tools/bots/run.mjs.   node tools/demo/clock.mjs
import { open } from '../speed/harness.mjs';
const root = new URL('../..', import.meta.url).pathname, hero = z => ({ id: 'demo1', name: 'Robin', cls: 'warrior', zone: z, created: 1, played: 1, lvl: 3, titles: { v: 1, seen: { applebellGreen: 1, bellwake: 1 } } });
const { FINDS } = await import('../../js/data/demo/finds.js'), { AT } = await import('../../js/data/demo/stories/spots.js'), { PEOPLE } = await import('../../js/data/demo/people.js');
const at = id => PEOPLE.find(p => p.id === 'demo.' + id).at;
const BO = at('bosun'), KN = at('knocker'), LAND = at('marlow');
const ROUTES = {
  applebellGreen: { 'thread': [at('hattie'), at('dob'), [2.4, -9]] },
  bellwake: { 'straight, one card': [LAND, [-5, 83], KN, BO, KN], 'all three cards': [KN, BO, KN, at('cook'), KN, at('lookout'), KN],
    'the three stories': [AT.roz, AT.mile, AT.roz, AT.merry, AT.ned, AT.merry, AT.harlan, AT.door, AT.harlan, AT.watch, KN], 'every find': [KN, ...FINDS.map(f => f.at), KN] } };
for (const zone of Object.keys(ROUTES)) {
  const g = await open(root, `?demo&zone=${zone}&travel=demo1`, { w: 320, h: 180, init: `localStorage.setItem('tf_demo_v1',${JSON.stringify(JSON.stringify({ version: 1, last: 'demo1', heroes: { demo1: hero(zone) } }))})` }); await g.load(300);
  await g.p.evaluate(async () => { window.I = await import('/js/game/index.js'); window.CV = await import('/js/data/demo/cave.js'); I.G.godMode = true; window.__draw = false; I.travel.go = () => false; });
  for (const [name, stops] of Object.entries(ROUTES[zone])) {
    let sum = 0; const each = []; await g.p.evaluate(([x, z]) => { const p = I.player.position; p.x = x; p.z = z + 2; I.G.moving = false; }, stops[0]);
    for (const [x, z] of stops.slice(1)) {
      let t = 0, d = 99, px = 0, pz = 0, X, Z, stuck = 0;
      while (t < 150 && d > 4 && stuck < 40) { [d, t, X, Z] = await g.p.evaluate(([x, z, t]) => { const p = I.player.position; for (let i = 0; i < 30; i++) { if (I.G.demo.quests.talk.on) I.G.demo.quests.talk.close(); for (const e of I.enemies) e.dead || e.calm || (e.dead = .001); if (!I.G.moving) I.G.demo.walk(x, z); __pump(); t += 1 / 30; if (Math.hypot(p.x - x, p.z - z) < 4) break; } return [Math.hypot(p.x - x, p.z - z), t, p.x, p.z]; }, [x, z, t]);
        if (Math.hypot(X - px, Z - pz) > .5) { stuck = 0; px = X; pz = Z; } else { stuck++; t = Math.max(0, t - 1); await g.p.waitForTimeout(150); } await g.p.waitForTimeout(5); }
      each.push(t.toFixed(0) + (d > 4 ? `!${d.toFixed(0)}m left at ${X.toFixed(0)},${Z.toFixed(0)}` : '')); sum += t; if (d > 4) console.log('stuck', await g.p.evaluate(() => JSON.stringify({ talk: I.G.demo.talking, focus: I.G.demo.focus, on: I.G.demo.quests.talk.on, moving: I.G.moving, to: [I.moveTo.x, I.moveTo.z], dead: I.st.dead, jump: I.st.jump, run: I.G.running, left: I.travel.busy, body: document.body.className, open: [...document.querySelectorAll('div')].filter(e => e.offsetWidth > 100 && e.innerText && getComputedStyle(e).position === 'fixed').map(e => e.id + ':' + e.innerText.slice(0, 60)) })));
      if (d > 4) await g.p.evaluate(([x, z]) => { const p = I.player.position; p.x = x; p.z = z; I.G.moving = false; }, [x, z]);
    }
    console.log(zone, '|', name, '|', sum.toFixed(0) + ' s of walking', each.join(' '));
  }
  if (g.errs.length) console.log([...new Set(g.errs)].slice(0, 3).join('\n')); await g.close();
}
