// PET BATTLES, the rules. Pure: no drawing, no clock, no Math.random. Both sides' choices go in, a list of events comes out, so the
// same file runs a battle against a handler, a battle between two players (the host runs it, the guest sends its choice), and the checker.
//   const b = newBattle({ teams: [[{id:'pip'},{id:'bud'},{id:'kip'}], [...]], place: 'harbor', seed: 7 });
//   choices(b, side)                      everything that side may do now: {kind:'move', i} · {kind:'grand'} · {kind:'swap', to} · {kind:'snack'} · {kind:'next', to}
//   play(b, [mine, theirs])  -> events    one round. After a nap `b.waits[side]` is true: sendIn(b, side, to) -> events, before the next round
//   preview(b, side, choice)              what the button should say: {strong:'strong'|'weak'|'even', again, tires, off}
//   mood(b, side, choice)                 the picture in the thought bubble: true nine times out of ten
// A battle is plain data (JSON), and the seed inside it makes it repeatable.
import { FIGHTERS, PERSONALITIES, PERSONALITY_OF, PLACES, RULES as R } from '../data/petBattles.js';

export function roll(b) { b.seed = (b.seed + 0x6D2B79F5) | 0; let t = Math.imul(b.seed ^ b.seed >>> 15, 1 | b.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
export const matchup = (a, b) => { const p = PERSONALITY_OF[a], q = PERSONALITY_OF[b]; return PERSONALITIES[p].beats === q ? 'strong' : PERSONALITIES[q].beats === p ? 'weak' : 'even'; };
const TIMES = { strong: R.strong, weak: R.weak, even: 1 }, ids = Object.keys(FIGHTERS), TABLE = {};
for (const a of ids) { TABLE[a] = {}; for (const b of ids) TABLE[a][b] = matchup(a, b); }

const pet = p => ({ id: p.id, name: p.name || '', max: FIGHTERS[p.id].awake, tired: 0, nap: false, friend: !!p.friend, last: -1, warm: false, soft: false, cross: 0, drowsy: 0 });
const side = team => ({ pets: team.map(pet), front: 0, snacks: R.snacks, guard: false, shown: false });
export function newBattle({ teams, place = 'meadow', seed = 1, favorite = null }) {
  const b = { place, round: 0, seed: seed | 0, claps: 0, star: -1, sides: teams.map(side), waits: [false, false], over: false, winner: -1 }, P = PLACES[place];
  if (P.favorite && favorite !== null) { b.claps = P.favorite; b.favorite = favorite; }
  return b;
}
const copyPet = p => ({ id: p.id, name: p.name, max: p.max, tired: p.tired, nap: p.nap, friend: p.friend, last: p.last, warm: p.warm, soft: p.soft, cross: p.cross, drowsy: p.drowsy });
const copySide = s => ({ pets: [copyPet(s.pets[0]), copyPet(s.pets[1]), copyPet(s.pets[2])], front: s.front, snacks: s.snacks, guard: s.guard, shown: s.shown });
export const copy = b => ({ place: b.place, round: b.round, seed: b.seed, claps: b.claps, star: b.star, sides: [copySide(b.sides[0]), copySide(b.sides[1])], waits: [b.waits[0], b.waits[1]], over: b.over, winner: b.winner });

export const front = (b, s) => b.sides[s].pets[b.sides[s].front];
export const naps = (b, s) => { let n = 0; for (const p of b.sides[s].pets) if (p.nap) n++; return n; };
const left = p => p.max - p.tired;
const strain = b => [0, 1].map(s => b.sides[s].pets.reduce((n, p) => n + (p.nap ? 1.3 : p.tired / p.max), 0));
export const behind = b => { const [x, y] = strain(b); return Math.abs(x - y) < .01 ? -1 : x > y ? 0 : 1; };

export function choices(b, s) {
  const S = b.sides[s], me = S.pets[S.front], out = [];
  if (b.waits[s]) { S.pets.forEach((p, to) => { if (!p.nap && to !== S.front) out.push({ kind: 'next', to }); }); return out; }
  const M = FIGHTERS[me.id].moves;
  for (let i = 0; i < 4; i++) if (!me.cross || M[i].power && M[i].job !== 'prank') out.push({ kind: 'move', i });   // cross: he can only hit back
  if (b.star === s) out.push({ kind: 'grand' });
  if (me.cross) return out;
  S.pets.forEach((p, to) => { if (!p.nap && to !== S.front) out.push({ kind: 'swap', to }); });
  if (S.snacks > 0 && me.tired > 0) out.push({ kind: 'snack' });
  return out;
}

// ---------- the small steps ----------
const say = (ev, e) => { if (ev) ev.push(e); };
function clap(b, s, n, why, ev) {
  if (b.star >= 0 || b.sides[s].shown) return;                       // they have seen this side's best: now the lanterns wait for the other one
  n = Math.round(n * (PLACES[b.place].claps || 1)); b.claps = Math.min(R.full, b.claps + n); say(ev, { t: 'clap', side: s, n, total: b.claps, why });
  if (b.claps >= R.full) { b.star = s; say(ev, { t: 'star', side: s }); }
}
function wake(b, s, i, n, ev, how) {
  const p = b.sides[s].pets[i]; if (p.nap) return 0; n = Math.min(p.tired, Math.round(n)); p.tired -= n; say(ev, { t: 'wake', side: s, pet: i, n, left: left(p), how }); return n;
}
function tire(b, s, n, ev, info) {
  const S = b.sides[s], p = S.pets[S.front]; n = Math.min(left(p), Math.max(1, Math.round(n))); p.tired += n; say(ev, { t: 'tire', side: s, pet: S.front, n, left: left(p), ...info }); return n;
}
function drop(b, s, ev) {                                              // at the end of its strength?
  const S = b.sides[s], p = S.pets[S.front]; if (p.nap || left(p) > 0) return;
  if (p.friend) { p.friend = false; p.tired = Math.round(p.max * (1 - R.friend)); say(ev, { t: 'friend', side: s, pet: S.front, left: left(p) }); return; }
  p.nap = true; p.warm = p.soft = false; p.cross = p.drowsy = 0; say(ev, { t: 'nap', side: s, pet: S.front });
  if (naps(b, s) === S.pets.length) { b.over = true; b.winner = 1 - s; } else b.waits[s] = true;
}
// How much a move tires the pet across from it, right now.
function force(b, s, m, theirs) {
  const S = b.sides[s], me = S.pets[S.front], you = front(b, 1 - s); let n = m.power;
  if (m.cheer) n += m.cheer * (b.star === s ? 1 : b.claps / R.full);
  if (m.sneaky && !(theirs && sneaks(b, 1 - s, theirs))) n = m.sneaky;
  if (m.steal && !b.sides[1 - s].snacks) n += 7;
  n *= TIMES[TABLE[me.id][you.id]];
  if (me.last === m.i && m.i >= 0) n *= R.again;
  if (m.job !== 'prank') { if (me.warm) n *= R.warm; if (me.soft) n *= R.soft; }
  return n;
}
const moveOf = (b, s, c) => c.kind === 'move' ? FIGHTERS[front(b, s).id].moves[c.i] : null;
const sneaks = (b, s, c) => { if (c.kind === 'grand') return false; if (c.kind !== 'move') return true; const m = moveOf(b, s, c); return m.job === 'help' || m.job === 'prank' || !!m.bounce || !!m.sneaky; };
for (const f of Object.values(FIGHTERS)) f.moves.forEach((m, i) => { m.i = i; });

function swap(b, s, to, ev, theirs) {
  const S = b.sides[s], from = S.front, old = S.pets[from], you = front(b, 1 - s), was = TABLE[you.id][old.id], now = TABLE[you.id][S.pets[to].id];
  old.warm = old.soft = false; old.cross = old.drowsy = 0; old.last = -1; const tired = old.tired / old.max > .66;
  S.front = to; S.pets[to].last = -1; say(ev, { t: 'swap', side: s, from, to }); wake(b, s, from, R.swapRest, ev, 'rest');
  const hits = theirs.kind === 'move' && moveOf(b, 1 - s, theirs).power;
  if (hits && (now === 'weak' && was !== 'weak' || was === 'strong' && now !== 'strong')) clap(b, s, R.clap.clever, 'clever', ev); else if (tired && now !== 'strong') clap(b, s, R.clap.save, 'save', ev);
}
function snack(b, s, ev) {
  const S = b.sides[s]; if (S.snacks < 1) return; S.snacks--; const low = left(front(b, s)) / front(b, s).max < .34; say(ev, { t: 'snack', side: s, pet: S.front, left: S.snacks }); wake(b, s, S.front, R.snack, ev, 'snack');
  front(b, s).last = -1; if (low) clap(b, s, R.clap.save, 'save', ev);
}
function grand(b, s, ev) {
  const S = b.sides[s], g = FIGHTERS[front(b, s).id].grand; say(ev, { t: 'grand', side: s, pet: S.front, id: g.id }); b.star = -1; b.claps = 0; S.shown = true; front(b, s).last = -1;
  tire(b, 1 - s, g.power, ev, { how: 'grand', id: g.id });
  if (g.wakeSelf) wake(b, s, S.front, g.wakeSelf, ev, 'grand'); if (g.wakeAll) for (let i = 0; i < 3; i++) wake(b, s, i, g.wakeAll, ev, 'grand');
}
function act(b, s, i, theirs, bounce, ev) {
  const S = b.sides[s], me = S.pets[S.front], o = 1 - s, O = b.sides[o], you = O.pets[O.front], m = FIGHTERS[me.id].moves[i], how = TABLE[me.id][you.id], again = me.last === i, tiredOne = p => p.tired / p.max > .66;
  say(ev, { t: 'move', side: s, pet: S.front, i, id: m.id, how: m.power ? how : 'even', again, warm: !!m.power && m.job !== 'prank' && me.warm, soft: !!m.power && m.job !== 'prank' && me.soft });
  if (m.power) {
    const caught = m.sneaky && sneaks(b, o, theirs); let n = force(b, s, m, theirs), shield = false;
    if (m.job !== 'prank') { me.warm = me.soft = false; if (O.guard && !caught) { shield = true; O.guard = false; n *= R.guard; } }
    const full = n; if (bounce[o]) n *= R.bounce; const did = tire(b, o, n, ev, { how, by: m.id, shield, caught, bounce: bounce[o], again });
    if (m.drain) wake(b, s, S.front, did * m.drain, ev, 'drain');
    if (bounce[o]) { tire(b, s, full, ev, { how: 'even', by: 'bounce' }); clap(b, o, R.clap.guard, 'bounce', ev); }
    else if (shield) clap(b, o, R.clap.guard, 'guard', ev);
    else if (caught) clap(b, s, R.clap.caught, 'caught', ev); else if (how === 'strong' && !again) clap(b, s, R.clap.strong, 'strong', ev); else if (!again) clap(b, s, m.job === 'prank' ? R.clap.small : R.clap.hit, 'hit', ev);
  }
  if (left(you) > 0) {
    if (m.cross) { you.cross = 2; say(ev, { t: 'mark', side: o, pet: O.front, mark: 'cross' }); }
    if (m.soft) { you.soft = true; say(ev, { t: 'mark', side: o, pet: O.front, mark: 'soft' }); }
    if (m.drowsy) { you.drowsy = m.drowsy; say(ev, { t: 'mark', side: o, pet: O.front, mark: 'drowsy' }); }
  }
  if (m.steal && O.snacks) { O.snacks--; S.snacks = Math.min(R.mostSnacks, S.snacks + 1); say(ev, { t: 'steal', side: s, mine: S.snacks, theirs: O.snacks }); clap(b, s, R.clap.steal, 'steal', ev); }
  const k = again ? R.again : 1;
  if (m.warm) { me.warm = true; say(ev, { t: 'mark', side: s, pet: S.front, mark: 'warm' }); }
  if (m.guard) { S.guard = true; say(ev, { t: 'mark', side: s, pet: S.front, mark: 'guard' }); }
  if (m.wake) wake(b, s, S.front, m.wake * k, ev, 'rest');
  if (m.wakeWorst) { let w = S.front; S.pets.forEach((p, j) => { if (!p.nap && p.tired / p.max > S.pets[w].tired / S.pets[w].max + .001) w = j; }); const t = tiredOne(S.pets[w]); wake(b, s, w, m.wakeWorst * k, ev, 'care'); if (t && !again) clap(b, s, R.clap.save, 'save', ev); }
  if (m.wakeAll) for (let j = 0; j < 3; j++) wake(b, s, j, m.wakeAll * k, ev, 'care');
  me.last = i;
}

const lateness = n => Math.min(R.latest, R.lateBy * (n - R.late + 1)) + Math.max(0, n - 26) * 4;   // and nobody stays up all night
/** One round: c = [choice of side 0, choice of side 1]. Changes b. ev = null when nobody watches (the thinking ahead). */
export function play(b, c, ev = []) {
  if (b.over || b.waits[0] || b.waits[1]) throw new Error('not now');
  b.round++; say(ev, { t: 'round', n: b.round });
  const last = behind(b), was = [b.sides[0].front, b.sides[1].front], theirs = [c[1], c[0]], bounce = [false, false];
  // swaps and snacks always come first, the one who is behind before the other
  const one = last < 0 ? b.round % 2 : last;   // nobody behind: they take turns
  const real = [c[0], c[1]];
  for (const s of [one, 1 - one]) if (c[s].kind === 'swap') swap(b, s, c[s].to, ev, theirs[s].kind === 'swap' ? { kind: 'none' } : theirs[s]);
  for (const s of [one, 1 - one]) if (c[s].kind === 'snack') snack(b, s, ev);
  const speed = s => { if (c[s].kind === 'grand') return 200; if (c[s].kind !== 'move') return -1; const f = FIGHTERS[front(b, s).id]; return f.quick * 2 + (f.moves[c[s].i].first ? 100 : 0) + (one === s ? .5 : 0); };
  const v = [speed(0), speed(1)], order = v[0] > v[1] || v[0] === v[1] && one === 0 ? [0, 1] : [1, 0];
  for (const s of order) if (c[s].kind === 'move' && moveOf(b, s, c[s]).bounce && v[s] > 0) bounce[s] = !(front(b, s).last === c[s].i);   // twice in a row nobody falls for it
  for (const s of order) {
    if (v[s] < 0 || b.over || front(b, s).nap || b.waits[s]) continue; const o = 1 - s; if (front(b, o).nap) { if (c[s].kind === 'move' && !moveOf(b, s, c[s]).power) act(b, s, c[s].i, { kind: 'none' }, [false, false], ev); continue; }
    if (c[s].kind === 'grand') grand(b, s, ev); else act(b, s, c[s].i, real[o], bounce, ev);
    drop(b, o, ev); if (!b.over) drop(b, s, ev);
  }
  // the end of the round
  for (const s of [one, 1 - one]) { const p = front(b, s); if (b.over || p.nap) continue; if (p.cross && (real[s].kind === 'move' || p.cross > 0)) p.cross--; if (p.drowsy > 0) { p.drowsy--; tire(b, s, R.drowsy, ev, { how: 'even', by: 'drowsy' }); drop(b, s, ev); } }
  if (!b.over && b.round >= R.late) { const late = lateness(b.round); say(ev, { t: 'late', n: late }); for (const s of [one, 1 - one]) if (!b.over && !front(b, s).nap) { tire(b, s, late, ev, { how: 'even', by: 'late' }); drop(b, s, ev); } }
  const P = PLACES[b.place];
  if (!b.over && P.every && b.round % P.every === 0) {
    const x = front(b, 0), y = front(b, 1), who = P.who === 'behind' ? behind(b) : x.nap || y.nap || Math.abs(x.tired / x.max - y.tired / y.max) < .02 ? -1 : x.tired / x.max > y.tired / y.max ? 0 : 1;
    if (who >= 0 && !front(b, who).nap) { say(ev, { t: 'place', side: who }); wake(b, who, b.sides[who].front, P.wake, ev, 'place'); }
  }
  if (b.over) say(ev, { t: 'over', winner: b.winner });
  return ev;
}
export function sendIn(b, s, to, ev = []) {
  if (!b.waits[s] || b.sides[s].pets[to].nap) throw new Error('not now');
  const S = b.sides[s]; b.waits[s] = false; S.front = to; S.pets[to].last = -1; say(ev, { t: 'next', side: s, to }); return ev;
}
/** What a button may say before anybody has chosen. `tires` never counts on luck: 'Caught You' shows both numbers. */
export function preview(b, s, c) {
  if (c.kind !== 'move') return { strong: 'even' };
  const me = front(b, s), you = front(b, 1 - s), m = FIGHTERS[me.id].moves[c.i], P = FIGHTERS[me.id], off = !!me.cross && (!m.power || m.job === 'prank');
  const n = m.power ? Math.max(1, Math.round(force(b, s, m, null) * (b.sides[1 - s].guard && m.job !== 'prank' ? R.guard : 1))) : 0;
  return { strong: m.power ? TABLE[me.id][you.id] : 'even', again: me.last === c.i, tires: n, off, first: !!m.first || P.quick > FIGHTERS[you.id].quick };
}
const MOODS = ['hit', 'guard', 'care', 'prank', 'swap'];
/** Turns the wheel of luck once (the only time the rules do), so it is part of the battle's own seed. */
export function mood(b, s, c) {
  const m = c.kind === 'move' ? moveOf(b, s, c).mood : c.kind, r = roll(b), q = roll(b); if (r < R.truth) return { mood: m, true: true };
  const other = MOODS.filter(x => x !== m); return { mood: other[Math.floor(q * other.length)], true: false };
}
