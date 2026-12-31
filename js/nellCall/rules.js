// NELL'S POWERS, the rules without a picture: is she with him, what do her upgrades change, how full is her flame. Pure: no three.js, no page, so tools/souls/call-rules.mjs can check every line of the soul board.
import { FILL, HEAL, SPLASH, SURGE, WET } from '../data/nellCall.js';
import { numbersOf, upgraded } from '../soulBoard/rules.js';

export const withHim = board => !!board && (board.left === 'nell' || board.right === 'nell');
const N = key => numbersOf('nell', key);
// everything her powers do for this board, in plain numbers. percent = of a normal sword hit
export function powersOf(board) {
  const has = k => upgraded(board, 'nell', k);
  return {
    heal: { share: (has('warm') ? N('warm') : N('ability')).n / 100, guard: has('calm') ? { less: N('calm').n / 100, sec: N('calm').sec } : null, percent: has('crash') ? N('crash').n : has('rough') ? N('rough').n : 0, r: HEAL.r, rest: HEAL.rest },
    surge: { percent: N('ultimate').n, back: has('tide') ? (has('high') ? N('high').n : N('tide').n) / 100 : 0, drag: has('drag') ? N('drag').sec : 0, stun: SURGE.stun },
    wet: { sec: has('wet') ? N('wet').sec : N('wet').was, percent: has('flood') ? N('flood').n : N('wet').n },
    splash: { r: SPLASH.r * (has('wide') ? SPLASH.wide : 1), every: has('quick') ? SPLASH.quick : SPLASH.every, most: has('heavy') ? SPLASH.big : SPLASH.most, elites: has('heavy'), air: has('fall') ? N('fall').n / 100 : 0 },
  };
}
export const wetSec = WET.sec;
// her flame, 0 to 1
export function createFlame(v = 0) {
  const me = { v: Math.min(1, Math.max(0, +v || 0)), get full() { return me.v >= 1; }, add(kind) { const was = me.v; me.v = Math.min(1, me.v + (FILL[kind] || 0)); return was < 1 && me.v >= 1; }, use() { if (!me.full) return false; me.v = 0; return true; } }; return me;
}
// may this enemy be thrown into the air by the splash? Never a boss, a giant, or somebody who moves by a story of his own
export const flies = (e, S) => !e.def?.boss && !e.def?.giant && !e.valeThink && !e.lab && (S.elites || !e.elite) && (e.def?.size || 1) <= S.most;
