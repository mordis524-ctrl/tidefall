// THE FAIR CHANCE, the rules side: Merry Copperluck's three games. Pure: no page, no 3D. Checked by tools/games/check.mjs.
// Leaves are play money: found by playing, given by Merry, never bought and never sold. They win looks and silly things, never power.
// Every chance below is written on the wall of the house, and the wall is true.
export const HOUSE = { keeps: .02, gift: 500, soup: 100, stakes: [50, 100, 250], enough: 100000 };

// ---------- Nine Lamps: three of nine are lit under their hoods ----------
// pays = what comes back for one leaf after the 1st, 2nd, 3rd light. With "please" the nearest lamp gives a hint that is true 2 times in 3, so the pay is smaller.
export const LAMPS = { count: 9, lit: 3, truth: 2 / 3, near: 7, pays: [2.94, 11.76, 82.32], please: [2.3, 9.1, 63.5] };
export function lampsGame(random = Math.random) {
  const lit = new Set(); while (lit.size < LAMPS.lit) lit.add(Math.floor(random() * LAMPS.count));
  const open = []; let hint = null, over = false;
  return {
    open, get over() { return over; }, get hint() { return hint; }, isLit: n => lit.has(n), get found() { return open.filter(n => lit.has(n)).length; },
    please() { if (hint || open.length) return hint; const true_ = random() < LAMPS.truth; hint = { lamp: LAMPS.near, says: lit.has(LAMPS.near) === true_ ? 'lit' : 'dark' }; return hint; },
    turn(n) { if (over || open.includes(n)) return null; open.push(n); const good = lit.has(n); if (!good || this.found === LAMPS.lit) over = true; return good; },
    chance() { const f = this.found; return [LAMPS.lit - f, LAMPS.count - f]; },
    pays: k => (hint ? LAMPS.please : LAMPS.pays)[k - 1] || 0,
  };
}

// ---------- the Snail Derby: five snails, one winner ----------
// weight = how often it wins without a word. Each has its own heart: `loves` is what makes it faster, `hates` what makes it sulk. Nobody writes that on a slate.
export const SNAILS = [
  { name: 'Mrs. Gallop', weight: 30, loves: 'sweet', hates: 'rude', look: 'Red shell. Has a nap planned for later.' },
  { name: 'Lightning', weight: 14, loves: 'rude', hates: 'sweet', look: 'Green shell. Has never seen lightning.' },
  { name: 'The Late Edgar', weight: 22, loves: 'quiet', hates: 'rude', look: 'Gold shell. Not dead, only late.' },
  { name: 'Pudding', weight: 24, loves: 'sweet', hates: 'quiet', look: 'Purple shell. Brought her own cushion.' },
  { name: 'Number Five', weight: 10, loves: 'rude', hates: 'quiet', look: 'Lime shell. Would like a name.' },
];
export const WORDS = { sweet: 'I believe in you.', rude: 'My grandmother is faster, and she is a chair.', quiet: 'Say nothing. Just nod.' };
export const DERBY = { good: 1.35, bad: .7, flies: 1 / 50, party: 100 };
const total = w => w.reduce((a, b) => a + b, 0);
export function derbyOdds(talk = null) {                 // talk = { snail, word }: one snail can be talked to before the race
  const w = SNAILS.map((s, i) => s.weight * (talk?.snail === i ? (s.loves === talk.word ? DERBY.good : s.hates === talk.word ? DERBY.bad : 1) : 1)), all = total(w);
  return w.map(v => v / all);
}
// what a snail pays: fair to somebody who found the right word for it, so knowing the snails helps, and never beats the house
export const derbyPays = i => Math.floor((1 - HOUSE.keeps) / derbyOdds({ snail: i, word: SNAILS[i].loves })[i] * 50) / 50;
export function derbyRace(talk = null, random = Math.random) {
  const odds = derbyOdds(talk); let r = random(), winner = 0; while (winner < 4 && r >= odds[winner]) r -= odds[winner++];
  const flies = random() < DERBY.flies, rest = [0, 1, 2, 3, 4].filter(i => i !== winner).map(i => [i, random() / odds[i]]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
  return { winner, flies, order: [winner, ...rest] };
}

// ---------- Tell Me a Lie: three rounds each, out of what the hero really did ----------
// You tell: a true thing (safe, 1 point) or a lie (3 points if Merry swallows it). Merry calls right 6 times in 10. A wrong call gives you 2.
// She tells: you call it or you don't. His frog knows: when Merry lies it blinks 3 times in 5, and 1 time in 4 when she doesn't.
export const LIE = { rounds: 3, right: .6, truth: 1, lie: 3, wrongCall: 2, caught: 0, blink: 3 / 5, itch: 1 / 4, half: .5, head: 1, pays: 1.9 };   // head = Merry's one point for being the house
export function lieRound(random = Math.random) {
  return {
    tell(isLie) { const right = random() < LIE.right, calls = isLie ? right : !right; return { calls, points: isLie ? (calls ? 0 : LIE.lie) : (calls ? LIE.wrongCall : LIE.truth), merry: isLie && calls ? LIE.wrongCall : 0 }; },
    merry() { const lies = random() < LIE.half; return { lies, blinks: random() < (lies ? LIE.blink : LIE.itch) }; },
    call(m, called) { return called ? (m.lies ? { you: LIE.wrongCall, merry: 0 } : { you: 0, merry: LIE.wrongCall }) : { you: 0, merry: m.lies ? LIE.lie : LIE.truth }; },
  };
}

// ---------- the purse ----------
export const purse = hero => (hero.fairChance ??= { leaves: 0, met: false, won: {}, best: 0, evenings: 0 });
export function addLeaves(hero, n) { const p = purse(hero); p.leaves = Math.max(0, Math.min(HOUSE.enough, Math.round(p.leaves + n))); p.best = Math.max(p.best, p.leaves); return p.leaves; }
