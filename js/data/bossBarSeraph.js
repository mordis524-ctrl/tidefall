// THE WINGED ONE'S BOSS BAR: a wing of her own feathers in a dark blue glass. What she has lost has fallen out: only the empty quills are left.
// Same place, size, name and phase marks as every boss bar. What draw(g, b) gets: js/data/bossBars.js. Register it with BOSS_BARS.seraph = SERAPH_BAR and `bar: 'seraph'` in her def.
import { glassFront, path } from '../hud/water.js';
const TAU = Math.PI * 2, rnd = i => { const x = Math.sin(i * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); };
function kept(g, b, name, paint) { let c = b.mem[name]; const W = g.canvas.width, H = g.canvas.height; if (!c || c.width !== W || c.height !== H) { c = b.mem[name] = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.setTransform(g.getTransform()); q.lineJoin = q.lineCap = 'round'; paint(q); } g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore(); }
const down = (g, y0, y1, list) => { const f = g.createLinearGradient(0, y0, 0, y1); list.forEach((c, i) => f.addColorStop(i / (list.length - 1), c)); return f; };
const vane = (g, w, h) => { g.beginPath(); g.moveTo(0, -h * .5); g.bezierCurveTo(w * .75, -h * .42, w * .85, h * .10, w * .10, h * .5); g.bezierCurveTo(-w * .55, h * .20, -w * .55, -h * .30, 0, -h * .5); g.closePath(); };
export const SERAPH_BAR = {
  id: 'seraph', name: 'The wing', colors: { ink: '#060418', rim: '#e8c070', glass: '#0b0a2a', lost: '#ffc2d0', gold: ['#fff0b8', '#e0a848', '#6e3520'], a: ['#5a52d0', '#241d7c', '#0e0b3c'], z: ['#ff9f90', '#e0326c', '#6a1450'] },
  draw(g, b) {
    const { T, C } = b, P = 17, n = Math.floor((T.len - 16) / P), end = T.at(b.hp);
    kept(g, b, 'back', q => { path(q, T); q.strokeStyle = C.ink; q.lineWidth = 15; q.stroke(); path(q, T); q.strokeStyle = down(q, 4, 46, C.gold); q.lineWidth = 8; q.stroke(); path(q, T); q.strokeStyle = '#2a1230'; q.lineWidth = 3; q.stroke(); path(q, T); q.fillStyle = down(q, 10, 40, ['#04031a', '#0d0b30', '#1c1048']); q.fill(); });
    g.save(); path(g, T); g.clip(); g.lineCap = 'round';
    for (let i = n; i >= 0; i--) { const x0 = T.x0 + 12 + i * P, k = i / n, here = x0 < end, y = T.mid(x0); g.save(); g.translate(x0, y);
      if (!here) { g.rotate(.9); g.strokeStyle = '#5a5490'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -9 + rnd(i) * 5); g.lineTo(0, 11); g.stroke(); g.restore(); continue; }
      const last = clamp01(1 - (end - x0) / 90), sway = b.still ? 0 : Math.sin(b.t * 2.2 - i * .33) * .07 + b.hit * Math.sin(b.t * 38 + i) * .10; g.rotate(.72 + sway); const m = (p, q) => lerp(p, q, k); vane(g, 17, 38); g.fillStyle = C.ink; g.fill(); vane(g, 14.5, 35); const f = g.createLinearGradient(0, 18, 0, -18); f.addColorStop(0, m(C.a[2], C.z[2])); f.addColorStop(.55, m(C.a[1], C.z[1])); f.addColorStop(1, m(C.a[0], C.z[0])); g.fillStyle = f; g.fill();
      if (last > 0 || b.hit > .02) { g.globalAlpha = Math.min(.85, last * .55 + b.hit * .5); g.fillStyle = '#ffd8dc'; g.fill(); g.globalAlpha = 1; } g.strokeStyle = m('#b9b4ff', '#ffe0c8'); g.globalAlpha = .75; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(2, 2, 0, 17); g.stroke(); g.globalAlpha = 1; g.restore(); }
    if (b.lag > b.hp + .002) { g.globalAlpha = .7; g.fillStyle = C.lost; g.fillRect(end, T.mid(end) - 1.5, T.at(b.lag) - end, 3); g.globalAlpha = 1; }
    g.restore(); glassFront(g, T, { ...C, rim: '#ffe6b040' }, 1.4);
    if (!b.still) for (const c of b.cuts) if (c.age < 1.4) for (let i = 0; i < 3; i++) { const k = c.age / 1.4, x = T.at(c.from) - rnd(c.to * 71 + i) * 22 + Math.sin(k * 7 + i * 2) * 7, y = T.mid(x) + 4 + k * 24; g.save(); g.globalAlpha = (1 - k) * .95; g.translate(x, y); g.rotate(1.2 + Math.sin(k * 6 + i) * .7); vane(g, 7, 17); g.fillStyle = C.z[i % 2]; g.fill(); g.restore(); }
    kept(g, b, 'ends', q => { for (const [x, s] of [[30, -1], [970, 1]]) { q.save(); q.translate(x, 25); q.scale(s, 1); q.beginPath(); q.moveTo(-15, -11); q.lineTo(4, -22); q.lineTo(26, 0); q.lineTo(4, 22); q.lineTo(-15, 11); q.closePath(); q.fillStyle = down(q, -22, 22, C.gold); q.fill(); q.strokeStyle = C.ink; q.lineWidth = 3; q.stroke(); q.beginPath(); q.moveTo(-7, 0); q.lineTo(4, -12); q.lineTo(15, 0); q.lineTo(4, 12); q.closePath(); q.fillStyle = down(q, -12, 12, ['#ffd0dc', '#ff3f86', '#6a1040']); q.fill(); q.lineWidth = 2; q.stroke(); q.restore(); } });
  },
};
function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function lerp(a, b, k) { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; }
