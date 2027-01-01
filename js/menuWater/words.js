// WATER MENUS, the chosen word. Mouse, keys and controller all end up here: the word gets `sel` (bigger, a step to the side, css/menuWater.css) and a ring spreads under it.
// The controller walks by itself (js/controls/padMenu.js): it puts the focus on a word, which is heard here, and clicks it. Both go by lines (`next`): up and down to the next line, and there to what is chosen, or what lies closest.
import { sfx } from '../audio.js';
const CAN = 'button:not(:disabled),input:not([type=file])', WAY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
const seen = e => e.checkVisibility ? e.checkVisibility({ checkVisibilityCSS: true }) : e.getClientRects().length > 0;
export function createWords({ drop, move: M, mine, pages }) {
  const doc = document; let root = null, sel = null, press = null, trail = null, held = false, slid = null, keyed = 0;
  /* another window lies over the water */ const over = () => !!doc.querySelector('dialog[open],.screen.on:not(.wmScreen)');
  const items = () => root ? [...root.querySelectorAll(CAN)].filter(seen) : [], inside = t => t instanceof Element && root?.contains(t) ? t.closest(CAN) : null;
  const mid = e => { const r = e.getBoundingClientRect(); return e.type === 'range' ? [thumb(e, r), r.top + r.height / 2] : [r.left + r.width * .5, r.top + r.height * .58]; }, thumb = (e, r) => { const k = (e.value - e.min) / (e.max - e.min || 1); return r.left + 13 + (r.width - 26) * k; };
  const fill = e => e.style.setProperty('--p', (e.value - e.min) / (e.max - e.min || 1) * 100 + '%');
  function choose(e, { ring = true, focus = true, power = M.choose } = {}) {
    if (e === sel || !e) return; sel?.classList.remove('sel'); sel = e; e.classList.add('sel'); if (focus && doc.activeElement !== e) e.focus({ preventScroll: true }); if (ring) drop(...mid(e), power);
  }
  const first = () => { const l = items(); return ['#tContinue', '#tNew', '#pResume', '#cfNo', '.hero .go', '#wmTabs [aria-pressed=true]'].map(q => l.find(e => e.matches(q))).find(Boolean) || l[0]; };
  // the words in lines, from top to bottom
  function lines() { const out = []; for (const e of items()) { const r = e.getBoundingClientRect(), y = r.top + r.height / 2, l = out.find(l => Math.abs(l.y - y) < Math.max(12, Math.min(r.height, l.h) * .6)); if (l) l.list.push({ e, x: r.left + r.width / 2 }); else out.push({ y, h: r.height, list: [{ e, x: r.left + r.width / 2 }] }); } for (const l of out) l.list.sort((a, b) => a.x - b.x); return out.sort((a, b) => a.y - b.y); }
  function next(from, way) {
    const all = lines(); if (!all.length) return null; const i = all.findIndex(l => l.list.some(q => q.e === from)); if (i < 0) return first(); const row = all[i].list, n = row.findIndex(q => q.e === from), by = way === 'down' || way === 'right' ? 1 : -1;
    if (way === 'left' || way === 'right') return row[n + by]?.e || (root.id === 'title' ? row[(n + by + row.length) % row.length].e : from);
    const to = all[(i + by + all.length) % all.length].list; return (to.find(q => q.e.getAttribute('aria-pressed') === 'true' && q.e.closest('.row,#wmTabs')) || to.reduce((a, b) => Math.abs(b.x - row[n].x) < Math.abs(a.x - row[n].x) ? b : a)).e;
  }
  function splash(x, y) { press = { x, y, at: performance.now() }; drop(x, y, M.press); setTimeout(() => { if (root) drop(x, y, M.press2); }, M.press2After * 1000); }

  doc.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || held) return; choose(inside(e.target), { power: M.choose * .6 }); }, true);
  doc.addEventListener('focusin', e => { const b = inside(e.target); if (b) choose(b, { focus: false }); });
  addEventListener('pointermove', e => { if (!root || e.pointerType === 'pad') return; trail ??= [e.clientX, e.clientY]; if (Math.hypot(e.clientX - trail[0], e.clientY - trail[1]) < (held ? 30 : M.overEvery)) return; trail = [e.clientX, e.clientY]; drop(e.clientX, e.clientY, held ? M.drag : M.over); }, true);
  addEventListener('pointerdown', e => { if (!root || e.pointerType === 'pad' || over()) return; held = true; if (!inside(e.target)) drop(e.clientX, e.clientY, 1); }, true);
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => { held = false; }, true);
  doc.addEventListener('click', e => { const b = inside(e.target); if (!b || b.matches('input')) return; e.detail && e.isTrusted ? splash(e.clientX, e.clientY) : splash(...mid(b)); }, true);          // before the button does its work, so the next screen spreads from here
  doc.addEventListener('input', e => { const r = inside(e.target); if (r?.type !== 'range') return; fill(r); const [x, y] = mid(r); if (!slid || slid[0] !== r || Math.abs(slid[1] - x) > M.slideEvery) { slid = [r, x]; drop(x, y, M.slide); } }, true);
  addEventListener('keydown', e => {
    if (!root || over() || root.querySelector('.ocAsk') /* he is giving a button a new key */ || e.ctrlKey || e.metaKey || e.altKey) return; const way = WAY[e.key];
    if (e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); return; }          // a key still held from the game picks nothing
    if (!way || doc.activeElement?.type === 'range' && (way === 'left' || way === 'right')) return;
    e.preventDefault(); e.stopPropagation(); if (e.repeat && performance.now() - keyed < 110) return; keyed = performance.now();
    const to = next(sel, way); if (!to || to === sel) return; to.scrollIntoView({ block: 'nearest' }); choose(to); sfx('uiMove|cardTick', { volume: .55 });
  }, true);
  const api = {
    open(r) { if (r !== root) { sel?.classList.remove('sel'); sel = null; } root = r; if (!r) return; r.tfNext = next;          /* the controller asks here too */ if (r.id === 'settings') pages.arrange(); r.style.setProperty('--n', items().length); for (const e of r.querySelectorAll('input[type=range]')) fill(e); choose(first(), { ring: false }); },
    /** where he has just clicked, for a moment */
    pressed: () => press && performance.now() - press.at < 500 ? [press.x, press.y] : null,
    at: () => sel && root?.contains(sel) && seen(sel) ? mid(sel) : null, get sel() { return sel; },
    /** the part of the screen with words on it: nothing floats there */
    box() { const p = root?.querySelector('.panel'); if (!p) return null; const l = items().map(e => e.getBoundingClientRect()); if (!l.length) return null; const h = root.querySelector('h1,h2')?.getBoundingClientRect(); return [Math.min(...l.map(r => r.left)), h?.top ?? 0, Math.max(...l.map(r => r.right)), Math.max(...l.map(r => r.bottom))]; },
  };
  pages.onTurn = () => { sel?.classList.remove('sel'); sel = null; choose(first(), { ring: false }); for (const e of root?.querySelectorAll('input[type=range]') || []) fill(e); };
  return api;
}
