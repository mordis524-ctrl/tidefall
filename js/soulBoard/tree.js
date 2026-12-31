// THE SOUL BOARD, one soul up close: a skill tree. Three big circles (passive, ability, ultimate), each one branches into its two upgrades. Only the circle he is on is explained, under the tree.
// Only the page, no rules. The symbols: js/soulBoard/symbols.js. Look: "the skill tree" in css/soulBoard.css.
//   const tree = createTree({ side, act, base, badge });   tree.draw(st, soul, { row, boat, fresh })   tree.fit(end)   tree.hold(0 to 1)   tree.landed(row)   tree.no('boat' | 'missing')
//   row = where he is: 0 to 5 the upgrades (row >> 1 = its power, row & 1 = which of the two), 6 to 8 the powers themselves. walk(row, dir, picks) = the next one in that direction
import { FLAMES, SPOTS } from '../data/soulBoard.js';
import { costOf, fusionOf, picksOf } from './rules.js';
import { symbol } from './symbols.js';
export const FIRST = 6, isPower = row => row > 5, spotOf = row => row > 5 ? row - 6 : row >> 1;
// left and right along the row he is on, down into the branch (to the upgrade he has, if there is one), up to its power
export function walk(row, dir, picks) {
  const i = spotOf(row); if (dir === 'down') return isPower(row) ? i * 2 + Math.max(0, picks[i] - 1) : row; if (dir === 'up') return i + 6;
  const by = dir === 'left' ? -1 : 1; return isPower(row) ? Math.max(6, Math.min(8, row + by)) : Math.max(0, Math.min(5, row + by));
}
const KIND = ['Passive', 'Ability', 'Ultimate'], WHAT = ['Works by itself, all the time.', 'You set it off with a button.', 'The biggest power.'];
const SAY = {
  cost: 'Costs', have: 'You have this one', other: n => `You have ${n} instead`, now: 'Now', then: 'With this', before: 'Before', without: 'Without it', withIt: 'With it',
  pick: 'You can pick one of its two upgrades.', got: n => `Your upgrade: ${n}.`,
  boatOn: 'You’re on your boat. You can take memories out for free.', boatOff: 'You can only take memories out on your boat.', boatNone: 'You can only take memories out once you have a boat.',
};
// Places, in pixels of a 1920 screen: the middle of each power, how far its two upgrades stand from it, the heights
const W = 930, H = 502, COL = [155, 465, 775], OUT = 69, TOP = 156, BIG = 76, LOW = 376, SMALL = 56;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const drops = n => `<span class="sbDrops">${'<i class="on"></i>'.repeat(n)}</span>`;
const px = v => `calc(${v}*var(--v))`, branch = r => { const c = COL[r >> 1], x = c + (r & 1 ? OUT : -OUT); return `M${c} ${TOP + BIG - 6}C${c} ${TOP + BIG + 50} ${x} ${LOW - SMALL - 54} ${x} ${LOW - SMALL + 6}`; };

