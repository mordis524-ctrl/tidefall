// THE SOUL BOARD, one soul up close: a skill tree. Three big circles (passive, ability, ultimate), each one branches into its two upgrades, and each of those into one or two more: the third row, small, dark until its upgrade is in. Room for 7 circles on each power. Only the circle he is on is explained, under the tree.
// Only the page, no rules. The symbols: js/soulBoard/symbols.js. Look: "the skill tree" in css/soulBoard.css.
//   const tree = createTree({ side, act, base, badge });   tree.draw(st, soul, { row, boat, fresh })   tree.fit(end)   tree.hold(0 to 1)   tree.landed(row)   tree.no('boat' | 'missing')
//   row = where he is: 0 to 5 the upgrades (row >> 1 = its power, row & 1 = which of the two), 6 to 8 the powers themselves, 9 to 20 the third row (9 + twice its upgrade + 0 or 1).   walk(row, dir, st, soul) = the next one in that direction
import { FLAMES, SPOTS } from '../data/soulBoard.js';
import { costOf, fusionOf, lastOf, laterCost, picksOf, wordsOf } from './rules.js';
import { symbol } from './symbols.js';
export const FIRST = 6, LAST = 9, isPower = row => row > 5 && row < LAST, isLast = row => row >= LAST, parentOf = row => row - LAST >> 1, spotOf = row => isLast(row) ? parentOf(row) >> 1 : row > 5 ? row - 6 : row >> 1;
// what stands in a circle, and what it grows out of
export const thing = (s, row) => isPower(row) ? s[SPOTS[spotOf(row)]] : isLast(row) ? thing(s, parentOf(row)).next?.[row - LAST & 1] : s.spots[row >> 1][row & 1], growsFrom = (s, row) => isPower(row) ? null : isLast(row) ? thing(s, parentOf(row)) : thing(s, 6 + (row >> 1));
const rows = s => Array.from({ length: 21 }, (_, r) => r).filter(r => thing(s, r));
// left and right along the row he is on, down into the branch (to the one he has, if there is one), up to what it grows out of
export function walk(row, dir, st, s) {
  const i = spotOf(row); if (dir === 'down') { if (isPower(row)) return i * 2 + Math.max(0, picksOf(st, s.id)[i] - 1); if (isLast(row) || !thing(s, row).next?.length) return row; return LAST + row * 2 + (picksOf(st, s.id)[i] === (row & 1) + 1 ? Math.max(0, lastOf(st, s.id)[i] - 1) : 0); }
  if (dir === 'up') return isLast(row) ? parentOf(row) : i + 6; const kin = rows(s).filter(r => isPower(r) === isPower(row) && isLast(r) === isLast(row)), k = kin.indexOf(row) + (dir === 'left' ? -1 : 1); return kin[Math.max(0, Math.min(kin.length - 1, k))];
}
const KIND = ['Passive', 'Ability', 'Ultimate'], WHAT = ['Works by itself, all the time.', 'You set it off with a button.', 'The biggest power.'];
const SAY = {
  cost: 'Costs', have: 'You have this one', other: n => `You have ${n} instead`, now: 'Now', then: 'With this', before: 'Before', without: 'Without it', withIt: 'With it',
  pick: 'You can pick one of its two upgrades.', locked: n => `Get ${n} first`, got: n => `Your upgrade: ${n}.`,
  boatOn: 'You’re on your boat. You can take memories out for free.', boatOff: 'You can only take memories out on your boat.', boatNone: 'You can only take memories out once you have a boat.',
};
// Places, in pixels of a 1920 screen: the middle of each power, how far its upgrades stand from it, the heights and sizes of the three rows
const W = 930, H = 494, COL = [155, 465, 775], OUT = 70, TOP = 130, BIG = 61, LOW = 280, SMALL = 45, END = 453, TINY = 33, APART = 35.5, TEXT = 58/* under an upgrade: its name, two lines */;
const xOf = (s, r) => isPower(r) ? COL[spotOf(r)] : isLast(r) ? xOf(s, parentOf(r)) + (thing(s, parentOf(r)).next.length > 1 ? (r - LAST & 1 ? APART : -APART) : 0) : COL[r >> 1] + (r & 1 ? OUT : -OUT);
const line = (s, r) => { const [x0, y0, x, y] = isLast(r) ? [xOf(s, parentOf(r)), LOW + SMALL + 4, xOf(s, r), END - TINY + 3] : [COL[r >> 1], TOP + BIG - 6, xOf(s, r), LOW - SMALL + 5], m = isLast(r) ? LOW + SMALL + TEXT : y0, d = y - m; return `M${x0} ${y0}L${x0} ${m}C${x0} ${m + d * .6} ${x} ${y - d * .6} ${x} ${y}`; };
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const drops = n => `<span class="sbDrops">${'<i class="on"></i>'.repeat(n)}</span>`;
const px = v => `calc(${v}*var(--v))`;

