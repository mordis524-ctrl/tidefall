// EDGE MARKS: something dangerous comes from outside the picture. A round amber sign sits on that edge and points at it,
// and a soft sound comes from that side. Only draws and plays; what counts as dangerous is in js/game/offScreen.js.
//   const marks = createEdgeMarks({ sound });   marks.update([{ key, x, y, sign }], dt)   x, y = -1 to 1 like on screen, further out = off it
import { EDGE_MARKS as M } from '../data/edgeMarks.js';
import { graphics } from '../graphics/preferences.js';

// a round glass sign with a beak that points at the danger, and a sign inside that always stands upright: ! or a wave
const SHAPE = 'M70 0L36 -19A40 40 0 1 0 36 19Z';
const SIGNS = {
  alert: '<path d="M-7 -23H7L4.6 6H-4.6Z"/><circle cy="17" r="6.4"/>',
  wave: '<path d="M-27 15C-24 -10 -8 -23 9 -19C19 -16 23 -7 18 0C15 -7 7 -8 3 -3C-1 4 5 13 27 15Z"/>',
};
const MARK = `<svg viewBox="-56 -56 136 112" aria-hidden="true"><defs>
  <radialGradient id="emB" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${M.body[0]}"/><stop offset=".5" stop-color="${M.body[1]}"/><stop offset="1" stop-color="${M.body[2]}"/></radialGradient></defs>
  <circle class="halo" r="47" fill="none" stroke="${M.halo}" stroke-width="5"/>
  <path d="${SHAPE}" fill="${M.ink}" stroke="${M.ink}" stroke-width="14" stroke-linejoin="round"/>
  <path d="${SHAPE}" fill="url(#emB)" stroke="${M.rim}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M-29 -11C-25 -23 -15 -30 -3 -31" fill="none" stroke="#fff8e6" stroke-width="5" stroke-linecap="round" opacity=".85"/>
  <g class="sign" fill="${M.sign}" stroke="${M.ink}" stroke-width="7" stroke-linejoin="round" paint-order="stroke"></g></svg>`;

export function createEdgeMarks({ sound }) {
  const box = document.createElement('div'); box.id = 'edgeMarks'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
  const pool = Array.from({ length: M.most }, () => { const d = document.createElement('i'); d.innerHTML = MARK; box.append(d); return { d, sign: d.querySelector('.sign'), halo: d.querySelector('.halo'), key: null, t: 0, a: 0 }; });
  const heard = new WeakSet(); let quiet = 0;
  return {
    update(list, dt) {
      quiet -= dt;
      for (const m of pool) if (m.key && !list.some(q => q.key === m.key)) m.key = null;
      for (const q of list) {
        let m = pool.find(m => m.key === q.key);
        if (!m) { m = pool.find(m => !m.key); if (!m) break; m.key = q.key; m.t = 0; m.sign.innerHTML = SIGNS[q.sign] || SIGNS.alert; }
        m.t += dt;
        // from the middle of the picture toward it, stopped at the frame
        const w = innerWidth / 2, h = innerHeight / 2, x = q.x * w, y = -q.y * h, s = Math.max(Math.abs(x) / (w - M.inset.side), y > 0 ? y / (h - Math.max(M.inset.bottom, innerHeight * M.inset.bottomShare)) : -y / (h - M.inset.top), 1e-3), a = Math.atan2(y, x);
        const breath = graphics.reduceFlash ? .5 : .5 + .5 * Math.sin(m.t * 6), beat = graphics.reduceFlash ? 1 : 1 + .05 * breath + .3 * Math.max(0, 1 - m.t * 5);
        m.d.style.transform = `translate(${(w + x / s).toFixed(1)}px,${(h + y / s).toFixed(1)}px) translate(-50%,-50%) rotate(${a.toFixed(3)}rad) scale(${beat.toFixed(3)})`;
        m.sign.setAttribute('transform', `rotate(${(-a * 57.2958).toFixed(1)})`); m.halo.setAttribute('r', (45 + 8 * breath).toFixed(1)); m.halo.setAttribute('opacity', (.7 - .55 * breath).toFixed(2));
        if (!heard.has(q.key) && quiet <= 0) { heard.add(q.key); quiet = M.soundEvery; sound(Math.max(-1, Math.min(1, x / s / w * 1.1))); }
      }
      for (const m of pool) { m.a += ((m.key ? 1 : 0) - m.a) * Math.min(1, dt * 14); m.d.style.opacity = m.a.toFixed(2); m.d.style.visibility = m.a > .02 ? 'visible' : 'hidden'; }
    },
    get shown() { return pool.filter(m => m.key).length; },   // for automated checks
  };
}
