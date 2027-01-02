// THE FAR DOCK (js/evershore/dayThree/farDock.js), pictures and states.  THREE_DIR=<node_modules/three> node tools/evershore/farDock.mjs <folder> <steps...>      PART=far | blue      Q=&more
//   shot:name   run:30   film:name,count,frames   until:<js, d = tfDock> (at most 1500 frames)   next = press through the line   js:<code>
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [out, ...steps] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const G = await open(REPO, `?play&zone=newBellwake&lvl=1&new=evershore${process.env.Q || ''}&dock=${process.env.PART || 'far'}`, { w: +(process.env.W || 960), h: +(process.env.H || 540) }), p = G.p; p.setDefaultTimeout(600000);
try { await G.load(900); } catch (e) { console.log(String(e).slice(0, 2500)); process.exit(1); }
const shot = async n => { await G.step(1, true); await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 84, timeout: 240000 }); };
for (const s of steps) {
  const i = s.indexOf(':'), k = i < 0 ? s : s.slice(0, i), a = i < 0 ? '' : s.slice(i + 1);
  if (k === 'shot') await shot(a); else if (k === 'run') await G.step(+a, false);
  else if (k === 'film') { const [n, c, f] = a.split(','); for (let j = 0; j < +c; j++) { await shot(n + String(j).padStart(2, '0')); await G.step(+f, false); } }
  else if (k === 'until') console.log('until', a, await p.evaluate(c => { const f = new Function('d', 'return ' + c); window.__draw = false; for (let i = 0; i < 1500; i++) { if (f(tfDock)) return i; __pump(); } return -1; }, a));
  else if (k === 'next') { await G.step(14, false); await p.evaluate(() => tfDock.talk.next()); await G.step(2, false); }
  else if (k === 'js') console.log(JSON.stringify(await p.evaluate(a => (0, eval)(a), a)));
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined|parallel_shader|accounts\.google/.test(e)).slice(0, 10).join('\n') || 'no errors'); await G.close(); process.exit(0);
