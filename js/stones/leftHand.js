// THE LEFT HAND IN THE BAG (switch `dualWield`): the second pad in the weapon card. js/stones/bagUi.js makes it and hands over what it may do.
//   const left = createLeftHand({ st, hero(), toast, sfx, showTip(it, e), hideTip, redraw, swap, takeOff })
//   left.draw(card, rightSlot)   after renderWeapon      left.picking   the next click on a weapon in the Bag puts it in the left hand
//   left.done()                  a weapon was picked     left.mark(bag) the Bag shows what fits while picking
// Three ways in: click the pad and then a weapon, drag a weapon onto the pad, or Shift + double-click a weapon.
import { RAR } from '../data/items.js';
import { DUAL } from '../data/dualWield.js';
import { fitsLeft } from '../dualRules.js';
import { twoHanded } from '../equip.js';
import { picture } from '../itemArt.js';
import { icon } from '../ui/icons.js';
import { draggable, dropSpot } from '../ui/drag.js';

const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/dualWield.css', import.meta.url).href; document.head.append(css);
const W = DUAL.words, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };

export function createLeftHand({ st, toast, sfx, showTip, hideTip, redraw, swap, takeOff }) {
  let picking = false;
  function start() {
    if (picking) { picking = false; sfx('uiClick|pickup'); redraw(); return; }
    if (!st.eq.weapon) { toast(W.needRight); return; }
    if (twoHanded(st.eq.weapon)) { toast(st.eq.weapon.name + ' needs both hands.'); return; }
    if (!st.inv.some(fitsLeft)) { toast(W.none); return; }
    picking = true; hideTip(); sfx('uiClick|pickup'); redraw();
  }
  addEventListener('keydown', e => { if (picking && e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); picking = false; redraw(); } }, true);
  return {
    swap, done() { picking = false; },
    get picking() { if (picking && !document.getElementById('inv').classList.contains('open')) picking = false; return picking; },
    mark(bag) { bag.classList.toggle('picking', picking); },
    draw(card, rightSlot) {
      const it = st.eq.left, both = st.eq.weapon && twoHanded(st.eq.weapon), hands = el('div', 'hands'), R = el('div', 'hand rhand'), L = el('div', 'hand lhand' + (picking ? ' picking' : '') + (both ? ' shut' : ''));
      const slot = el('button', 'slot lSlot' + (it ? '' : ' empty'));
      if (it) {
        slot.dataset.rarity = it.rar; slot.style.setProperty('--glint', RAR[it.rar].c); slot.append(picture(it));
        slot.onpointerenter = e => { if (!picking) showTip(it, e); }; slot.onpointerleave = hideTip;
        draggable(slot, { kind: 'wornLeft', picture: () => picture(it), onStart: hideTip, onDrop: spot => { if (!spot) return; if (spot.closest('#weaponCard')) swap(); else takeOff(); } });
      } else slot.innerHTML = `<span class="ghost">${icon(both ? 'lock' : 'daggers')}</span>`;
      slot.onclick = start; slot.setAttribute('aria-label', W.left + ': ' + (it ? it.name + ', click to change it' : both ? st.eq.weapon.name + ' needs both hands' : W.empty)); slot.setAttribute('aria-pressed', picking); slot.title = it ? 'Click to choose another' : '';
      const cap = (w, word) => { const c = el('div', 'handCap'); c.append(el('em', '', word)); if (w) { const b = el('b', '', w.name); b.style.color = w.rar === 'common' ? '#e6e6e6' : RAR[w.rar].c; c.append(b, el('small', '', `${w.stats?.dmg || 0} damage`)); } return c; };
      L.append(slot, cap(it, W.left)); if (!it) L.lastChild.append(el('small', '', both ? 'Held by your big weapon' : picking ? W.pick : W.empty));
      R.append(rightSlot, cap(null, W.right)); hands.append(R, L); card.classList.add('two'); card.append(hands);
      if (it) { const row = el('div', 'handRow'); for (const [t, f] of [[W.swap, swap], [W.off, takeOff]]) { const b = el('button', 'alt', t); b.onclick = f; row.append(b); } L.append(row); }
      const [say, more] = it ? [W.trade, W.rule] : [W.rule, W.trade], fill = t => t.replace('{ability}', Math.round((1 - DUAL.ability) * 100)); card.append(el('p', 'handRule', fill(say))); card.lastChild.title = fill(more);
      dropSpot(L, ['bagWeapon', 'worn']);
      const own = card.dataset.drop?.split(' ') || []; if (!own.includes('wornLeft')) queueMicrotask(() => { card.dataset.drop = 'stone bagWeapon wornLeft'; });
    },
  };
}
