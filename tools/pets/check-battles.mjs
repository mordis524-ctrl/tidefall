// Proves what docs/design/pet-battles.md asks of the pet battles:   node tools/pets/check-battles.mjs [battles, 8000] [place]
//   every pet wins 45 to 55 in 100 · every move is the best choice sometimes · "always hit" loses to "think and swap" two times out of three
// The full run of the plan is 200000 (about half an hour). Both sides think two rounds ahead and don't know what the other will do.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { FIGHTERS, PERSONALITY_OF, PERSONALITIES, PLACES, RULES } from '../../js/data/petBattles.js';
import { choices, copy, front, mood, newBattle, play, sendIn } from '../../js/battles/rules.js';
import { answer, bestNext, decide, draw, obvious, plans } from '../../js/battles/mind.js';
import { PETS } from '../../js/data/pets.js';

const IDS = Object.keys(FIGHTERS), dice = seed => { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const shuffle = (l, r) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const team = r => shuffle(IDS, r).slice(0, 3).map(id => ({ id }));
const STYLES = {
  think: null, hit: (b, s) => obvious(b, s),
  mash: (b, s) => choices(b, s).find(c => c.kind === 'grand') || { kind: 'move', i: 0 },
  any: (b, s, r) => { const C = choices(b, s); return C[Math.floor(r() * C.length)]; },
};
function battle(seed, styles, place, note, teams) {
  const r = dice(seed), b = newBattle({ teams: teams || [team(r), team(r)], place, seed }), start = b.sides.map(s => s.pets.map(p => p.id)); let guard = 0;
  while (!b.over) {
    if (++guard > 80) return { start, winner: -1, rounds: guard };
    const next = [0, 1].map(s => !b.waits[s] ? -1 : styles[s] === 'hit' || styles[s] === 'mash' ? b.sides[s].pets.findIndex(p => !p.nap) : bestNext(b, s)); next.forEach((to, s) => { if (to >= 0) sendIn(b, s, to); });   // both choose before either is seen
    const P = styles.includes('think') || styles.includes('read') ? plans(b) : null, c = [null, null];
    for (const s of [0, 1]) if (styles[s] !== 'read') c[s] = STYLES[styles[s]] ? STYLES[styles[s]](b, s, r) : draw(P[s], r);
    for (const s of [0, 1]) if (styles[s] === 'read') { const o = 1 - s, seen = mood(b, o, c[o]); /* he sees the bubble and believes it */ const m = P[o].map(x => ({ ...x, p: x.p * (moodOf(b, o, x.c) === seen.mood ? 9 : .25) })), top = m.sort((a, z) => z.p - a.p)[0].c; c[s] = answer(b, s, top); }
    if (note && P) for (const s of [0, 1]) note(b, s, P[s], c[s]);
    const before = note ? copy(b) : null, ev = play(b, c); if (note) note(before, -1, ev, c);
  }
  return { start, winner: b.winner, rounds: b.round, shown: b.sides.filter(s => s.shown).length };
}
const moodOf = (b, s, c) => { const x = copy(b); x.seed = 0; return c.kind === 'move' ? FIGHTERS[front(b, s).id].moves[c.i].mood : c.kind; };

function run({ from, to, place, kind }) {
  const out = { pets: {}, solo: {}, duo: {}, moves: {}, rounds: 0, n: 0, lost: 0, shown: 0, wins: 0, kinds: {}, first: 0 }, add = (o, k, w, n = 1) => { (o[k] ||= [0, 0])[0] += w; o[k][1] += n; };
  for (let i = from; i < to; i++) {
    if (kind === 'even') {
      const note = (b, s, P, c) => { if (s < 0) return; const id = front(b, s).id; let best = P[0]; for (const x of P) if (x.p > best.p) best = x; for (const x of P) { const k = x.c.kind === 'move' ? id + '.' + FIGHTERS[id].moves[x.c.i].id : x.c.kind === 'grand' ? id + '.grand' : x.c.kind; const m = out.moves[k] ||= [0, 0, 0]; m[0] += x === best; m[1] += x.p; m[2]++; } add(out.kinds, c.kind === 'move' ? FIGHTERS[id].moves[c.i].job : c.kind, 1); };
      const R = battle(i * 7919 + 13, ['think', 'think'], place, note); out.n++; out.rounds += R.rounds; out.shown += R.shown || 0; if (R.winner < 0) { out.lost++; continue; } out.first += R.winner === 0;
      for (const s of [0, 1]) for (const id of R.start[s]) { add(out.pets, id, R.winner === s ? 1 : 0); if (!R.start[1 - s].includes(id)) add(out.solo, id, R.winner === s ? 1 : 0); }
      for (const s of [0, 1]) add(out.duo, 'lead ' + R.start[s][0], R.winner === s ? 1 : 0);
    } else { const me = i & 1, st = kind.split('/'), styles = me ? [st[1], st[0]] : st, R = battle(i * 104729 + 7, styles, place); out.n++; out.rounds += R.rounds; if (R.winner < 0) out.lost++; else out.wins += R.winner === (me ? 1 : 0); }
  }
  return out;
}
const merge = (a, b) => { for (const [k, v] of Object.entries(b)) if (typeof v === 'number') a[k] = (a[k] || 0) + v; else if (Array.isArray(v)) a[k] = v.map((x, i) => x + (a[k]?.[i] || 0)); else a[k] = merge(a[k] || {}, v); return a; };

if (!isMainThread) { parentPort.postMessage(run(workerData)); }
else {
  const N = +(process.argv[2] || 8000), place = process.argv[3] || 'harbor', bad = [], pct = ([w, n]) => 100 * w / n, T = +(process.env.THREADS || 2);
  const go = (kind, n) => Promise.all(Array.from({ length: T }, (_, t) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { from: Math.floor(n * t / T), to: Math.floor(n * (t + 1) / T), place, kind } }); w.on('message', ok); w.on('error', no); }))).then(l => l.reduce(merge, {}));
  // the data itself
  for (const id of [...Object.keys(PETS), 'raven']) if (!PERSONALITIES[PERSONALITY_OF[id]]) bad.push(id + ' has no personality');
  const ring = []; for (let p = 'showoff'; !ring.includes(p); p = PERSONALITIES[p].beats) ring.push(p); if (ring.length !== 6) bad.push('the ring is not closed: ' + ring);
  for (const [id, f] of Object.entries(FIGHTERS)) { if (f.moves.length !== 4 || !f.grand || ['hit', 'help', 'prank', 'own'].some((j, i) => f.moves[i].job !== j)) bad.push(id + ' needs hit, help, prank, own and a grand move'); for (const m of [...f.moves, f.grand]) if (m.says.length > 62) bad.push(id + ' ' + m.name + ': too long for a button'); }
  // the same seed and the same choices give the same battle, and a battle survives being sent as text
  { const mk = () => newBattle({ teams: [[{ id: 'pip' }, { id: 'bud' }, { id: 'kip', friend: true }], [{ id: 'zip' }, { id: 'kip' }, { id: 'bud' }]], place, seed: 5 }), a = mk(); let b = mk(); const r = dice(3), A = [], B = [];
    for (let i = 0; i < 60 && !a.over; i++) { for (const s of [0, 1]) if (a.waits[s]) { const to = bestNext(a, s); A.push(...sendIn(a, s, to)); B.push(...sendIn(b, s, to)); } const c = [0, 1].map(s => STYLES.any(a, s, r)); mood(a, 1, c[1]); mood(b, 1, c[1]); A.push(...play(a, c)); b = JSON.parse(JSON.stringify(b)); B.push(...play(b, c)); }
    if (!a.over || JSON.stringify(A) !== JSON.stringify(B)) bad.push('a battle is not repeatable'); }
  const t0 = Date.now(), E = await go('even', N); console.log(`${N} battles at "${place}", both sides thinking two rounds ahead (${((Date.now() - t0) / 1000).toFixed(0)} s). ${(E.rounds / E.n).toFixed(1)} rounds each, ${(E.shown / E.n).toFixed(2)} grand moves, side one wins ${(100 * E.first / E.n).toFixed(1)}`);
  if (E.lost) bad.push(E.lost + ' battles never ended');
  console.log('\nwins with      on the team   against a team without   sent out first');
  for (const id of IDS) { const a = pct(E.pets[id]), s = pct(E.solo[id]), l = pct(E.duo['lead ' + id]); console.log(`  ${id.padEnd(12)} ${a.toFixed(1).padStart(6)}        ${s.toFixed(1).padStart(6)}                  ${l.toFixed(1).padStart(6)}`); const wide = 200 / Math.sqrt(4 * E.solo[id][1]) * (N < 6000 ? 1 : 0); /* a short run is only a rough look */ for (const v of [a, s]) if (v < 45 - wide || v > 55 + wide) bad.push(`${id} wins ${v.toFixed(1)}`); }
  console.log('\nmove                        best choice   played');
  for (const id of IDS) for (const m of [...FIGHTERS[id].moves, { id: 'grand' }]) { const [b, p, n] = E.moves[id + '.' + m.id] || [0, 0, 1]; console.log(`  ${(id + ' ' + (m.name || 'grand')).padEnd(27)} ${(100 * b / n).toFixed(1).padStart(5)}      ${(100 * p / n).toFixed(1).padStart(5)}`); if (100 * b / n < 3) bad.push(`${id}: "${m.name || 'grand'}" is almost never the best choice (${(100 * b / n).toFixed(1)})`); }
  for (const k of ['swap', 'snack']) { const [b, p, n] = E.moves[k]; console.log(`  ${k.padEnd(27)} ${(100 * b / n).toFixed(1).padStart(5)}      ${(100 * p / n).toFixed(1).padStart(5)}`); }
  console.log('\n  what is done in 100 rounds: ' + Object.entries(E.kinds).map(([k, [n]]) => k + ' ' + (100 * n / Object.values(E.kinds).reduce((a, v) => a + v[0], 0)).toFixed(0)).join(', '));
  const n2 = Math.max(600, N / 4 | 0); console.log('\nthink and swap against');
  for (const [k, name, need] of [['think/hit', 'always the biggest hit', 66.7], ['think/mash', 'always the first button', 66.7], ['think/any', 'whatever comes first', 66.7]]) { const r = await go(k, n2), w = 100 * r.wins / r.n; console.log(`  ${name.padEnd(26)} wins ${w.toFixed(1)}   (${(r.rounds / r.n).toFixed(1)} rounds)`); if (w < need) bad.push(`${name} loses only ${w.toFixed(1)} in 100`); }
  { const r = await go('read/think', n2); console.log(`  reading the thought bubbles against a handler who can't: wins ${(100 * r.wins / r.n).toFixed(1)}`); }
  console.log(bad.length ? '\nNOT GOOD YET:\n  ' + bad.join('\n  ') : '\npet battles: all good'); process.exit(bad.length ? 1 : 0);
}
