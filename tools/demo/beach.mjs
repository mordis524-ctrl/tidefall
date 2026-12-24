// DEMO: from the title over the beach to Applebell by real clicks and keys, the way a new player goes: New Hero, the question, name, weapon, look, the
// crab, goodbye, the boat, Applebell. Tells what it saw and every error.   node tools/demo/beach.mjs [--cls mage] [--shots folder/] [--w 960 --h 540] [--miss 2]
import { open } from '../speed/harness.mjs';
const a = process.argv, arg = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, root = new URL('../..', import.meta.url).pathname, shots = arg('shots', ''), cls = arg('cls', 'warrior'), W = +arg('w', 960), H = +arg('h', 540);
const ORDER = ['warrior', 'rogue', 'ranger', 'mage', 'summoner'], log = [], t0 = Date.now(); let n = 0, miss = +arg('miss', 0);
const g = await open(root, '?demo&new=opening', { w: W, h: H }), p = g.p;
const note = s => { log.push(s); console.log(((Date.now() - t0) / 1000).toFixed(0) + 's  ' + s); };
const shot = async name => { if (!shots) return; await g.step(1, true); await p.screenshot({ path: shots + String(n++).padStart(2, '0') + '_' + name + '.png' }); };
const hook = () => p.evaluate(async () => { const c = await import(location.origin + '/js/core.js'); window.C = c; const r = c.renderer, rr = r.render; window.__draw = true; r.render = function (...x) { if (window.__draw) return rr.apply(r, x); }; r.info.autoReset = false; window.I = await import(location.origin + '/js/game/index.js'); });
const pump = async (k = 6) => { await g.step(k, false); await p.waitForTimeout(8); };
async function gate() { await p.evaluate(() => { const b = [...document.querySelectorAll('#load button, #load')].find(x => /begin/i.test(x.textContent)); b?.click(); }); }
const until = async (f, what, max = 700) => { for (let i = 0; i < max; i++) { const v = await p.evaluate(f); if (v) return v; await pump(); } const st = await p.evaluate(() => window.tfOpening?.state()); throw Error('stuck: ' + what + ' ' + JSON.stringify(st)); };
try {
  await g.load(300); await gate(); await pump(30); await shot('title'); note('title is up');
  await Promise.all([p.waitForURL(/startIsland/, { timeout: 60000 }), p.evaluate(() => document.getElementById('tNew').click())]);
  await p.waitForLoadState('domcontentloaded'); await hook(); await g.load(400); await gate(); note('the island is up: ' + new URL(p.url()).search);
  let last = '', boat = false; const seen = new Set();
  for (let i = 0; i < 4000; i++) {
    if (/applebellGreen/.test(p.url())) break;
    let s; try { s = await p.evaluate(() => { const o = tfOpening.state(), c = document.querySelector('.opCard'), T = window.tfBoat?.state(); return { ...o, card: c?.className || '', boat: T, boss: null, pos: [I.player.position.x, I.player.position.z], lvl: I.st.lvl }; }); } catch (e) { if (/navigation|destroyed|closed/i.test(e.message)) break; throw e; }
    const what = s.card || (s.talk ? 'talk ' + (s.talk.scene ?? '') : '') || s.hint || s.say || (s.boat?.phase || ''); if (what && what !== last) { last = what; if (!seen.has(what)) { seen.add(what); note(what + (s.say && s.say !== what ? '  | ' + s.say : '')); await pump(12); await shot(what.replace(/\W+/g, '_').slice(0, 30)); } }
    if (s.card.includes('opName')) { await p.fill('.opName input', 'Robin'); await p.click('.opName .opGo'); }
    else if (s.card.includes('opWeapon') || s.card.includes('opLook')) await p.click('.opCard .opGo');
    else if (s.picking) await p.keyboard.press('Digit' + (ORDER.indexOf(cls) + 1));
    else if (s.click) await p.mouse.click(...s.click);
    else if (s.talk || s.boat?.talk) { if (i % 2) await p.keyboard.press('Digit1'); else await p.keyboard.press('Space'); }
    else if (/dodge/i.test(s.hint)) { if (miss > 0) { if (/again|claw/i.test(s.say) && i % 40 === 0) miss--; } else { await p.keyboard.press('Space'); } }
    else if (/^Press/.test(s.hint)) { await p.keyboard.press('KeyQ'); if (s.crab) await p.mouse.click(...s.crab.at); }
    else if (s.crab && /attack/i.test(s.hint)) await p.mouse.click(...s.crab.at);
    else if ((s.over || s.fly?.mode === 'trail') && !s.boat?.phase) { if (!boat) { note('goodbye is over, hero level ' + s.lvl); boat = true; } if (i % 12 === 0) await p.evaluate(() => { const b = I.G.boat || window.tfBoat, P = I.player.position; const L = [[-5.75, 7.4], [-.2, .6], [12.4, 4.4], [16.6, 14.8], [17.4, 22.4], [17.55, 23.6]]; window.__leg ??= 0; while (__leg < L.length - 1 && Math.hypot(L[__leg][0] - P.x, L[__leg][1] - P.z) < 1.2) __leg++; I.moveTo.set(L[__leg][0], 0, L[__leg][1]); I.G.moving = true; });
      if (s.boat?.far < .7) await p.evaluate(() => { const o = C.camera.position.clone(), T = window.tfBoat; import('/js/island/life.js').then(m => { const v = C.camera.position.clone(); m.boat.face(v); T.clickAt({ origin: o, direction: v.sub(o).normalize(), intersectBox: null }); }).catch(() => {}); }).catch(() => {}); if (s.boat?.far < .7) await p.evaluate(async () => { const m = await import('/js/island/life.js'), v = C.camera.position.clone(); m.boat.face(v); v.project(C.camera); window.__bp = [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }).then(async () => { const q = await p.evaluate(() => window.__bp); await p.mouse.click(...q); }); }
    try { await pump(s.crab ? 3 : 6); } catch (e) { if (/navigation|destroyed|closed/i.test(e.message)) break; throw e; }
  }
  await p.waitForURL(/applebellGreen/, { timeout: 60000 }); await p.waitForLoadState('domcontentloaded'); await hook(); await g.load(400); await pump(60); await shot('applebell');
  note('Applebell: ' + JSON.stringify(await p.evaluate(() => ({ url: location.search, name: I.G.hero.name, cls: I.G.hero.cls, lvl: I.st.lvl, quest: I.G.demo?.quests?.state()?.quests, pos: [I.player.position.x, I.player.position.z].map(x => +x.toFixed(1)), saved: Object.keys(JSON.parse(localStorage.tf_demo_v1).heroes).length }))));
} catch (e) { note('FAILED ' + e.message); await shot('failed'); }
console.log('errors', g.errs.length, [...new Set(g.errs)].slice(0, 8).join('\n')); await g.close();
