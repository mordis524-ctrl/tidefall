// DAY TWO ON NOLAN'S ISLAND (switch `dayTwo`), pictures and states of any step.  THREE_DIR=<node_modules/three> node tools/evershore/dayTwo.mjs <folder> <steps...>      STEP=fire | first | edge | way | dawn | rain      Q=&more
//   shot:name   run:30 (frames)   film:name,count,frames   until:<js, d = tfDay2> (at most 900 frames)   next = press through the line   js:<code>   state
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [out, ...steps] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const G = await open(REPO, `?play&zone=homeIsland&lvl=2&evershore&new=dayTwo${process.env.Q || ''}&two=${process.env.STEP || 'fire'}`, { w: +(process.env.W || 960), h: +(process.env.H || 540) }), p = G.p; p.setDefaultTimeout(600000);
try { await G.load(600); } catch (e) { console.log(String(e).slice(0, 2500)); process.exit(1); } console.log('loaded', G.errs.slice(0, 6).join('\n'));
const shot = async n => { await G.step(1, true); await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 84, timeout: 240000 }); };
const state = () => p.evaluate(() => { const d = tfDay2, P = tfLand.player.position, r = v => +v.toFixed(1); return { step: d.step, black: d.black, line: d.line?.key || null, raft: d.raft, crabs: d.crabs.at, wave: d.crabs.wave, hero: [r(P.x), r(P.z)], her: [r(d.people.she.root.position.x), r(d.people.she.root.position.z), d.people.she.root.visible], kid: [d.crabs.kid.her.root.visible, r(d.crabs.kid.her.root.position.x), r(d.crabs.kid.her.root.position.z)], him: tfDay.him.now, rain: r(d.storm.k), hp: Math.round(tfLand.st.hp), corner: document.querySelector('#qTrack')?.innerText || '' }; });
for (const s of steps) {
  const i = s.indexOf(':'), k = i < 0 ? s : s.slice(0, i), a = i < 0 ? '' : s.slice(i + 1);
  if (k === 'shot') await shot(a); else if (k === 'run') await G.step(+a, false); else if (k === 'state') console.log(JSON.stringify(await state()));
  else if (k === 'film') { const [n, c, f] = a.split(','); for (let j = 0; j < +c; j++) { await shot(n + String(j).padStart(2, '0')); await G.step(+f, false); } }
  else if (k === 'until') console.log('until', a, await p.evaluate(c => { const f = new Function('d', 'return ' + c); window.__draw = false; for (let i = 0; i < 900; i++) { if (f(tfDay2)) return i; __pump(); } return -1; }, a));
  else if (k === 'next') { await G.step(14, false); await p.evaluate(() => tfDay2.people.talk.next()); await G.step(2, false); }
  else if (k === 'js') console.log(JSON.stringify(await p.evaluate(a => (0, eval)(a), a)));
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined|parallel_shader|accounts\.google/.test(e)).slice(0, 10).join('\n') || 'no errors'); await G.close(); process.exit(0);
