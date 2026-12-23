// PET BATTLES, thinking. Used by the handlers and by the checker (tools/pets/check-battles.mjs). Pure, like the rules.
//   plans(b)                          both sides' chances, thinking two rounds ahead without knowing the other's choice: [[{c, p}...], [{c, p}...]]
//   decide(b, side, {roll, bold})     one choice out of them. bold 0 = plays everything, 1 = the best only
//   answer(b, side, theirs, ...)      the best reply when a thought bubble says what is coming
//   obvious(b, side)                  the biggest number, every time (this must lose)
import { FIGHTERS } from '../data/petBattles.js';
import { choices, copy, front, matchup, play, preview, sendIn } from './rules.js';

const M = { strong: .14, weak: -.14, even: 0 };
function worth(b, s) {
  const S = b.sides[s]; let n = 0; for (const p of S.pets) if (!p.nap) n += .42 + (p.max - p.tired) / p.max;
  const f = S.pets[S.front]; n += S.snacks * .16 + (b.star === s ? .24 : 0) + (S.guard ? .13 : 0) + (S.shown ? 0 : .12) + (f.nap ? 0 : (f.warm ? .13 : 0) - (f.soft ? .1 : 0) - (f.cross ? .08 : 0) - f.drowsy * .05); return n;
}
export function value(b) {
  if (b.over) return b.winner === 0 ? 9 : -9; const x = front(b, 0), y = front(b, 1);
  return worth(b, 0) - worth(b, 1) + (x.nap || y.nap ? 0 : M[matchup(x.id, y.id)]);
}
// who comes next: the one who stands best against the pet that is there
export function bestNext(b, s) {
  const S = b.sides[s], you = front(b, 1 - s); let best = -1, top = -9;
  S.pets.forEach((p, i) => { if (p.nap || i === S.front) return; const v = (you.nap ? 0 : M[matchup(p.id, you.id)] * 3) + (p.max - p.tired) / p.max; if (v > top) { top = v; best = i; } }); return best;
}
const settle = b => { if (b.over) return b; const n = [0, 1].map(s => b.waits[s] ? bestNext(b, s) : -1); n.forEach((to, s) => { if (to >= 0) sendIn(b, s, to, null); }); return b; };
const after = (b, x, y) => { const n = copy(b); play(n, [x, y], null); return settle(n); };
const HIT = { kind: 'move', i: 0 };
// the second round, looked at with fewer eyes: three sensible things on each side, the worst of the other's for my best
function ahead(b) {
  if (b.over) return value(b); const pick = s => { const C = choices(b, s), out = []; let best = null, top = -1; for (const c of C) { const v = c.kind === 'grand' ? 99 : c.kind === 'move' ? preview(b, s, c).tires : 0; if (v > top) { top = v; best = c; } } out.push(best);
    const f = front(b, s), m = matchup(f.id, front(b, 1 - s).id), w = C.find(c => c.kind === 'swap' && matchup(b.sides[s].pets[c.to].id, front(b, 1 - s).id) !== 'weak'); if (w && (m === 'weak' || f.tired / f.max > .7)) out.push(w); else { const h = C.find(c => c.kind === 'move' && FIGHTERS[f.id].moves[c.i].job === 'help'); if (h) out.push(h); } return out; };
  const X = pick(0), Y = pick(1); let lo = -99, hi = 99;
  const V = X.map(x => Y.map(y => { const n = copy(b); play(n, [x, y], null); return value(n); }));
  for (const r of V) lo = Math.max(lo, Math.min(...r)); for (let j = 0; j < Y.length; j++) hi = Math.min(hi, Math.max(...V.map(r => r[j]))); return (lo + hi) / 2;
}
export function table(b, deep = true) { const X = choices(b, 0), Y = choices(b, 1); return { X, Y, V: X.map(x => Y.map(y => { const n = after(b, x, y); return deep ? ahead(n) : value(n); })) }; }
// two players who know each other well: how often each choice should come (regret matching)
export function plans(b, deep = true, rounds = 160) {
  const { X, Y, V } = table(b, deep), n = X.length, m = Y.length, rx = new Float64Array(n), ry = new Float64Array(m), sx = new Float64Array(n), sy = new Float64Array(m), px = new Float64Array(n), py = new Float64Array(m);
  const mix = (r, p, k) => { let t = 0; for (let i = 0; i < k; i++) t += p[i] = Math.max(0, r[i]); for (let i = 0; i < k; i++) p[i] = t > 0 ? p[i] / t : 1 / k; };
  for (let q = 0; q < rounds; q++) {
    mix(rx, px, n); mix(ry, py, m); let ev = 0; const ux = new Float64Array(n), uy = new Float64Array(m);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { ux[i] += V[i][j] * py[j]; uy[j] += V[i][j] * px[i]; } for (let i = 0; i < n; i++) ev += ux[i] * px[i];
    for (let i = 0; i < n; i++) { rx[i] = Math.max(0, rx[i] + ux[i] - ev); sx[i] += px[i] * (q + 1); } for (let j = 0; j < m; j++) { ry[j] = Math.max(0, ry[j] + ev - uy[j]); sy[j] += py[j] * (q + 1); }
  }
  const done = (C, s) => { const t = s.reduce((a, v) => a + v, 0); return C.map((c, i) => ({ c, p: s[i] / t })); }; return [done(X, sx), done(Y, sy)];
}
export function draw(list, roll) { let r = roll(); for (const { c, p } of list) if ((r -= p) <= 0) return c; return list.at(-1).c; }
export function decide(b, s, { roll, bold = 0 }) { const P = plans(b)[s].filter(x => x.p > .02 + bold * .1); const t = P.reduce((a, x) => a + x.p, 0); return draw((t ? P : plans(b)[s]).map(x => ({ c: x.c, p: x.p / (t || 1) })), roll); }
export function answer(b, s, theirs) { let best = null, top = -99; for (const c of choices(b, s)) { const v = ahead(after(b, s ? theirs : c, s ? c : theirs)) * (s ? -1 : 1); if (v > top) { top = v; best = c; } } return best; }
export function obvious(b, s) { let best = HIT, top = -1; for (const c of choices(b, s)) { const v = c.kind === 'grand' ? 99 : c.kind === 'move' ? preview(b, s, c).tires : -1; if (v > top) { top = v; best = c; } } return best; }
