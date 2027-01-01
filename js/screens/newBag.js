// NEW SCREENS (switch `newScreens`): the Bag that fills the whole screen. The hero stands big on the left, the weapon in his hand and the one he looks at stand side by
// side in the middle, everything he carries is on the right. The Bag's own rules (equipping, stones, dragging) stay in js/stones/bagUi.js: this only draws and asks.
//   FULL                   the switch
//   full()                 is it the Bag's own page right now (not Skills, Souls ...)
//   itemCard(it, eq, p)    the words of the card of a weapon, with green and red arrows against `eq`
//   nowCard(card, w)       damage and attack speed beside the weapon in his hand
//   setup(bag)             the "More stats" button
// Looks: css/newBag.css. The word size: js/screens/textSize.js
import { NEW } from '../data/newLooks.js';
import { RAR, STAT, SLOTS } from '../data/items.js';
import { BAG_WORDS as W } from '../data/newScreens.js';
import { icon } from '../ui/icons.js';
import { STILL } from '../ui/stillSigns.js';   // STILL WATER: the line under the name has the color, not the name

export const FULL = !!NEW.newScreens;
const $ = id => document.getElementById(id);
if (FULL) { const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/newBag.css', import.meta.url).href; document.head.append(css); document.documentElement.classList.add('nb'); import('./textSize.js').then(t => t.screenRows()); }
export const full = () => FULL && $('inv').classList.contains('open') && !$('inv').classList.contains('hubOther');

const SIGN = { dmg: 'sword', as: 'daggers' };
const value = (k, v) => k === 'dmg' ? String(Math.round(v)) : STAT[k].f(v), esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
// One number: what it is, how much, and against the one in his hand. Never the color alone: the arrow says it too
function row(k, it, eq, compare) {
  const v = it.stats?.[k] || 0, d = compare ? v - (eq?.stats?.[k] || 0) : 0, big = Math.abs(d) > 1e-6, much = big ? value(k, Math.abs(d)).replace(/^[+−]/, '') : '';
  return `<div class="nbNum">${icon(SIGN[k] || 'star')}<b>${value(k, v)}</b><span>${STAT[k].n}</span>${big ? `<em class="${d > 0 ? 'up' : 'dn'}" aria-label="${d > 0 ? W.better : W.worse} ${much}">${icon(d > 0 ? 'up' : 'down')}${much}</em>` : compare ? `<em class="same">${W.same}</em>` : ''}</div>`;
}
const others = (it, eq) => [...new Set([...Object.keys(it.stats || {}), ...Object.keys(eq?.stats || {})])].filter(k => STAT[k] && k !== 'dmg' && k !== 'as');

export function itemCard(it, eq, { compare, hands, sockets, marks, word, how }) {
  const R = RAR[it.rar] || RAR.common, ds = compare && !NEW.noStones ? (it.sockets || 0) - (eq?.sockets || 0) : 0;
  return `<div class="n" style="color:${R.c}">${esc(it.name)}</div><div class="t"${STILL ? ` style="color:${R.c}"` : ''}>${[R.n + ' ' + (SLOTS[it.slot]?.n || 'Item').toLowerCase(), hands?.toLowerCase(), it.ilvl ? 'item level ' + it.ilvl : ''].filter(Boolean).join(', ')}</div>`
    + `<div class="nbNums">${row('dmg', it, eq, compare)}${row('as', it, eq, compare)}${others(it, compare ? eq : null).map(k => row(k, it, eq, compare)).join('')}</div>`
    + (it.powerName ? `<div class="pw orange">${icon('star')}<b>${esc(it.powerName)}</b> ${esc(it.powerText)}</div>` : '') + marks + word
    + (sockets ? `<div class="nbSock">${sockets}${ds ? `<em class="${ds > 0 ? 'up' : 'dn'}">${icon(ds > 0 ? 'up' : 'down')}${Math.abs(ds)}</em>` : ''}</div>` : '')
    + (it.flavor ? `<div class="f">${esc(it.flavor)}</div>` : '') + (how ? `<div class="t how">${how}</div>` : '');
}
export function nowCard(card, w) {
  const line = card.querySelector('.wLine'); for (const l of [...card.querySelectorAll('.wLine')].slice(1)) l.remove(); if (!w) return;
  if (line && STILL) line.style.color = RAR[w.rar].c;
  if (line) line.textContent = [RAR[w.rar].n + ' weapon', w.ilvl ? 'item level ' + w.ilvl : ''].filter(Boolean).join(', ');
  const n = document.createElement('div'); n.className = 'nbNums'; n.innerHTML = row('dmg', w) + row('as', w); (card.querySelector('.wName') || card).after(n);
}
export function setup(bag) {
  if (!FULL) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'nbMore'; $('inv').querySelector('.pack').prepend(b);
  const mark = () => { const on = $('inv').dataset.page === 'stats', t = on ? W.less : W.more; if (b.textContent !== t) b.textContent = t; b.setAttribute('aria-expanded', on); };
  b.addEventListener('click', () => { bag.setTab($('inv').dataset.page === 'stats' ? 'bag' : 'stats'); bag.hideTip(); bag.render(); mark(); }); return mark;
}
