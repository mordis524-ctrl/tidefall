// FREESOUNDS: the sounds of every menu, from one place. No window had to be touched: this listens to the page and knows the windows from WINDOWS
// (js/data/controller.js), so a new window has them by itself. Whatever already makes a sound of its own keeps it: a click is only heard when nothing else was.
import { soundCount, sfx, lastSound } from '../audio.js';
import { REACHABLE, WINDOWS } from '../data/controller.js';

const THINGS = REACHABLE + ', .slot:not(.empty)', SKIP = /#title|#load|#padBoard|#hatch|opCard|#dead|#win\b/;
const own = WINDOWS.filter(w => w.quiet).map(w => w.quiet).join(',');          // these make their own sounds: nothing from here, neither for opening nor for clicking
const roots = WINDOWS.filter(w => !w.soft).map(w => w.root).join(','), windows = WINDOWS.filter(w => !w.soft && !w.shown && !SKIP.test(w.root) && w.root !== '.screen.on:not(.hubPage)').map(w => w.root);
const seen = el => el.checkVisibility ? el.checkVisibility() : el.getClientRects().length > 0;
export function createMenuSounds() {
  let over = null, open = false;
  const top = () => windows.some(q => { const el = document.querySelector(q); return !!el && !el.matches(own) && seen(el); });
  const spoke = () => performance.now() - lastSound.at < 140 && !/^(step|hit|crit|swing|block|land|jump|dodge)/.test(lastSound.name);
  // a window has opened or closed. Quiet when it has said so itself, or when he has just pressed "back"
  function look() { const now = top(); if (now === open) return; open = now; if (!spoke()) sfx(now ? 'uiOpen|' : 'uiClose|'); }
  addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;          // the controller has its own (js/controls/padMenu.js), a finger has none
    const el = e.target.closest?.(THINGS); if (el === over) return; over = el; if (!el || el.disabled || !el.closest(roots) || el.closest(own)) return;
    const n = soundCount(); setTimeout(() => { if (soundCount() === n) sfx('uiMove|'); });
  }, true);
  addEventListener('click', e => {
    const el = e.target.closest?.(THINGS); if (!el || el.disabled || !el.closest(roots) || el.closest(own)) return;
    const n = soundCount(); setTimeout(() => { if (soundCount() === n) look(); if (soundCount() === n) sfx('uiClick|'); });
  }, true);
  addEventListener('pointerdown', e => { const el = e.target.closest?.('button'); if (el?.disabled && el.closest(roots)) sfx('uiNo|'); }, true);
  const timer = setInterval(look, 70);
  return { look, stop() { clearInterval(timer); } };
}
