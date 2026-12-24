// DEMO: a bot walks a route through Bellwake Vale and fights what it meets. How long, how hurt, which level?
//   node tools/demo/valebot.mjs --classes warrior,mage --skills careful,clumsy --lvl 1 --route '-5,83;-9,54;0,0' [--plain]
import { open } from '../speed/harness.mjs';
const a = process.argv, arg = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, root = new URL('../..', import.meta.url).pathname;
const route = arg('route', '-5,83;-36,88;-9,54;0,0;-40,44;-57,18;-9,54;35,88;8,92').split(';').map(s => s.split(',').map(Number));
const g = await open(root, `?${a.includes('--plain') ? '' : 'demo&'}play&zone=bellwake&cls=${arg('classes', 'warrior').split(',')[0]}&lvl=${arg('lvl', 1)}${arg('q', '')}`, { w: 320, h: 180 });
await g.load(300);
for (const cls of arg('classes', 'warrior').split(',')) for (const skill of arg('skills', 'careful').split(',')) {
  const r = await g.p.evaluate(async ([cls, skill, route, lvl]) => {
    const I = await import('/js/game/index.js'), { createBot, makeHero, spend } = await import('/tools/bots/bot.js'), { loadout } = await import('/js/skills.js'), hyp = Math.hypot, P = () => I.player.position;
    window.__draw = false; I.travel.go = () => false; const h = makeHero(cls, lvl); h.pots = 2; I.G.quickHero = true; I.applyHero(h); I.recalc(); I.restartRun(); I.st.hp = I.st.maxHp;
    const bot = createBot(cls, skill, e => !e.calm || hyp(e.g.position.x - P().x, e.g.position.z - P().z) < 9), log = []; let t = 0, lv = I.st.lvl, deaths = 0, fight = 0, hurt = 0, hp = I.st.hp;
    for (const [x, z] of route) { let n = 0, d0 = 0; const f0 = fight, t0 = t, h0 = hurt;
      while (n++ < 30 * 90) { const live = I.enemies.filter(e => !e.dead && !e.calm).length; if (live) fight += 1 / 30;
        if (I.st.lvl !== lv) { lv = I.st.lvl; I.heroSnapshot(); spend(I.G.hero); I.G.kit = loadout(I.G.hero); I.recalcStats(); }
        if (hyp(P().x - x, P().z - z) < 2.4 && !live) { const near = I.enemies.filter(e => !e.dead && hyp(e.g.position.x - x, e.g.position.z - z) < 12).length; if (!near) break; }
        bot(1 / 30, { x, z }); __pump(); t += 1 / 30; if (I.st.hp < hp) hurt += (hp - I.st.hp) / I.st.maxHp; hp = I.st.hp; if (n % 60 === 0) await new Promise(r => setTimeout(r, 4));
        if (I.st.dead) { deaths++; d0 = 1; I.restartRun(); I.st.hp = I.st.maxHp; hp = I.st.hp; if (deaths > 6) break; } }
      log.push([x, z].join() + ` ${(t - t0).toFixed(0)}s fight ${(fight - f0).toFixed(0)}s hurt ${((hurt - h0) * 100).toFixed(0)}% lvl ${I.st.lvl} pots ${I.st.pots}${d0 ? ' DIED' : ''}`); if (deaths > 6) break; }
    return { t: Math.round(t), deaths, lvl: I.st.lvl, xp: I.st.xp, gold: I.st.gold, inv: I.st.inv.length, log };
  }, [cls, skill, route, +arg('lvl', 1)]);
  console.log(cls, skill, r.t + 's', 'deaths', r.deaths, 'lvl', r.lvl, 'xp', r.xp, 'gold', r.gold, 'bag', r.inv, '\n   ' + r.log.join('\n   '));
}
console.log('errors', g.errs.length, [...new Set(g.errs)].slice(0, 5).join('\n')); await g.close();
