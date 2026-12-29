// STILL WATER: never the flat picture where the big weapon stands, and how long the real one takes.  node tools/screens/stillReal.mjs [folder for pictures]    THREE_DIR=<node_modules/three>  CLS=rogue
import { open } from '../speed/harness.mjs'; import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), pics = process.argv[2], cls = process.env.CLS || 'warrior'; if (pics) fs.mkdirSync(pics, { recursive: true });
const G = await open(REPO, `?play&zone=bloomland&lvl=14&cls=${cls}&new=nearAll,packHits,lowBlade,stillWater&noarrival&gear=all`, { w: 1600, h: 900 }), p = G.p; let bad = 0;
const ok = (what, yes, more = '') => { if (!yes) bad++; console.log((yes ? 'ok   ' : 'WRONG') + ' ' + what + '   ' + (typeof more === 'string' ? more : JSON.stringify(more))); };
await G.load(500);
// looks 60 times: is a flat picture in sight in the big spot, is the real one there, and since when
const look = (n = 60) => p.evaluate(async n => { const t = __real(), out = { flat: 0, real: null, slow: 0 }; for (let i = 0; i < n; i++) { const a = __real(); window.__draw = false; __pump(16); out.slow = Math.max(out.slow, Math.round(__real() - a));
  const tip = document.getElementById('tip'), box = tip.style.display === 'block' ? tip.querySelector('.tip3d') : document.querySelector('#weaponCard:not(.two) .wSlot .itemArt'); if (box) { const img = box.querySelector('img'), s = img && getComputedStyle(img); if (s && s.visibility !== 'hidden' && s.opacity !== '0' && img.checkVisibility()) out.flat++; if (box.classList.contains('on3d') && out.real === null) out.real = Math.round(__real() - t); }
  await new Promise(r => setTimeout(r, 16)); } return out; }, n);
const two = () => p.evaluate(() => document.getElementById('weaponCard').classList.contains('two')), bigOk = async (what, r) => { const t = await two(); ok(what, !r.flat && (t || r.real !== null), t ? 'two weapons, no turning one' : r); }, slot = i => p.locator('#bag .slot').nth(i);
await p.waitForTimeout(9000); await p.keyboard.press('KeyI'); await bigOk('opening the Bag', await look()); if (pics) await p.screenshot({ path: pics + '/open.png' });
for (const i of [1, 2, 3, 5]) { await slot(i).hover(); const r = await look(40); ok('pointing at weapon ' + i, !r.flat && r.real !== null, r); } if (pics) await p.screenshot({ path: pics + '/point.png' });
await p.mouse.move(700, 880); await bigOk('back to the one in his hand', await look());
if (!await two()) { await slot(4).click(); await p.mouse.move(700, 880); await bigOk('after another one was equipped', await look()); }
await p.evaluate(() => document.querySelector('[data-hub=skills]').click()); await look(10); await p.evaluate(() => document.querySelector('[data-hub=bag]').click()); await bigOk('Skills page and back', await look());
await p.keyboard.press('Escape'); await look(10); await p.keyboard.press('KeyI'); await bigOk('closed and opened again', await look());
// 3D fails: the picture is there
await p.evaluate(async () => { const { bag } = await import('/js/game/bagScreen.js'); bag.close3d(); HTMLCanvasElement.prototype.getContext = () => null; });
await slot(2).hover(); const f = await look(20); ok('3D fails: the flat picture stands in', f.flat > 0 && f.real === null, f);
const errs = [...new Set(G.errs)].filter(e => !/WebGL|value of undefined/i.test(e)); ok('no errors', !errs.length, errs.slice(0, 3).join(' | ')); console.log(bad ? bad + ' wrong' : 'all right'); await G.close(); process.exitCode = bad ? 1 : 0;