export function createTree({ side, act, base = '', badge }) {
  let soul = null, nodes = [], lines = [], info = null, held = -1, state = null, at = {};
  function build(s, mates, souls) {
    soul = s; side.innerHTML = ''; const head = el('header', 'sbHead', `<h2>${esc(s.name)}</h2><p class="who"><b>${FLAMES[s.color].role}</b>${esc(s.who)}</p>`);
    if (mates[0]) { const m = souls.find(q => q.id === mates[0]), f = el('div', 'sbFuse', `<span><small>With ${esc(m.name)}</small><b>${esc(fusionOf(souls, s.id, m.id).name)}</b></span>`); badge(f, m); head.append(f); }
    const tree = el('div', 'sbTree', `<svg class="sbLines" viewBox="0 0 ${W} ${H}" aria-hidden="true">${rows(s).filter(r => !isPower(r)).map(r => `<g data-l="${r}"${isLast(r) ? ' class="last"' : ''}><path class="u" d="${line(s, r)}"/><path class="o" pathLength="1" d="${line(s, r)}"/></g>`).join('')}</svg>`); nodes = [];
    for (const r of rows(s)) {
      const i = spotOf(r), big = isPower(r), end = isLast(r), what = thing(s, r), b = el('button', 'sbNode' + (big ? ' big' : end ? ' last' : ''), `<span class="sbOrb"><span class="sbGlass">${symbol(what.icon, base)}</span><i></i></span>${end ? '' : `<span class="sbTag">${big ? `<small>${KIND[i]}</small>` : ''}<b>${esc(what.name)}</b></span>`}`);
      b.tabIndex = -1; b.dataset.r = r; b.style.left = px(xOf(s, r)); b.style.top = px(big ? TOP : end ? END : LOW); b.onpointermove = e => { if (e.pointerType !== 'mouse' || e.movementX || e.movementY) act.row(r); }; b.onpointerdown = e => { if (e.button) return; act.row(r); act.press(true); }; b.onpointerup = b.onpointerleave = () => act.press(false); nodes[r] = b; tree.append(b);
    }
    lines = []; for (const g of tree.querySelectorAll('[data-l]')) lines[+g.dataset.l] = g; info = el('div', 'sbInfo'); side.append(head, tree, info); held = -1;
  }
  // how far this circle is: mine, other (he has the one beside it), locked (its upgrade isn't in), or free to take
  const stand = r => { const i = spotOf(r), p = picksOf(state, soul.id)[i]; if (isPower(r)) return 'mine'; if (!isLast(r)) return !p ? 'free' : p === (r & 1) + 1 ? 'mine' : 'other'; if (p !== (parentOf(r) & 1) + 1) return 'locked'; const l = lastOf(state, soul.id)[i]; return !l ? 'free' : l === (r - LAST & 1) + 1 ? 'mine' : 'other'; };
  function told(r) {
    const { boat } = at, i = spotOf(r), o = thing(soul, r), from = growsFrom(soul, r), is = stand(r), say = k => esc(wordsOf(o[k], o, from));
    if (isPower(r)) { const got = picksOf(state, soul.id)[i]; return `<h3>${esc(o.name)}</h3><p class="sbKind">${KIND[i]}: ${WHAT[i]}</p><p>${say('text')}</p><p class="sbNext">${got ? SAY.got(esc(soul.spots[i][got - 1].name)) : SAY.pick}</p>`; }
    const has = is === 'other' && thing(soul, isLast(r) ? LAST + (r - LAST ^ 1) : r ^ 1).name, cost = isLast(r) ? laterCost(state, soul) : costOf(state, soul, i), words = is === 'mine' ? [SAY.before, SAY.now] : is === 'other' ? [SAY.without, SAY.withIt] : [SAY.now, SAY.then];
    return `<h3>${esc(o.name)}</h3><p class="sbKind">${is === 'mine' ? SAY.have : has ? SAY.other(esc(has)) : is === 'locked' ? SAY.locked(esc(from.name)) : `${SAY.cost} ${drops(cost)}`}</p><dl>${o.now ? `<dt>${is === 'locked' ? SAY.without : words[0]}</dt><dd>${say('now')}</dd>` : ''}<dt class="new">${is === 'locked' ? SAY.withIt : words[1]}</dt><dd class="new">${say('text')}</dd></dl>${is === 'mine' || has ? `<p class="sbBoat${boat.on ? '' : ' me'}">${boat.on ? SAY.boatOn : boat.has ? SAY.boatOff : SAY.boatNone}</p>` : ''}`;
  }
  return {
    // fresh = he just came closer to this soul: the tree grows in, once
    draw(st, s, { row, boat, mates, souls, fresh }) {
      state = st; at = { row, boat }; if (fresh || soul !== s) build(s, mates, souls);
      nodes.forEach((b, r) => { const is = stand(r); b.classList.toggle('me', r === row); b.classList.toggle('full', is === 'mine'); b.classList.toggle('other', is === 'other'); b.classList.toggle('locked', is === 'locked'); b.classList.remove('lit'); });
      lines.forEach((g, r) => { const is = stand(r); g.classList.toggle('full', is === 'mine'); g.classList.toggle('other', is === 'other'); g.classList.toggle('locked', is === 'locked');
        const twin = isLast(r) && lines[LAST + (r - LAST ^ 1)]; if (is === 'mine' && twin && g.compareDocumentPosition(twin) & 4) g.parentNode.append(g); });          // his branch lies over the dark one beside it
      info.innerHTML = told(row); held = -1; nodes.forEach(b => { b.style.removeProperty('--hold'); b.classList.remove('pull'); });
    },
    // Long words or big letters: everything gets a little smaller until the longest explanation ends above the two at the bottom. One size for all of them, so the tree never jumps
    fit(end) { if (!info) return; const own = info.innerHTML; for (const k of [1, .94, .88, .82, .76, .7, .64, .58, .52]) { side.style.setProperty('--fit', k); let far = 0; for (const r of rows(soul)) { info.innerHTML = told(r); far = Math.max(far, side.offsetTop + side.offsetHeight); } if (far <= end) break; } info.innerHTML = own; },
    stand, node: r => nodes[r], forget() { soul = null; },
    hold(k) { if (k === held) return; held = k; const b = nodes[at.row]; b?.style.setProperty('--hold', k); b?.classList.toggle('pull', k > 0); },
    landed(r) { nodes[r]?.classList.remove('locked'); nodes[r]?.classList.add('lit', 'full'); lines[r]?.classList.add('full'); },
    no(why) { return why === 'boat' ? info?.querySelector('.sbBoat') : info?.querySelector('.sbKind'); },
  };
}
