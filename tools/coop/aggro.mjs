// WHO ENEMIES GO FOR, without a browser: small made-up fights against js/coop/aggro.js.   node tools/coop/aggro.mjs
import { createAggro } from '../../js/coop/aggro.js';
import { COOP } from '../../js/data/coop.js';
const A = createAggro(COOP.aggro); let bad = 0, seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const ok = (n, y, m = '') => { if (!y) bad++; console.log((y ? 'ok    ' : 'WRONG ') + n, m); };
const foe = (x, z, o = {}) => ({ g: { position: { x, z } }, def: {}, max: 100, hp: 100, ...o });
const run = (foes, H, s, each) => { for (let t = 0; t < s; t += 1 / 30) { each?.(t); for (const e of foes) A.think(e, H, foes, 1 / 30); } };
const on = f => [f.filter(e => !e.prey).length, f.filter(e => e.prey).length];
// packs
for (const n of [2, 3, 5, 8, 12, 40]) { const f = Array.from({ length: n }, () => foe(rnd() * 3, rnd() * 3)); run(f, [{ x: 0, z: 0 }, { x: 5, z: 0 }], 4); const [a, b] = on(f), most = n < 3 ? n : Math.ceil(n * 2 / 3); ok(`${n} enemies, both heroes near: at most ${most} on one`, a <= most && b <= most, `${a}/${b}`); }
{ const f = Array.from({ length: 9 }, () => foe(rnd() * 6, rnd() * 3)), H = [{ x: 0, z: 0 }, { x: 5, z: 0 }]; run(f, H, 3); let flips = 0; let was = f.map(e => e.prey); run(f, H, 20, () => { f.forEach((e, i) => { if (e.prey !== was[i]) { flips++; was[i] = e.prey; } }); }); ok('nobody runs back and forth while the heroes stand still', !flips, flips + ' changes in 20 s'); }
{ const f = Array.from({ length: 9 }, () => foe(rnd() * 3, rnd() * 3)); run(f, [{ x: 0, z: 0 }, { x: 30, z: 0 }], 3); ok('the heroes far apart: all of them stay with the near one', on(f)[0] === 9, on(f).join('/')); }
{ const e = foe(1, 0, { up: .2 }); e.prey = false; run([e], [{ x: 9, z: 0 }, { x: 1.5, z: 0 }], 2); const held = e.prey === false; e.up = 0; run([e], [{ x: 9, z: 0 }, { x: 1.5, z: 0 }], 1); ok('nobody turns with his weapon up', held && e.prey === true); }
// elites
{ const e = foe(0, 0, { elite: {}, max: 600 }), H = [{ x: 1, z: 0 }, { x: 6, z: 0 }]; run([e], H, 4); const first = e.prey; run([e], H, 6, t => { if (Math.floor(t * 2) !== Math.floor((t - 1 / 30) * 2)) { A.blame(e, 10, false); A.blame(e, 20, true); } }); const then = e.prey;
  run([e], H, 8, t => { if (Math.floor(t * 2) !== Math.floor((t - 1 / 30) * 2)) { A.blame(e, 20, false); A.blame(e, 18, true); } }); const even = e.prey; run([e], H, 40); ok('an elite: the closest, then who hurt it most; about even = it stays; left alone = the closest again', first === false && then === true && even === true && e.prey === false, [first, then, even, e.prey]); }
{ const e = foe(0, 0, { elite: {}, max: 600 }), H = [{ x: 1, z: 0 }, { x: 14, z: 0 }]; run([e], H, 8, () => A.blame(e, 5, true)); ok('it does not chase somebody far away past the hero beside it', e.prey === false); }
{ const e = foe(0, 0, { elite: {}, max: 600 }), H = [{ x: 1, z: 0 }, { x: 4, z: 0 }]; let n = 0, was; run([e], H, 60, t => { A.blame(e, 5, Math.floor(t) % 2 === 1); if (was !== undefined && e.prey !== was) n++; was = e.prey; }); ok('even when both hit it in turns it changes its mind at most every 2.5 s', n <= 24, n + ' changes in 60 s'); }
// bosses
const fight = (H, hurt, shared = 0) => { const e = foe(0, 0, { def: { boss: true }, type: 'captain', max: 5000 }), turns = []; let bad = 0;
  for (let s = 0; s < 30; s++) { const len = 1 + Math.floor(rnd() * 3), who = []; for (let m = 0; m < len; m++) { e.act = { kind: rnd() < shared ? 'W' : 'melee' }; e.more = false; run([e], H, 1, () => { A.blame(e, hurt[0], false); A.blame(e, hurt[1], true); }); who.push(e.prey); e.more = m < len - 1; e.act = null; run([e], H, .3); }
    if (new Set(who).size > 1) bad++; turns.push(who[0]); run([e], H, 1.4); } let row = 1, most = 1; for (let i = 1; i < turns.length; i++) { row = turns[i] === turns[i - 1] ? row + 1 : 1; most = Math.max(most, row); } return { bad, most, share: turns.filter(Boolean).length / turns.length }; };
{ const r = fight([{ x: 1, z: 0 }, { x: 2, z: 1 }], [5, 5]); ok('a boss never turns in the middle of a string, and takes at most two strings on one hero', !r.bad && r.most <= 2, JSON.stringify(r)); ok('about even heroes: about even turns', r.share > .35 && r.share < .65); }
{ const r = fight([{ x: 1, z: 0 }, { x: 8, z: 1 }], [1, 9]); ok('one hero far stronger: more turns for him, never all', !r.bad && r.most <= 2 && r.share > .6 && r.share < .8, JSON.stringify(r)); }
{ const e = foe(0, 0, { def: { boss: true }, type: 'captain', max: 5000 }); run([e], [{ x: 1, z: 0 }, { x: 9, z: 0 }], 1); run([e], [{ x: 20, z: 0 }, { x: 2, z: 0 }], 2); const before = e.prey; run([e], [{ x: 20, z: 0 }, { x: 2, z: 0 }], 3); ok('a boss led away for too long takes the hero he can reach', before === false && e.prey === true); }
console.log(bad ? bad + ' wrong' : 'all good'); process.exit(bad ? 1 : 0);
