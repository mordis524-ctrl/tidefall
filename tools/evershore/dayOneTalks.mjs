// DAY ONE's talks, a picture of every line and of what comes before it (switch `bigTalk`).      THREE_DIR=<node_modules/three> node tools/evershore/dayOneTalks.mjs <folder> <steps: go look her crab won fire dusk bite big stare eat promise night>
//   CUES=1 = also pictures while a line waits      NEW= / OLD= = more switches on or off      TRY=1 = the second answer
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [out, ...steps] = process.argv.slice(2), E = process.env; fs.mkdirSync(out, { recursive: true });
const G = await open(REPO, `?play&zone=homeIsland&lvl=1&evershore&day=${steps[0]}${E.NEW ? '&new=' + E.NEW : ''}${E.OLD ? '&old=' + E.OLD : ''}`, { w: +(E.W || 960), h: +(E.H || 540) }), p = G.p; p.setDefaultTimeout(900000);
try { await G.load(900); } catch (e) { console.log(String(e).slice(0, 2500)); await G.close(); process.exit(1); }
const shot = async n => { await G.step(1, true); await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 84, timeout: 240000 }); await p.evaluate(() => { window.__draw = false; }); };
const S = () => p.evaluate(() => { const q = tfLand.town.quests, t = q?.talking ? q.talk.state : null; return { s: tfDay.step, line: t && t.scene + '.' + t.n, hush: !!t?.hush, answers: t?.answers.length || 0, big: !!tfDay.big?.on }; });
await G.step(10, false);
for (const [n, step] of steps.entries()) {
  if (n) { await p.evaluate(s => tfDay.jump(s), step); await G.step(5, false); } if (step === 'her') await p.evaluate(() => { tfLand.go(9.4, 53.2); }); let s = await S(), last = '', k = 0, c = 0; for (let i = 0; i < 90 && !s.line; i++) { await G.step(5, false); s = await S(); }
  for (let i = 0; i < 400 && s.line; i++) {
    if (s.hush) { if (E.CUES && c++ % 4 === 0) await shot(`${step}_${String(k).padStart(2, '0')}_cue${c}`); await G.step(8, false); }
    else { c = 0; if (s.line !== last) { last = s.line; await G.step(24, false); k++; s = await S(); await shot(`${step}_${String(k).padStart(2, '0')}_${s.line.replace(/\./g, '_')}`); console.log(step, s.line, s.big ? 'big' : 'small'); } if (s.answers) { await shot(`${step}_answers`); await p.keyboard.press('Digit' + (E.TRY ? 2 : 1)); await G.step(26, false); } else await p.keyboard.press('Enter'); await G.step(6, false); } s = await S(); if (s.s !== step && !s.line) break;
  }
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined|accounts\.google/.test(e)).slice(0, 12).join('\n') || 'no errors'); await G.close();
