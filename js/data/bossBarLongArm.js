// THE LONG ARM'S BOSS BAR: a length of his own chain in a black iron trough, glowing. What he has lost has gone cold and come apart.
// Same place, size, name and phase marks as every boss bar. What draw(g, b) gets: js/data/bossBars.js. Register it with BOSS_BARS.longArm = LONG_ARM_BAR and `bar: 'longArm'` in his def.
import { glassFront, path } from '../hud/water.js';
const TAU = Math.PI * 2, rnd = i => { const x = Math.sin(i * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); };
function kept(g, b, name, paint) { let c = b.mem[name]; const W = g.canvas.width, H = g.canvas.height; if (!c || c.width !== W || c.height !== H) { c = b.mem[name] = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.setTransform(g.getTransform()); q.lineJoin = q.lineCap = 'round'; paint(q); } g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore(); }
const down = (g, y0, y1, list) => { const f = g.createLinearGradient(0, y0, 0, y1); list.forEach((c, i) => f.addColorStop(i / (list.length - 1), c)); return f; };
export const LONG_ARM_BAR = {
  id: 'longArm', name: 'The chain', colors: { ink: '#07060f', rim: '#9fb2d6', glass: '#12101f', lost: '#ffd9a8', iron: ['#8d9cb8', '#3c4763', '#141828'], cold: ['#3a4058', '#20243a', '#0e101d'], hot: ['#ffe9b0', '#ff7a24', '#a3140c'] },
  draw(g, b) {
    const { T, C } = b, P = 30, n = Math.floor(T.len / P), end = T.at(b.hp), beat = b.still ? .4 : Math.pow(Math.max(0, Math.sin(b.t * 3.1)), 10);
    kept(g, b, 'back', q => {
      path(q, T); q.strokeStyle = C.ink; q.lineWidth = 17; q.stroke(); path(q, T); q.strokeStyle = down(q, 2, 46, C.iron); q.lineWidth = 11; q.stroke(); path(q, T); q.fillStyle = down(q, 10, 40, ['#05040b', '#141022', '#241828']); q.fill();
      for (let i = 0; i < 26; i++) { const x = T.at(.02 + i * .0385), s = i % 2 ? 1 : -1, y = T.mid(x) + s * (T.r(x) + 3); q.beginPath(); q.arc(x, y, 1.9, 0, TAU); q.fillStyle = '#c3d0ea'; q.fill(); q.strokeStyle = C.ink; q.lineWidth = 1.2; q.stroke(); }          // rivets
      q.strokeStyle = '#d5def055'; q.lineWidth = 1.4; for (let i = 0; i < 18; i++) { const x = T.at(rnd(i)), y = T.mid(x) - T.r(x) - 4 + rnd(i + 9) * 3; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 8 + rnd(i + 30) * 18, y + 1); q.stroke(); }                                                          // scratches
    });
    g.save(); path(g, T); g.clip(); g.lineCap = 'round';
    if (b.hp > .002) { const f = g.createLinearGradient(end - 150, 0, end, 0); f.addColorStop(0, '#ff3a1200'); f.addColorStop(1, '#ff5a1c66'); g.fillStyle = f; g.fillRect(end - 150, 6, 150, 40); g.fillStyle = `rgba(255,60,18,${(.12 + .12 * beat + .3 * b.hit).toFixed(3)})`; g.fillRect(T.x0, 6, Math.max(0, end - T.x0), 40); }
    // the links: flat ones and ones seen from the side, by turns
    const link = (x, y, flat, hot, white) => { const pal = hot ? C.hot : C.cold, w = flat ? 14.5 : 17, h = flat ? 8.2 : 1.2; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, TAU); g.strokeStyle = C.ink; g.lineWidth = flat ? 9.6 : 11; g.stroke(); g.strokeStyle = down(g, y - 12, y + 12, pal); g.lineWidth = flat ? 5.4 : 7; g.stroke(); if (hot) { g.globalAlpha = Math.min(1, .35 + white); g.beginPath(); g.ellipse(x, y - 1, w - 1, h, 0, Math.PI * 1.1, Math.PI * 1.9); g.strokeStyle = '#fff3cf'; g.lineWidth = 1.7; g.stroke(); g.globalAlpha = 1; } };
    for (const pass of [0, 1]) for (let i = 0; i <= n; i++) { if ((i % 2) !== pass) continue; const x0 = T.x0 + 12 + i * P, hot = x0 < end - 2; let x = x0, y = T.mid(x0) + 1; const near = Math.max(0, 1 - (end - x0) / 120);
      if (!hot) { y += 6 + rnd(i) * 5; x += (rnd(i + 5) - .5) * 9; } else if (!b.still) { x += Math.sin(b.t * 41 + i) * b.hit * 1.8; y += Math.sin(b.t * 2 + i * .4) * .6 + Math.sin(b.t * 37 + i * 2) * b.hit * 1.4; }   // lost links lie on the floor of the trough
      link(x, y, i % 2 === 0, hot, near * .7 + b.hit * .6 + beat * .25); }
    if (b.lag > b.hp + .002) { g.globalAlpha = .75; g.fillStyle = C.lost; g.fillRect(end, T.mid(end) - 2, T.at(b.lag) - end, 4); g.globalAlpha = 1; }
    g.restore(); glassFront(g, T, { ...C, rim: '#9fb2d640' }, 1.4);
    if (!b.still) for (const c of b.cuts) if (c.age < .6) for (let i = 0; i < 6; i++) { const k = c.age / .6, x = T.at(c.from) + (rnd(c.to * 71 + i) * 70 - 20) * k, y = T.mid(x) - Math.sin(k * Math.PI) * (5 + rnd(i) * 15) + k * 12; g.globalAlpha = 1 - k; g.fillStyle = C.hot[i % 2]; g.beginPath(); g.arc(x, y, 2.5 - 1.5 * k, 0, TAU); g.fill(); } g.globalAlpha = 1;
    // a shackle holds one end, his helm's slit watches from the other
    kept(g, b, 'ends', q => { const S = (c, w, fn) => { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); fn(); q.stroke(); }; for (const [c, w] of [[C.ink, 14], [C.iron[1], 9.5], [C.iron[0], 2.4]]) S(c, w, () => { q.arc(966, 25, 14, -2.2, 2.2); }); q.fillStyle = C.iron[1]; q.strokeStyle = C.ink; q.lineWidth = 2.6; q.beginPath(); q.roundRect(948, 6, 13, 38, 3); q.fill(); q.stroke();
      q.beginPath(); q.moveTo(30, 1); q.quadraticCurveTo(50, 8, 47, 25); q.quadraticCurveTo(42, 42, 30, 49.5); q.quadraticCurveTo(18, 42, 13, 25); q.quadraticCurveTo(10, 8, 30, 1); q.closePath(); q.fillStyle = down(q, 0, 50, C.iron); q.fill(); q.strokeStyle = C.ink; q.lineWidth = 3; q.stroke();
      q.lineWidth = 2; q.strokeStyle = '#0b0d18'; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(30 + s * 17, 11); q.lineTo(30 + s * 4, 21); q.stroke(); q.strokeStyle = '#b7c4de88'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(30 + s * 17, 9.6); q.lineTo(30 + s * 4, 19.4); q.stroke(); q.lineWidth = 2; q.strokeStyle = '#0b0d18'; for (let i = 0; i < 3; i++) { q.beginPath(); q.moveTo(30 + s * 5, 30 + i * 4.4); q.lineTo(30 + s * 11, 26.5 + i * 4.4); q.stroke(); } } });
    g.fillStyle = b.hp > 0 ? `rgb(255,${70 + 120 * Math.max(b.hit, beat * .4) | 0},30)` : '#1a0b10'; g.beginPath(); g.moveTo(30, 6); g.quadraticCurveTo(32.8, 20, 30, 42); g.quadraticCurveTo(27.2, 20, 30, 6); g.fill();
  },
};
