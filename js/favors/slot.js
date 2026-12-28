// FAVORS on the screen: the small slot beside the abilities (only for a hero somebody owes something) and the page to pick who comes along.
// Styles: css/favors.css (its own rules for the old look and for html.glassTide). Words and pictures: js/data/favors.js, icons.js, assets/art/favors/.
import { FAVORS } from '../data/favors.js';
import { FAVOR_HELP, FAVOR_LABELS, SCHEMES } from '../data/controls.js';
import { PEOPLE } from '../data/people/redmoon.js';
import { favorIcon, favorIconUrl } from './icons.js';
import * as R from './rules.js';
import { icon } from '../ui/icons.js';

const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/favors.css', import.meta.url).href; document.head.append(css);
const el = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
const names = new Map(PEOPLE.map(p => [p.id, p])), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function createSlots({ api, hero, now, sfx, setPaused, coop, G, st }) {
  const bar = document.getElementById('abil'), spots = []; let page = null, helped = false, shown = [];
  function spot(i) {
    if (spots[i]) return spots[i]; const b = el('button', 'ab favor', `<small>${FAVOR_LABELS[i]}</small><img alt=""><div class="cd"></div><b class="fvSec"></b><i class="fvLive"></i>`); b.type = 'button'; b.id = 'aFavor' + (i ? i + 1 : '');
    b.addEventListener('click', e => { if (e.shiftKey || !shown[i]) api.openPage(); else api.call(i); }); b.addEventListener('contextmenu', e => { e.preventDefault(); api.openPage(); }); bar?.append(b);
    return spots[i] = { b, img: b.querySelector('img'), cd: b.querySelector('.cd'), sec: b.querySelector('.fvSec'), was: null, ready: true };
  }
  function show(list, count, places) {
    shown = list; const n = count ? Math.min(places, Math.max(1, count)) : 0; for (let i = 0; i < Math.max(n, spots.length); i++) { const s = spot(i), F = list[i]; s.b.hidden = i >= n; s.b.classList.toggle('empty', !F); if (F) { s.img.src = favorIconUrl(F.id); s.img.hidden = false; s.b.title = `${F.name}\n${R.words(F)}\nRight-click: pick someone else`; s.b.setAttribute('aria-label', F.name); s.b.classList.toggle('itself', !!F.itself); } else { s.img.hidden = true; s.b.title = 'Somebody owes you one. Pick who comes along.'; } }
    if (count && !helped) { helped = true; for (const k in SCHEMES) { const h = SCHEMES[k].help, at = h.findIndex(r => r[0] === 'Dodge'); h.splice(at < 0 ? h.length : at, 0, ...FAVOR_HELP); } }
    if (page) draw();
  }
  function update(dt, state) {
    for (let i = 0; i < spots.length; i++) { const s = spots[i], v = state(i); if (s.b.hidden || !v) continue; const wait = v.left > .05, p = Math.round(v.left / v.total * 200) / 2; if (p !== s.was) { s.was = p; s.cd.style.setProperty('--p', p + '%'); } const t = wait ? (v.left >= 180 ? Math.ceil(v.left / 60) + 'm' : String(Math.ceil(v.left))) : ''; if (s.sec.textContent !== t) s.sec.textContent = t;
      if (wait === s.ready) { s.ready = !wait; s.b.classList.toggle('wait', wait); if (!wait) { s.b.classList.remove('woke'); void s.b.offsetWidth; s.b.classList.add('woke'); } } s.b.classList.toggle('live', v.on); }
  }

  // ---------- "People who owe you one" ----------
  function card(id) {
    const h = hero(), stand = R.standing(h, id, now()), F = R.favorOf(h, id, now()), on = R.worn(h, now()).includes(id), who = F.who.map(w => names.get(w)?.name).filter(Boolean), c = F.colors, name = who.length > 1 && F.id !== 'notTonight' && F.id !== 'mindTheStep' ? who.slice(0, -1).join(', ') + ' and ' + who.at(-1) : F.id === 'theHaul' ? 'The whole street' : who[0];
    const a = el('article', 'fvCard ' + stand + (on ? ' on' : '')); a.style.cssText = `--card:${c.card};--ink:${c.ink};--edge:${c.edge}`;
    if (stand === 'have') a.innerHTML = `<div class="fvPic"><img src="assets/art/favors/${id}.webp" alt="" loading="lazy"><span>${favorIcon(id)}</span></div><div class="fvText"><h3>${esc(F.name)}</h3><p class="fvWho">${esc(F.id === 'theHaul' ? 'The whole street' : name)}</p><p class="fvDoes">${esc(R.words(F))}</p><p class="fvWhy">${esc(F.why)}</p></div><button type="button">${on ? 'With you' : 'Take along'}</button>`;
    else a.innerHTML = `<div class="fvPic"><span>${favorIcon(id)}</span></div><div class="fvText"><h3>${stand === 'lost' ? esc(F.name) : 'Nobody yet'}</h3><p class="fvWho">${stand === 'lost' ? esc(name) : 'Somebody out there'}</p><p class="fvWhy">${esc(stand === 'lost' ? `“${R.lostOf(id).text}”` : F.hint)}</p></div>`;
    const img = a.querySelector('.fvPic img'); if (img) img.onerror = () => img.remove();
    const b = a.querySelector('button'); if (b) { b.setAttribute('aria-pressed', on); b.onclick = () => { if (api.wear(id)) { sfx(on ? 'swing' : 'loot'); draw(id); } else if (api.clock.fighting) note('Not in the middle of a fight.'); }; } return a;
  }
  const note = t => { const n = page?.querySelector('.fvNote'); if (n) { n.textContent = t; n.classList.remove('go'); void n.offsetWidth; n.classList.add('go'); } };
  function draw(focus) {
    const h = hero(); if (!page || !h) return; const box = page.querySelector('.fvList'), top = box.scrollTop, order = { have: 0, lost: 1, not: 2 }, n = R.places(h); box.replaceChildren(...[...R.IDS].sort((a, b) => order[R.standing(h, a, now())] - order[R.standing(h, b, now())] || FAVORS[a].order - FAVORS[b].order).map(card)); box.scrollTop = top;
    page.querySelector('.fvNote').textContent = n > 1 ? 'Two of them come along. Once in a fight, each.' : 'One of them comes along. Once in a fight.'; if (focus) [...box.children].find(c => c.querySelector('h3').textContent === FAVORS[focus].name)?.querySelector('button')?.focus();
  }
  function open() {
    if (page || !hero() || document.body.classList.contains('inMenu') || st.dead) return; page = el('div', '', `<section role="dialog" aria-modal="true" aria-labelledby="fvTitle"><header><h2 id="fvTitle">People who owe you one</h2><p class="fvNote"></p></header><button type="button" class="close fvClose" aria-label="Close">${icon('close', { cls: 'inherit' })}</button><div class="fvList"></div></section>`); page.id = 'favorPage'; document.body.append(page); draw(); setPaused(true); sfx('uiOpen|turn');
    page.addEventListener('click', e => { if (e.target === page || e.target.closest('.fvClose')) close(); }); page.querySelector('.fvClose').focus({ preventScroll: true });
  }
  function close() { if (!page) return; page.remove(); page = null; setPaused(false); sfx('uiClose|turn'); }
  // ---------- the moment somebody owes him one: they say so themselves ----------
  let card_ = null, queue = [];
  function offer(F, l) { if (card_) { queue.push([F, l]); return; } const w = names.get(l.who), c = F.colors, e = card_ = el('div', 'fvOffer', `<span>${favorIcon(F.id)}</span><div><b>${esc(w?.name || '')}</b><p>${esc(l.text)}</p><small><em>${esc(F.name)}</em> ${F.itself ? 'It works by itself. You’ll know.' : shown.some(x => x.id === F.id) || R.worn(hero(), now()).includes(F.id) ? `Call with <kbd>${FAVOR_LABELS[Math.max(0, R.worn(hero(), now()).indexOf(F.id))]}</kbd>, once in a fight.` : 'Pick who comes along: <kbd>Shift + C</kbd>'}</small></div>`);
    e.style.cssText = `--card:${c.card};--ink:${c.ink};--edge:${c.edge}`; document.body.append(e); sfx('sparkles'); const go = () => { if (!e.isConnected) return; e.classList.add('gone'); setTimeout(() => { e.remove(); if (card_ === e) card_ = null; const n = queue.shift(); if (n) offer(...n); }, 260); }; e.onclick = go; setTimeout(go, 6000 + l.text.length * 45); }

  // while the page is open, keys belong to it
  addEventListener('keydown', e => { if (!page) return; if (e.key === 'Escape' || (e.code === 'KeyC' && !e.ctrlKey && !e.metaKey)) { e.preventDefault(); close(); } if (e.key !== 'Tab' && e.key !== 'Enter' && e.key !== ' ') e.stopImmediatePropagation(); }, true);
  return { show, update, offer, page: open, close, get open() { return !!page; } };
}
