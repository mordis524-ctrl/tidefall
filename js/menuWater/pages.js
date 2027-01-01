// WATER MENUS, Settings on a few short pages. Nothing is moved: many files put rows into Settings and look for them there. Every row only learns which page it is on (`data-wm`) and its place
// (`order`), and css/menuWater.css shows the page that is open. The list: PAGES in js/data/menuLooks.js.
import { LOST, PAGES } from '../data/menuLooks.js';
const BOX = '#scSet,.setPair,#ocSet,.ocRow,.setLast';          // boxes around rows, they vanish (display: contents)
export function createPages() {
  const doc = document, set = doc.getElementById('settings'), panel = set.querySelector('.panel'), api = { onTurn: null }; let page = PAGES[0].id, deep = null;
  const el = (tag, id, text) => { const e = doc.createElement(tag); e.id = id; if (text) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
  const tabs = el('div', 'wmTabs'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Pages'); tabs.append(...PAGES.filter(p => !p.under).map(p => { const b = el('button', 'wm_' + p.id, p.name); b.addEventListener('click', () => turn(p.id)); return b; })); panel.querySelector('h2').after(tabs);
  const sub = PAGES.find(p => p.under), more = el('button', 'wmKeys', sub.name); more.addEventListener('click', () => turn(sub.id)); doc.getElementById('setBack').before(more);
  const head = panel.querySelector('h2'), title = head.textContent;
  function turn(id) { page = id; const p = PAGES.find(q => q.id === id); deep = p.under || null; set.dataset.page = id; head.textContent = deep ? p.name : title; for (const b of tabs.children) b.setAttribute('aria-pressed', b.id === 'wm_' + (deep || id)); panel.scrollTop = 0; api.onTurn?.(); }
  function rows(box, out = []) { for (const c of box.children) { if (c.matches('h2,#wmTabs,#setBack,.tgLight,canvas')) continue; if (c.matches(BOX)) rows(c, out); else out.push(c); } return out; }
  const words = e => e.querySelector('.lbl')?.textContent || e.textContent;
  function find(row) {
    // a loose label belongs to the thing it names
    const it = row.matches('label[for]') && doc.getElementById(row.htmlFor) || row; let n = 0;
    for (const p of PAGES) for (const r of p.rows) { n++; if (/^[#.[]/.test(r) ? it.matches(r) || it.querySelector(r) : row.localName === 'div' && words(row).startsWith(r)) return [p.id, n]; }
    for (const [q, id] of Object.entries(LOST)) if (!q || row.closest(q)) return [id, 90];
  }
  Object.assign(api, {
    /** every time Settings opens: others may have added rows since */
    arrange() {
      for (const r of rows(panel)) {
        if (r.matches('.lbl:not([for])') && r.parentNode.matches('.panel,#ocSet') && !/controller/i.test(r.textContent)) { r.dataset.wm = 'never'; continue; }          // the old headings between the rows
        const [id, n] = find(r); r.dataset.wm = id; r.style.setProperty('--o', n); r.classList.toggle('wmWide', !r.matches('label,input') && !r.querySelector(':scope > .row,:scope > input'));
      }
      const map = !!doc.getElementById('ocMap'), list = doc.getElementById('keyList'); list.dataset.wm = map ? 'never' : 'keys';          // his own buttons show the same list, and can be changed
      turn(PAGES[0].id);
    },
    turn, back() { if (!deep) return false; turn(deep); return true; }, get page() { return page; },
  });
  return api;
}
