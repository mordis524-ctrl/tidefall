// What a fall costs, without a browser.  node tools/open/falls.mjs
import { FALL as F } from '../../js/data/openCombat.js'; import fs from 'fs';
const src = fs.readFileSync(new URL('../../js/openCamera/jump.js', import.meta.url), 'utf8').match(/export const hurtBy = (.*);/)[1], hurtBy = new Function('F', 'return ' + src)(F); let bad = 0; const ok = (w, y, m = '') => { if (!y) bad++; console.log((y ? 'ok    ' : 'WRONG ') + w + '   ' + m); };
console.log([2, 4, 5, 6, 8, 10, 12, 13.9, 14, 40].map(d => `${d} m: ${hurtBy(d) >= 1 ? 'dead' : Math.round(hurtBy(d) * 100) + '%'}`).join('   '));
ok('small ones are free', hurtBy(F.free) === 0 && hurtBy(-3) === 0); ok('far ones are deadly', hurtBy(F.dead) === 1 && hurtBy(99) === 1); let was = 0, up = true; for (let d = 0; d < 13.99; d += .1) { up &&= hurtBy(d) >= was; was = hurtBy(d); } ok('the deeper the worse, and never dead before', up && was < .9, (was * 100).toFixed(0) + '% just before');
process.exit(bad ? 1 : 0);
