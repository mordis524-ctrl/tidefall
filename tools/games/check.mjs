// Are the odds on Merry's wall true, and does the house keep about 2 in 100 even against somebody who plays perfectly?  node tools/games/check.mjs
import * as C from '../../js/games/chance.js';
const bad = [], near = (n, v, a, b) => { const ok = v >= a && v <= b; console.log((ok ? 'ok  ' : 'BAD ') + n + ' ' + v.toFixed(4)); if (!ok) bad.push(n); };
// Nine Lamps, exactly: every way the three lights can lie, the hint, and the best next move
const deals = []; for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) for (let c = b + 1; c < 9; c++) deals.push([a, b, c]);
function best(world, found, pays) {                       // world = [[lit set, weight], ...] still possible. The most a leaf can bring from here
  const all = world.reduce((s, w) => s + w[1], 0), stop = found ? pays[found - 1] : 0; if (found === 3) return stop; let go = 0;
  for (const n of [C.LAMPS.near, 0, 1]) { if (world.used?.includes(n)) continue; const next = world.filter(w => w[0].includes(n)); next.used = [...(world.used || []), n]; const p = next.reduce((s, w) => s + w[1], 0) / all; if (p) go = Math.max(go, p * best(next, found + 1, pays)); }
  return Math.max(stop, go);
}
near('Nine Lamps, best play', best(Object.assign(deals.map(d => [d, 1]), {}), 0, C.LAMPS.pays), .975, .985);
let v = 0; for (const says of ['lit', 'dark']) { const w = deals.map(d => [d, (d.includes(C.LAMPS.near) === (says === 'lit') ? C.LAMPS.truth : 1 - C.LAMPS.truth)]), p = w.reduce((s, x) => s + x[1], 0) / deals.length; v += p * best(w, 0, C.LAMPS.please); }
near('Nine Lamps with please, best play', v, .95, .985);
C.SNAILS.forEach((s, i) => near('Derby, ' + s.name + ', the right word', C.derbyOdds({ snail: i, word: s.loves })[i] * C.derbyPays(i), .96, .985));
C.SNAILS.forEach((s, i) => near('Derby, ' + s.name + ', no word', C.derbyOdds()[i] * C.derbyPays(i), .74, .96));
// Tell Me a Lie: play it many times with the best simple plan
let sum = 0; const N = 200000; for (let n = 0; n < N; n++) { const r = C.lieRound(); let you = 0, he = C.LIE.head; for (let k = 0; k < 3; k++) { const t = r.tell(you < he); you += t.points; he += t.merry; const m = r.merry(), c = r.call(m, m.blinks); you += c.you; he += c.merry; } sum += you > he ? C.LIE.pays : you === he ? 1 : 0; }
near('Tell Me a Lie, a careful player', sum / N, .79, 1.02);
let fly = 0; for (let i = 0; i < 1e5; i++) fly += C.derbyRace().flies; near('one race in fifty a snail flies', fly / 1e5, .018, .022);
console.log(bad.length ? bad.length + ' bad' : 'all odds are true'); process.exit(bad.length ? 1 : 0);
