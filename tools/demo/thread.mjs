// DEMO: plays the golden thread from Hattie to the Captain's door by itself, one land after the other, always taking answer `pick` (0 = the first), and
// tells what it saw. The hero can't die (god mode): this checks the story, not the fights.   node tools/demo/thread.mjs [--cls mage] [--shots folder/]
import { open } from '../speed/harness.mjs';
const a = process.argv, arg = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, root = new URL('../..', import.meta.url).pathname, shots = arg('shots', '');
let hero = { id: 'demo1', name: 'Robin', cls: arg('cls', 'warrior'), zone: 'applebellGreen', created: 1, played: 1, titles: { v: 1, seen: { applebellGreen: 1, bellwake: 1, drownedKeep: 1 } } }, n = 0;
const only = arg('from');   // --from bellwake --hero '{json}'
if (arg('hero')) hero = { ...hero, ...JSON.parse(arg('hero')) };
async function land(zone, until, max = 400) {
  const init = `if(!localStorage.getItem('__made')){localStorage.setItem('__made','1');localStorage.setItem('tf_demo_v1',${JSON.stringify(JSON.stringify({ version: 1, last: 'demo1', heroes: { demo1: { ...hero, zone } } }))});}`;
  const g = await open(root, `?demo&zone=${zone}&travel=demo1`, { w: shots ? 1280 : 320, h: shots ? 720 : 180, init }); await g.load(300);
  await g.p.evaluate(async () => { window.I = await import('/js/game/index.js'); I.G.godMode = true; window.__left = null; const go = I.travel.go; I.travel.go = id => { if (I.G.demo.allows(id)) { window.__left = id; return true; } window.__no = I.G.demo.why(id); return false; }; });
  const log = []; let last = '', t = 0, still = 0;
  for (; t < max; t++) {
    const s = await g.p.evaluate(async () => {
      const D = I.G.demo, Q = D.quests, T = Q.talk, P = I.player.position; window.__draw = false;
      for (let i = 0; i < 15; i++) {
        if (T.on) { if (i % 5 === 0) { const open = T.open_(); T.state.answers.length ? T.pick(open[Math.min(open.length - 1, window.__pick || 0)]) : T.next(); } }
        else {
          const live = I.enemies.filter(e => !e.dead && !e.calm && e.spawn >= 1 && e.g.position.distanceTo(P) < 16).sort((a, b) => a.g.position.distanceTo(P) - b.g.position.distanceTo(P));
          if (live.length) { for (const e of live.slice(0, 2)) I.damageEnemy(e, 60 + e.max * .06, P); }
          const g = Q.goal(); if (g && !I.G.moving) { const d = Math.hypot(g.at[0] - P.x, g.at[1] - P.z); if (g.person && d < 20) { Q.clickAt({ x: g.at[0], z: g.at[1] }); } else { const C9 = window.__cave || await import('/js/data/demo/cave.js').then(m => window.__cave = m), inC = C9.inCave(P.x, P.z), toC = C9.inCave(...g.at), w = D.ways.ask('test', [P.x, P.z], inC === toC ? g.at : inC ? C9.CAVE_OUT : C9.FALL.mouth), q = inC && toC ? g.at : w[1] || g.at, l = Math.hypot(q[0] - P.x, q[1] - P.z) || 1; if (inC && toC && l > 8) { P.x = g.at[0] - 3; P.z = g.at[1]; } else { P.x += (q[0] - P.x) / l * Math.min(l, 1.4); } if (!(inC && toC && l > 8)) P.z += (q[1] - P.z) / l * Math.min(l, 1.4); } }
        }
        __pump();
      }
      const q = Q.state(); return { q: Object.entries(q.quests).map(([k, r]) => k.replace('demo.', '') + ':' + (r.out || r.step)).join(' '), scene: q.talk?.scene || '', at: [P.x, P.z].map(Math.round).join(), left: window.__left, foes: I.enemies.filter(e => !e.dead).length, lvl: I.st.lvl, note: document.getElementById('qTrack')?.innerText };
    });
    const line = s.q + (s.scene ? ' [' + s.scene + ']' : ''); if (line !== last) { log.push(`${t}: ${line} @${s.at} lvl ${s.lvl} foes ${s.foes}`); last = line; still = 0; if (shots && s.scene) { await g.step(24, false); await g.step(2, true); await g.p.screenshot({ path: `${shots}${String(n++).padStart(2, '0')}_${s.scene}.jpg`, type: 'jpeg', quality: 80 }); } } else if (++still > 90) { log.push('STUCK ' + JSON.stringify(s)); break; }
    if (s.left || until(s)) break; await g.p.waitForTimeout(15);
  }
  hero = await g.p.evaluate(() => { I.heroSnapshot(); return JSON.parse(JSON.stringify(I.G.hero)); });
  console.log('== ' + zone + '\n' + log.join('\n'), '\nerrors', g.errs.length, [...new Set(g.errs)].slice(0, 5).join('\n')); await g.close();
}
if (!only) await land('applebellGreen', s => /table:road/.test(s.q));
await land('bellwake', s => /table:keep/.test(s.q));
console.log(JSON.stringify({ lvl: hero.lvl, xp: hero.xp, gold: hero.gold, picks: hero.story.picks, demo: hero.demo }));
