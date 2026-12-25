// The rules of the 3-hit attack, checked without a browser.  node tools/open/combo.mjs
import { createCombo } from '../../js/openCamera/combo.js'; import { BEAT, SWINGS } from '../../js/data/openCombat.js';
let bad = 0; const ok = (what, yes, more = '') => { if (!yes) bad++; console.log((yes ? 'ok   ' : 'WRONG') + ' ' + what + (more ? '  ' + more : '')); };
// plan = [[second, 'light' | 'heavy', down?]]
function run(plan, seconds, fps = 60) { const c = createCombo(), swings = [], P = [...plan]; let power = 0, good = 0; for (let i = 0; i < seconds * fps; i++) { const now = i / fps; while (P.length && P[0][0] <= now + 1e-6) { const [, k, how = 'tap'] = P.shift(); if (how !== 'up') c.press(k); if (how !== 'down') c.release(k); } for (const e of c.step(1 / fps)) { if (e.swing) swings.push(e.swing); if (e.hit) { power += e.power; good += e.good ? 1 : 0; } } } return { swings, power, good, dps: power / seconds * BEAT }; }
const L = (...t) => t.map(x => [x, 'light']), is = (r, s) => r.swings.join(' ') === s, says = r => r.swings.join(' ');
let r;
ok('one press is one swing', is(r = run(L(0), 3), 'light1'), says(r));
ok('three calm presses are the three hits', is(r = run(L(0, .4, .8), 4), 'light1 light2 light3'), says(r));
ok('three presses as fast as fingers go are the same three hits', is(r = run(L(0, .05, .1), 4), 'light1 light2 light3'), says(r));
ok('hammering ten times in a second never breaks the row', /^(light1 light2 light3 ?)+/.test(says(r = run(L(...Array.from({ length: 30 }, (_, i) => i * .1)), 3))) && r.swings.every((s, i) => s === 'light' + (i % 3 + 1)), says(r));
ok('if he stops pressing, he stops', is(r = run(L(0, .4), 4), 'light1 light2'), says(r));
ok('holding goes on and on', (r = run([[0, 'light', 'down']], 5.9)).swings.every((s, i) => s === 'light' + (i % 3 + 1)) && r.swings.length === 12, r.swings.length + ' swings in 6 s');
ok('letting go ends it after the swing he is in', is(r = run([[0, 'light', 'down'], [.5, 'light', 'up']], 4), 'light1 light2'), says(r));
ok('from pressing to holding in the middle of the row', is(r = run([[0, 'light'], [.4, 'light'], [.8, 'light', 'down'], [2.2, 'light', 'up']], 5), 'light1 light2 light3 light1 light2'), says(r));
ok('from holding to pressing', is(r = run([[0, 'light', 'down'], [.6, 'light', 'up'], [.8, 'light']], 5), 'light1 light2 light3'), says(r));
ok('light, light, heavy ends in the big one', is(r = run([[0, 'light'], [.4, 'light'], [.8, 'heavy']], 4), 'light1 light2 heavy3'), says(r));
ok('light, heavy, heavy', is(r = run([[0, 'light'], [.4, 'heavy'], [1.2, 'heavy']], 4), 'light1 heavy2 heavy2'), says(r));
ok('heavy held goes on with heavy ones', (r = run([[0, 'heavy', 'down']], 5)).swings.every(s => s === 'heavy1') && r.swings.length > 5, says(r));
ok('heavy pressed while light is held: that one heavy hit, then on', says(r = run([[0, 'light', 'down'], [.5, 'heavy']], 3)).startsWith('light1 light2 heavy3 light1'), says(r));
{ let seed = 3, bad2 = ''; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, c = createCombo(); for (let i = 0; i < 200000 && !bad2; i++) { const q = R(); if (q < .03) c.press(R() < .5 ? 'light' : 'heavy'); else if (q < .06) c.release(R() < .5 ? 'light' : 'heavy'); else if (q < .07) c.stop(); else if (q < .071) c.letGo(); for (const e of c.step(1 / 60)) if (!SWINGS[e.swing || e.hit]) bad2 = JSON.stringify(e); } ok('an hour of wild pressing, dodging and letting go never asks for a hit that does not exist', !bad2, bad2); }
const hold = run([[0, 'light', 'down']], 30).dps, heavy = run([[0, 'heavy', 'down']], 32).dps, beats = []; { let t = 0; for (let i = 0; t < 30; i++) { beats.push([t, 'light']); t += SWINGS['light' + (i % 3 + 1)].long; } } const press = run(beats, 30), wild = run(L(...Array.from({ length: 300 }, (_, i) => i * .1)), 30).dps;
console.log(`\nDamage a second against one enemy, 1.00 = the automatic swing of today:  held light ${hold.toFixed(2)}, held heavy ${heavy.toFixed(2)}, pressed in rhythm ${press.dps.toFixed(2)}, hammered ${wild.toFixed(2)}`);
ok('holding is as strong as today', Math.abs(hold - 1) < .06); ok('good rhythm gives about 10% more', press.dps / hold > 1.05 && press.dps / hold < 1.12, 'x' + (press.dps / hold).toFixed(3)); ok('hammering is never worse than holding', wild >= hold - .01); ok('heavy held is fair too', Math.abs(heavy - 1) < .1);
for (const fps of [30, 120, 144]) ok('the same at ' + fps + ' pictures a second', Math.abs(run([[0, 'light', 'down']], 30, fps).dps - hold) < .035, run([[0, 'light', 'down']], 30, fps).dps.toFixed(3));
process.exit(bad ? 1 : 0);
