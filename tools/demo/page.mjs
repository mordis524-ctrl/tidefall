// DEMO test helper: opens the demo with a hero in its own drawer (localStorage tf_demo_v1) and runs a small script of steps.
//   node tools/demo/page.mjs <zone> <folder/prefix> '<json steps>' [--hero '{"cls":"rogue","lvl":2}'] [--q '&more'] [--w 1280 --h 720] [--nohero] [--plain (no ?demo)]
// Steps: ["at",x,z] stand there  ["run","js"] in the page, prints the answer  ["go",n] n frames undrawn  ["see",n] n drawn  ["shot","name"]
//        ["wait",ms] real time  ["walk",x,z,maxSeconds] walk there by clicking  ["fps","label"] calls, triangles, programs of a drawn frame
import { open } from '../speed/harness.mjs';
const a = process.argv, arg = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, root = new URL('../..', import.meta.url).pathname;
const [, , zone, out, stepsJson] = a, steps = JSON.parse(stepsJson), nohero = a.includes('--nohero'), plain = a.includes('--plain');
const hero = { id: 'demo1', name: 'Robin', cls: 'warrior', zone, created: 1, played: 1, titles: {}, ...JSON.parse(arg('hero', '{}')) };
const init = nohero ? undefined : `if(!localStorage.getItem('__made')){localStorage.setItem('__made','1');localStorage.setItem('${plain ? 'tf_save_v1' : 'tf_demo_v1'}',${JSON.stringify(JSON.stringify({ version: 1, last: 'demo1', heroes: { demo1: hero } }))});}`;
const g = await open(root, `?${plain ? '' : 'demo&'}${zone === 'title' ? '' : 'zone=' + zone + '&travel=demo1'}${arg('q', '')}`, { w: +arg('w', 1280), h: +arg('h', 720), init }), t0 = Date.now();
try {
  if (zone !== 'title') console.log('load', await g.load(300)); else for (let i = 0; i < 60; i++) { await g.p.evaluate(() => __pump(33)); await g.p.waitForTimeout(60); }
  await g.p.evaluate(async () => { window.I = await import('/js/game/index.js'); });
  for (const [k, x, y, z] of steps) {
    if (k === 'at') await g.p.evaluate(([x, z]) => { const p = I.player.position; C.camera.position.x += x - p.x; C.camera.position.z += z - p.z; p.set(x, p.y, z); I.st.target = null; I.G.moving = false; }, [x, y]);
    if (k === 'run') console.log('run', JSON.stringify(await g.p.evaluate(x))?.slice(0, 3000));
    if (k === 'go') for (let i = 0; i < x; i += 30) { await g.step(Math.min(30, x - i), false); await g.p.waitForTimeout(40); }
    if (k === 'see') await g.step(x, true);
    if (k === 'wait') await g.p.waitForTimeout(x);
    if (k === 'shot') { const r = (await g.step(2, true)).at(-1); await g.p.screenshot({ path: out + x + '.jpg', type: 'jpeg', quality: 84 }); console.log('shot', x, r.join(' ')); }
    if (k === 'walk') console.log('walk', JSON.stringify(await g.p.evaluate(async ([x, z, s]) => { let n = 0; for (; n < s * 30; n++) { const p = I.player.position; if (Math.hypot(p.x - x, p.z - z) < .8) break; if (n % 10 === 0 && !I.st.dead) { I.moveTo.set(x, 0, z); I.G.moving = true; I.st.target = null; } window.__draw = false; __pump(); if (n % 30 === 0) await new Promise(r => setTimeout(r, 5)); } const p = I.player.position; return [n / 30, +p.x.toFixed(1), +p.z.toFixed(1), Math.round(I.st.hp)]; }, [x, y, z || 30])));
  }
} catch (e) { console.log('FAIL', e.message.slice(0, 600)); await g.p.screenshot({ path: out + '_fail.jpg', type: 'jpeg' }).catch(() => {}); }
console.log('errors', g.errs.length, [...new Set(g.errs)].slice(0, 8).join('\n')); console.log('sec', (Date.now() - t0) / 1000); await g.close();
