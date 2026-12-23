// EDGE MARKS: something dangerous comes from outside the picture. A drop of red water in glass sits on that edge and points at it,
// and a soft sound comes from that side. Only draws and plays; what counts as dangerous is in js/game/offScreen.js.
//   const marks = createEdgeMarks({ sound });   marks.update([{ key, x, y }], dt)   x, y = -1 to 1 like on screen, further out = off it
import { EDGE_MARKS as M } from '../data/edgeMarks.js';
import { graphics } from '../graphics/preferences.js';

const DROP = `<svg viewBox="-60 -40 120 80" aria-hidden="true"><defs>
  <linearGradient id="emW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.water[0]}"/><stop offset=".5" stop-color="${M.water[1]}"/><stop offset="1" stop-color="${M.water[2]}"/></linearGradient></defs>
  <path d="M54 0C34 -8 18 -30 -14 -30A30 30 0 1 0 -14 30C18 30 34 8 54 0Z" fill="${M.glass}" stroke="${M.ink}" stroke-width="9" stroke-linejoin="round"/>
  <path d="M54 0C34 -8 18 -30 -14 -30A30 30 0 1 0 -14 30C18 30 34 8 54 0Z" fill="none" stroke="${M.rim}" stroke-width="3.5" stroke-linejoin="round"/>
  <path class="w" d="M40 0C26 -5 13 -21 -13 -21A21 21 0 1 0 -13 21C13 21 26 5 40 0Z" fill="url(#emW)"/>
  <path d="M-29 -9C-26 -17 -17 -20 -8 -19" fill="none" stroke="#fff3ee" stroke-width="4.5" stroke-linecap="round" opacity=".9"/></svg>`;

export function createEdgeMarks({ sound }) {
  const box = document.createElement('div'); box.id = 'edgeMarks'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
  const pool = Array.from({ length: M.most }, () => { const d = document.createElement('i'); d.innerHTML = DROP; box.append(d); return { d, key: null, t: 0, a: 0 }; });
  const heard = new WeakSet(); let quiet = 0;
  return {
    update(list, dt) {
      quiet -= dt;
      for (const m of pool) if (m.key && !list.some(q => q.key === m.key)) m.key = null;
      for (const q of list) {
        let m = pool.find(m => m.key === q.key);
        if (!m) { m = pool.find(m => !m.key); if (!m) break; m.key = q.key; m.t = 0; }
        m.t += dt;
        // from the middle of the picture toward it, stopped at the frame
        const w = innerWidth / 2, h = innerHeight / 2, x = q.x * w, y = -q.y * h, s = Math.max(Math.abs(x) / (w - M.inset.side), y > 0 ? y / (h - M.inset.bottom) : -y / (h - M.inset.top), 1e-3), a = Math.atan2(y, x);
        const beat = graphics.reduceFlash ? 1 : 1 + .12 * Math.sin(m.t * 13) + .5 * Math.max(0, 1 - m.t * 6);
        m.d.style.transform = `translate(${(w + x / s).toFixed(1)}px,${(h + y / s).toFixed(1)}px) translate(-50%,-50%) rotate(${a.toFixed(3)}rad) scale(${beat.toFixed(3)})`;
        if (!heard.has(q.key) && quiet <= 0) { heard.add(q.key); quiet = M.soundEvery; sound(Math.max(-1, Math.min(1, x / s / w * 1.1))); }
      }
      for (const m of pool) { m.a += ((m.key ? 1 : 0) - m.a) * Math.min(1, dt * 14); m.d.style.opacity = m.a.toFixed(2); m.d.style.visibility = m.a > .02 ? 'visible' : 'hidden'; }
    },
    get shown() { return pool.filter(m => m.key).length; },   // for automated checks
  };
}
