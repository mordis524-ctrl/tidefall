// STILL WATER (switch `stillWater`): what the Bag needs besides its new look (css/stillWater.css). The owner's Look 1 of Dec 28: https://claude.ai/artifact/NJENQvLj4wRm95Jd34YCZe
// The Bag's rules stay in js/stones/bagUi.js, the cards' words in js/screens/newBag.js, the water and the hero in it in js/hud/stillStage.js.
//   setupStill()                  the style, the class `still` on <html>, "Weapons" instead of "Bag" over the list
//   inHandCell(b, show, hide)     the weapon in his hand, first in the list. It shows itself, a click does nothing, dragging it into the list takes it off
//   socketRings(it)               the rings on a weapon's card
//   fitCard(card)                 a weapon with a lot to say: smaller words until everything on its card fits
//   calm(view, w)                 nobody points at a weapon: the one in his hand hangs there, turning, instead of its flat picture
//   loadAhead(view, st, hero)     loads the weapons he carries before the Bag asks for them
import { BAG_WORDS as W } from '../data/newScreens.js';
import { STONES, parseKey } from '../data/tidestones.js';
import { STILL } from '../ui/stillSigns.js';

const $ = id => document.getElementById(id); let soon = 0;
export function setupStill() {
  if (!STILL) return; const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/stillWater.css', import.meta.url).href; document.head.append(css);
  document.documentElement.classList.add('still'); document.querySelector('#packTabs [data-tab=bag]').textContent = W.weapons;
}
export function inHandCell(b, show, hide) {
  b.classList.add('inHand'); b.setAttribute('aria-label', `${b.getAttribute('aria-label')}, ${W.inHand.toLowerCase()}`); const word = document.createElement('small'); word.className = 'inHandWord'; word.textContent = W.inHand; b.append(word);
  b.addEventListener('pointerenter', show); b.addEventListener('pointerleave', hide); b.addEventListener('blur', hide);
  b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { const r = b.getBoundingClientRect(); show({ clientX: r.right, clientY: r.top, currentTarget: b }); } });
  return b;
}
// its sockets on the card: a ring each, a set stone fills its ring with its color
export const socketRings = it => `<div class="sk"><span class="rings">${Array.from({ length: it.sockets }, (_, i) => { const k = it.stones?.[i]; return k ? `<i class="on" style="--g:${STONES[parseKey(k)?.id]?.color}"></i>` : '<i></i>'; }).join('')}</span><span>${W.sockets}</span></div>`;
export function fitCard(card) {
  if (!card || card.classList.contains('two')) return; const over = () => { const c = card.getBoundingClientRect(); if (!c.height) return false; for (const e of card.querySelectorAll('.nbNums,.nbSock,.sockets,.mark,.pw,.f,.how,.wPower,.wMarks,.wWord')) if (e.getBoundingClientRect().bottom > c.bottom + 1) return true; return false; };
  card.classList.remove('nbFull'); card.style.removeProperty('--fit'); for (const k of [.92, .85, .78, .7, .62]) { if (!over()) return; if (k < .8) card.classList.add('nbFull')/* the saying at the end goes first */; card.style.setProperty('--fit', k); }
}
export function calm(view, w) {
  const card = $('weaponCard'), art = card?.querySelector('.wSlot .itemArt'); if (!w || !art || card.classList.contains('two') || !view.can(w)) return;
  art.classList.add('real3d');          // only the pool of light until the real one is in, never the flat picture
  if (!$('inv').classList.contains('open') || $('inv').classList.contains('hubOther')) return;
  if (!art.classList.contains('on3d') || !art.querySelector('canvas')) art.classList.remove('on3d'); clearTimeout(soon); soon = setTimeout(() => { if (art.isConnected && $('tip').style.display !== 'block' && $('inv').classList.contains('open')) view.show(w, art); }, 50);          // the short wait: the mouse going from one weapon to the next crosses a gap
}
// The files of what he carries are loaded while he plays, one at a time, the one in his hand first. What he picks up later is found by the next look.
export function loadAhead(view, st, hero) {
  if (!STILL) return; const had = new Set(); let busy = false;
  setInterval(() => {
    if (busy || !hero()) return; const it = [st.eq.weapon, st.eq.left, ...st.inv].find(w => w && !had.has(w.name) && view.can(w)); if (!it) return;
    had.add(it.name); busy = true; view.warm(it).catch(() => {}).finally(() => { busy = false; });          // a failed one is asked for again when the Bag shows it
  }, 400);
}
