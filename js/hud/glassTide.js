// GLASS TIDE (Look 1): the switch, the scale and the small helpers its parts share. Off: `glassTide` in js/data/newLooks.js.
// Parts: heroBar.js (health, level, gold, abilities), bossBar.js (+ js/data/bossBars.js for skins), pondStage.js (the Bag's hero on
// his lily pad), glassBag.js (the Bag's own drawing). Styles: css/glassTide.css (fight), css/glassTide-bag.css (Bag and its tabs);
// both only apply under html.glassTide, so the old look stays whole.
import { NEW } from '../data/newLooks.js';
import { FPS } from '../data/glassTide.js';
import { graphics } from '../graphics/preferences.js';
import { fightUnit } from '../ui/size.js';

export const GLASS = !!NEW.glassTide;
if (GLASS) document.documentElement.classList.add('glassTide');
/** Screen pixels per design unit (the layout is 1920 x 1080), with the Interface size in it. css/glassTide.css has the same as --u. */
export const unit = fightUnit;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const still = () => graphics.reduceFlash || calm.matches;

/** A canvas of w x h design units that stays sharp at any window size (scale = pixels per design unit). begin() = cleared context in design units. */
export function surface(w, h, cls, scale = unit) {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d'); canvas.className = cls; canvas.setAttribute('aria-hidden', 'true');
  return { canvas, begin() {
    const k = scale() * Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    g.setTransform(W / w, 0, 0, H / h, 0, 0); g.clearRect(0, 0, w, h); return g;
  } };
}
/** Lets a drawing through at most FPS times a second; when nothing may move, only when `key` changes. Returns seconds since the last, or 0. */
export function pace() {
  let wait = 0, last = '', size = '';
  return (dt, key, forced) => {
    wait += dt; if (wait < 1 / FPS - .002) return 0;
    const now = innerWidth + 'x' + innerHeight + 'x' + unit(); if (still() && !forced && key === last && now === size) { wait = Math.min(wait, .1); return 0; }
    const d = Math.min(.1, wait); wait = 0; last = key; size = now; return d;
  };
}
export const put = (el, text) => { if (el.textContent !== text) el.textContent = text; };
export const el = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
