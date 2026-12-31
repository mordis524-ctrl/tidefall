// Nell's upgrades: does the fight do what the soul board says?   node tools/souls/call-rules.mjs      (rules only: js/nellCall/rules.js, js/soulBoard/rules.js)
import { SOULS } from '../../js/data/soulBoard.js'; import { fill, freshBoard, grow, join } from '../../js/soulBoard/rules.js'; import { createFlame, flies, powersOf, withHim } from '../../js/nellCall/rules.js';
const nell = SOULS.find(s => s.id === 'nell'); let bad = 0; const ok = (t, yes, more = '') => { if (!yes) bad++; console.log((yes ? 'ok     ' : 'WRONG  ') + t, more); };
const board = (...picks) => { const b = freshBoard(); b.memories = 99; join(b, 'nell'); for (const [spot, from, next] of picks) { fill(b, nell, spot, from); if (next) grow(b, nell, spot, from, next); } return b; };
ok('not with him before she joins', !withHim(freshBoard())); ok('with him right after', withHim(board()));
const p = powersOf(board()); ok('plain', p.heal.share === .15 && !p.heal.percent && !p.heal.guard && p.surge.percent === 400 && !p.surge.back && p.wet.sec === 6 && p.wet.percent === 30 && p.splash.every === 3 && !p.splash.air, JSON.stringify(p));
const r0 = p.splash.r; let q;
q = powersOf(board([0, 1])); ok('Wide Splash: twice as far', q.splash.r === r0 * 2 && q.splash.every === 3); q = powersOf(board([0, 1, 1])); ok('Quick Splash: every second hit', q.splash.every === 2 && q.splash.r === r0 * 2);
q = powersOf(board([0, 2])); ok('Heavy Splash: bigger ones too', q.splash.elites && flies({ elite: true, def: { size: 2 } }, q.splash) && !flies({ def: { boss: true } }, q.splash) && !flies({ def: { size: 2 } }, p.splash)); q = powersOf(board([0, 2, 1])); ok('Hard Fall: 25% more in the air', q.splash.air === .25);
q = powersOf(board([1, 1])); ok('Warm Water: 25%', q.heal.share === .25); q = powersOf(board([1, 1, 1])); ok('Safe Water: 20% less for 8 s', q.heal.guard?.less === .2 && q.heal.guard.sec === 8);
q = powersOf(board([1, 2])); ok('Rough Water: 60%', q.heal.percent === 60 && q.heal.share === .15); q = powersOf(board([1, 2, 1])); ok('Breaking Wave: 120%', q.heal.percent === 120);
q = powersOf(board([2, 1])); ok('Wet Blade: 12 s', q.wet.sec === 12 && q.wet.percent === 30); q = powersOf(board([2, 1, 1])); ok('Flood Blade: 60%', q.wet.percent === 60 && q.wet.sec === 12);
q = powersOf(board([2, 2])); ok('Undertow: half of the first', q.surge.back === .5 && !q.surge.drag); q = powersOf(board([2, 2, 1])); ok('High Tide: as much as the first', q.surge.back === 1); q = powersOf(board([2, 2, 2])); ok('Drag Down: together, stunned 2 s', q.surge.drag === 2 && q.surge.back === .5);
const f = createFlame(.99); ok('the flame says once that it is full', f.add('hit') === true && f.add('hit') === false && f.use() && !f.use() && f.v === 0);
console.log(bad ? bad + ' WRONG' : 'OK'); process.exit(bad ? 1 : 0);