export function createTree({ side, act, base = '', badge }) {
  let soul = null, nodes = [], lines = [], info = null, held = -1, state = null, at = {};
  function build(s, mates, souls) {
    soul = s; side.innerHTML = ''; const head = el('header', 'sbHead', `<h2>${esc(s.name)}</h2><p class="who"><b>${FLAMES[s.color].role}</b>${esc(s.who)}</p>`);
    if (mates[0]) { const m = souls.find(q => q.id === mates[0]), f = el('div', 'sbFuse', `<span><small>With ${esc(m.name)}</small><b>${esc(fusionOf(souls, s.id, m.id).name)}</b></span>`); badge(f, m); head.append(f); }
    const tree = el('div', 'sbTree', `<svg class="sbLines" viewBox="0 0 ${W} ${H}" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(r => `<g data-l="${r}"><path class="u" d="${branch(r)}"/><path class="o" pathLength="1" d="${branch(r)}"/></g>`).join('')}</svg>`); nodes = [];
    for (let r = 0; r < 9; r++) {
      const i = spotOf(r), big = isPower(r), what = big ? s[SPOTS[i]] : s.spots[i][r & 1], b = el('button', big ? 'sbNode big' : 'sbNode', `<span class="sbOrb"><span class="sbGlass">${symbol(what.icon, base)}</span><i></i></span><span class="sbTag">${big ? `<small>${KIND[i]}</small>` : ''}<b>${esc(what.name)}</b></span>`);
      b.tabIndex = -1; b.dataset.r = r; b.style.left = px(COL[i] + (big ? 0 : r & 1 ? OUT : -OUT)); b.style.top = px(big ? TOP : LOW); b.onpointermove = e => { if (e.pointerType !== 'mouse' || e.movementX || e.movementY) act.row(r); }; b.onpointerdown = e => { if (e.button) return; act.row(r); act.press(true); }; b.onpointerup = b.onpointerleave = () => act.press(false); nodes[r] = b; tree.append(b);
    }
    lines = [...tree.querySelectorAll('[data-l]')]; info = el('div', 'sbInfo'); side.append(head, tree, info); held = -1;
  }
  function told(r) {
    const { boat } = at, i = spotOf(r), got = picksOf(state, soul.id)[i], P = soul[SPOTS[i]];
    if (isPower(r)) return `<h3>${esc(P.name)}</h3><p class="sbKind">${KIND[i]}: ${WHAT[i]}</p><p>${esc(P.text)}</p><p class="sbNext">${got ? SAY.got(esc(soul.spots[i][got - 1].name)) : SAY.pick}</p>`;
    const o = soul.spots[i][r & 1], mine = got === (r & 1) + 1, cost = costOf(state, soul, i), words = mine ? [SAY.before, SAY.now] : got ? [SAY.without, SAY.withIt] : [SAY.now, SAY.then];
    return `<h3>${esc(o.name)}</h3><p class="sbKind">${mine ? SAY.have : got ? SAY.other(esc(soul.spots[i][got - 1].name)) : `${SAY.cost} ${drops(cost)}`}</p><dl>${o.now ? `<dt>${words[0]}</dt><dd>${esc(o.now)}</dd>` : ''}<dt class="new">${words[1]}</dt><dd class="new">${esc(o.text)}</dd></dl>${got ? `<p class="sbBoat${boat.on ? '' : ' me'}">${boat.on ? SAY.boatOn : boat.has ? SAY.boatOff : SAY.boatNone}</p>` : ''}`;
  }
  return {
    // fresh = he just came closer to this soul: the tree grows in, once
    draw(st, s, { row, boat, mates, souls, fresh }) {
      state = st; at = { row, boat }; if (fresh || soul !== s) build(s, mates, souls); const picks = picksOf(st, s.id);
      nodes.forEach((b, r) => { const i = spotOf(r), got = picks[i]; b.classList.toggle('me', r === row); b.classList.toggle('full', isPower(r) || got === (r & 1) + 1); b.classList.toggle('other', !isPower(r) && !!got && got !== (r & 1) + 1); b.classList.toggle('lit', false); });
      lines.forEach((g, r) => { const got = picks[r >> 1]; g.classList.toggle('full', got === (r & 1) + 1); g.classList.toggle('other', !!got && got !== (r & 1) + 1); });
      info.innerHTML = told(row); held = -1; for (const b of nodes) { b.style.removeProperty('--hold'); b.classList.remove('pull'); }
    },
    // Long words or big letters: everything gets a little smaller until the longest explanation ends above the two at the bottom. One size for all nine, so the tree never jumps
    fit(end) { if (!info) return; const own = info.innerHTML; for (const k of [1, .94, .88, .82, .76, .7, .64, .58, .52]) { side.style.setProperty('--fit', k); let far = 0; for (let r = 0; r < 9; r++) { info.innerHTML = told(r); far = Math.max(far, side.offsetTop + side.offsetHeight); } if (far <= end) break; } info.innerHTML = own; },
    node: r => nodes[r], forget() { soul = null; },
    hold(k) { if (k === held) return; held = k; const b = nodes[at.row]; b?.style.setProperty('--hold', k); b?.classList.toggle('pull', k > 0); },
    landed(r) { nodes[r]?.classList.add('lit', 'full'); lines[r]?.classList.add('full'); },
    no(why) { return why === 'boat' ? info?.querySelector('.sbBoat') : info?.querySelector('.sbKind'); },
  };
}
