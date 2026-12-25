// FPS METER (the owner, Dec 23): is the game slow, does it hiccup, and what was it doing in that moment?
// F8 shows and hides it on any page of the game (this browser remembers it), or add ?fps to a link. Loaded only when it is on.
// It keeps the five worst hiccups and the average since it was switched on, so a photo AFTER the fight says it all. F8 twice = start over.
// A hiccup = one picture that took more than twice as long as the ones before it, and at least 28 ms.
import { renderer } from '../core.js';
import { G } from '../game/index.js';

const W = 264, H = 54, KEEP = 240;
let box = null, g = null, big = null, sub = null, list = null, on = false;
let last = 0, began = 0, code = 0, n = 0, at = 0, shown = 0, count = 0, before = null;
const times = new Float32Array(KEEP), bad = new Uint8Array(KEEP), log = [], all = new Uint32Array(400);   // all[ms / 2] = how many pictures took that long
let sumMs = 0, pictures = 0, t0 = 0;          // t0 = when play began: every hiccup says when it was
// the FPS that 99 of 100 pictures reach
function low() { let left = Math.ceil(pictures / 100); for (let i = all.length - 1; i >= 0; i--) if ((left -= all[i]) <= 0) return Math.round(1000 / (i * 2 + 1)); return 0; }

function build() {
  box = document.createElement('div'); box.id = 'fpsMeter';
  box.style.cssText = `position:fixed;right:12px;top:46%;z-index:99990;box-sizing:content-box;width:${W}px;padding:10px 12px;border-radius:12px;background:rgba(7,16,36,.88);border:2px solid #7fe0cf;color:#eafcff;font:600 14px/1.35 system-ui,sans-serif;pointer-events:none`;
  box.innerHTML = `<div style="display:flex;align-items:baseline;gap:8px"><b style="font-size:26px;line-height:1"></b><span></span></div><canvas width="${W}" height="${H}" style="display:block;margin:7px 0 6px;width:${W}px;height:${H}px"></canvas><div></div>`;
  big = box.querySelector('b'); sub = box.querySelector('span'); list = box.lastElementChild; g = box.querySelector('canvas').getContext('2d'); document.body.append(box);
}
const stock = () => ({ programs: renderer.info.programs?.length || 0, newest: renderer.info.programs?.at(-1)?.id ?? 0, textures: renderer.info.memory.textures, shapes: renderer.info.memory.geometries });
const middle = () => { const a = [...times.subarray(0, Math.min(n, KEEP))].sort((x, y) => x - y); return a[a.length >> 1] || 16.7; };

function why(ms, was, now) {
  if (now.newest > was.newest || now.programs > was.programs) return 'building new effects';
  if (code > ms * .55) return now.shapes > was.shapes + 6 ? 'placing new things' : 'game code';
  if (now.textures > was.textures) return 'loading a picture';
  return 'graphics card';
}
function draw(mid) {
  const top = Math.max(50, mid * 3); g.clearRect(0, 0, W, H);
  for (const [ms, c] of [[16.7, '#5bd6a955'], [33.3, '#ffd98a55']]) if (ms < top) { g.fillStyle = c; g.fillRect(0, H - ms / top * H, W, 1); }
  for (let i = 0; i < KEEP; i++) { const j = (at + i) % KEEP, h = Math.min(1, times[j] / top) * H; g.fillStyle = bad[j] ? '#ff5f7c' : times[j] > 34 ? '#ffd98a' : '#5bd6a9'; g.fillRect(i * W / KEEP, H - h, W / KEEP + .2, h); }
}
export const fpsMeter = {
  get on() { return on; },
  show(yes) { on = yes; if (on && !box) build(); if (box) box.style.display = on ? 'block' : 'none'; last = began = 0; n = 0; count = 0; log.length = 0; sumMs = pictures = 0; all.fill(0); times.fill(0); bad.fill(0); if (list) list.textContent = 'No hiccups yet'; },
  // at the very start of a picture: the time since the last one belongs to the picture before
  begin() {
    if (!on) return; const now = performance.now(), ms = now - last; if (!last) t0 = now;
    if (last && ms < 2000) {   // longer = the tab was hidden
      const mid = middle(), is = stock(), hic = n > 30 && ms > 28 && ms > mid * 2; times[at] = ms; bad[at] = hic ? 1 : 0; at = (at + 1) % KEEP; n++; if (n > 30) { sumMs += ms; pictures++; all[Math.min(all.length - 1, ms >> 1)]++; }
      if (hic) { count++; const move = G.boss?.act?.kind, who = G.boss?.def?.name; log.push([ms, `${Math.round(ms)} ms, ${why(ms, before || is, is)}${move ? `, ${who}: ${move}` : ''}, at ${Math.floor((now - t0) / 60000)}:${String(Math.floor((now - t0) / 1000) % 60).padStart(2, '0')}`]); log.sort((a, b) => b[0] - a[0]); log.length = Math.min(5, log.length); }
      if (now - shown > 250) { shown = now; let sum = 0, k = 0, worst = 0; for (let i = 1; i <= Math.min(n, KEEP) && sum < 1000; i++) { const v = times[(at - i + KEEP) % KEEP]; sum += v; k++; } for (const v of times) worst = Math.max(worst, v);
        big.textContent = `${Math.round(k / sum * 1000)} FPS`; sub.textContent = `slowest ${Math.round(worst)} ms`; list.textContent = ''; for (const t of [...(globalThis.tfSharp?.share < 1 ? [`Sharpness ${Math.round(tfSharp.share * 100)}%`] : []), pictures ? `Average ${Math.round(1000 * pictures / sumMs)} FPS, low ${low()}` : 'Measuring', ...(count ? [`Hiccups: ${count}. The worst:`, ...log.map(l => l[1])] : ['No hiccups yet'])]) { const d = document.createElement('div'); d.textContent = t; list.append(d); } draw(mid); }
    }
    before = stock(); last = began = now; code = 0;
  },
  end() { if (on && began) code = performance.now() - began; },
  get state() { return { count, log: log.map(l => l[1]), average: pictures ? 1000 * pictures / sumMs : 0, low: low(), n, mid: middle() }; },   // for automated checks
};
