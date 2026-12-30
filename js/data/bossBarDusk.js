// THE BOSS BAR OF ORREN: the last light of an evening. What is left of him is the glowing sky on the left; what he lost is night, with stars.
// On the left his dial: its hands go from six o'clock to midnight as he loses. On the right the cage, one lark in it for every phase he has
// not reached yet. What draw(g, b) gets: js/data/bossBars.js.
import { path } from '../hud/water.js';
import { NEW_ORREN } from './orrenNow.js';
import { kept, inside, blob, line, stop, rnd } from './bossBarsRedmoon.js';

const TAU = Math.PI * 2;
export const DUSK_BAR = {
  id: 'dusk', name: 'The last light',
  colors: { ink: '#0d0418', gold: ['#fff0bc', '#f2a63e', '#8c4218'], lacquer: ['#4a3f9e', '#231b62', '#120c38'], night: ['#1a1148', '#0d0830'], sky: [['#ffd98a', '#ff9440', '#e2465a', '#7a2a86'], ['#ffc06a', '#ff6a34', '#d02a5a', '#5c1f80'], ['#ffb04c', '#f63c22', '#a8143c', '#3c1068']], star: '#fff2d0', lost: '#ffe6a8', sun: '#fff6d4', face: ['#fffaf0', '#ffe8c0', '#d99a72'], hand: '#241a5c', lark: ['#ffd76a', '#5fe0cc', '#ff7f9a'] },
  draw(g, b) {
    const { T, C, t } = b, p = Math.min(2, b.phase - 1), end = T.at(b.hp), cy = T.mid(T.x);
    kept(g, b, 'back', q => {
      path(q, T); q.strokeStyle = C.ink; q.lineWidth = 20; q.stroke(); q.strokeStyle = stop(q, 0, 4, 0, 46, C.gold); q.lineWidth = 14.5; q.stroke(); q.strokeStyle = stop(q, 0, 6, 0, 44, C.lacquer); q.lineWidth = 9; q.stroke();
      if (!NEW_ORREN) for (let i = 1; i < 24; i++) { const x = T.at(i / 24), big = i % 4 === 0; for (const s of [-1, 1]) line(q, i % 2 ? C.gold[2] : C.gold[0], big ? 3 : 1.6, [x, T.mid(x) + s * (T.r(x) + 1.5)], [x, T.mid(x) + s * (T.r(x) + (big ? 6 : 4))]); }
      path(q, T); q.fillStyle = stop(q, 0, 10, 0, 42, C.night); q.fill();
      inside(q, b, () => { for (let i = 0; i < 90; i++) { const x = T.at(rnd(i)); q.globalAlpha = .35 + .5 * rnd(i + 30); blob(q, x, T.mid(x) + (rnd(i + 60) * 2 - 1) * 10, .7 + rnd(i + 9) * 1.1, .7 + rnd(i + 9) * 1.1, C.star); } q.globalAlpha = 1; });
    });
    inside(g, b, () => {
      if (b.lag > b.hp + .001) { g.globalAlpha = .9; g.fillStyle = C.lost; g.fillRect(end, 0, T.at(b.lag) - end, 50); g.globalAlpha = 1; }
      if (b.hp < .001) return;
      g.save(); g.beginPath(); g.rect(T.x0 - 4, 0, end - T.x0 + 4, 52); g.clip();
      g.fillStyle = stop(g, 0, 40, 0, 11, C.sky[p]); g.fillRect(T.x0 - 4, 0, T.len + 8, 52);
      // long clouds that drift, lit from below
      for (let i = 0; i < 9; i++) { const x = T.x0 + ((i / 9 + (b.still ? 0 : t * .008 * (1 + i % 3))) % 1) * (T.len + 160) - 80, y = T.mid(Math.max(T.x0, Math.min(T.x1, x))) - 5 + (i * 37 % 11); g.globalAlpha = .34; blob(g, x, y, 58 + i * 5, 2.6, '#5a1c68'); g.globalAlpha = .45; blob(g, x, y + 1.8, 46 + i * 4, 1.2, C.sun); } g.globalAlpha = 1;
      // the sun itself stands where his health ends
      const r = 30 + 4 * b.hit + (b.still ? 0 : 1.5 * Math.sin(t * 2.3)), z = g.createRadialGradient(end - 5, cy, 0, end - 5, cy, r * 2.4); z.addColorStop(0, 'rgba(255,250,220,1)'); z.addColorStop(.22, 'rgba(255,226,150,.95)'); z.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = z; g.fillRect(end - 90, 0, 92, 52); g.restore();
    });
    // light flies off as larks when he is hit
    if (!b.still) for (const c of b.cuts) { if (c.age > .9) continue; for (let i = 0; i < 4; i++) { const v = c.age, x = T.at(c.from) + (18 + 34 * i) * v * 1.4, y = T.mid(T.at(c.from)) - 4 - (16 + 9 * rnd(i + c.to * 40)) * v, w = 5, fl = Math.sin(v * 26 + i) * 4; g.globalAlpha = 1 - v / .9; line(g, C.ink, 4.2, [x - w, y - fl], [x, y], [x + w, y - fl]); line(g, C.lark[i % 3], 2.2, [x - w, y - fl], [x, y], [x + w, y - fl]); } } g.globalAlpha = 1;
    // the cage on the right
    kept(g, b, 'cage' + b.phase, q => { const x = T.x1 - 6, y = 26; blob(q, x, y + 1, 21, 22, C.ink); blob(q, x, y, 17.5, 18.5, C.lacquer[2]); for (let i = 0; i < 4 - b.phase; i++) { const bx = x - 7 + i * 7, by = y + 6 - (i % 2) * 7; blob(q, bx, by, 4.4, 3.6, C.lark[i], C.ink, 1.6); blob(q, bx + 3.4, by - 2.6, 2.6, 2.4, C.lark[i]); }
      for (const s of [-14, -7, 0, 7, 14]) { q.strokeStyle = C.gold[1]; q.lineWidth = 1.9; q.beginPath(); q.moveTo(x + s * .55, y - 17); q.quadraticCurveTo(x + s * 1.3, y, x + s * .7, y + 17); q.stroke(); } for (const yy of [-17, 0, 17]) line(q, C.gold[yy ? 1 : 0], yy ? 3.4 : 1.8, [x - (yy ? 10 : 17), y + yy], [x + (yy ? 10 : 17), y + yy]); q.strokeStyle = C.gold[0]; q.lineWidth = 2.2; q.beginPath(); q.arc(x, y - 21, 3.4, 0, TAU); q.stroke(); });
    // his dial on the left
    const x = T.x0 + 10, y = 26, beat = b.phaseTime < 1.2 && b.phase > 1 ? 1 - b.phaseTime / 1.2 : 0;
    // THE NEW ORREN: his helmet, and nothing but dark behind the slit
    if (NEW_ORREN) kept(g, b, 'helm', q => { q.save(); q.translate(x, y - 1); const dome = k => { q.beginPath(); q.moveTo(-15 * k, 12 * k); q.lineTo(-16 * k, -4 * k); q.quadraticCurveTo(-15 * k, -21 * k, 0, -23 * k); q.quadraticCurveTo(15 * k, -21 * k, 16 * k, -4 * k); q.lineTo(15 * k, 12 * k); q.lineTo(0, 25 * k); q.closePath(); }; q.lineJoin = 'round'; dome(1); q.lineWidth = 7; q.strokeStyle = C.ink; q.stroke(); q.fillStyle = stop(q, 0, -22, 0, 24, ['#aeb4d6', '#565c86', '#262a4c']); q.fill();
      q.beginPath(); q.moveTo(-3, -23); q.quadraticCurveTo(0, -31, 3, -23); q.lineTo(1.6, -8); q.lineTo(-1.6, -8); q.closePath(); q.lineWidth = 3; q.strokeStyle = C.ink; q.stroke(); q.fillStyle = C.gold[1]; q.fill(); q.beginPath(); q.moveTo(-13.5, -7); q.lineTo(0, -1.5); q.lineTo(13.5, -7); q.lineTo(12.5, -2.6); q.lineTo(0, 3.6); q.lineTo(-12.5, -2.6); q.closePath(); q.fillStyle = '#04020c'; q.fill(); q.lineWidth = 1.3; q.strokeStyle = '#d5daf2'; q.stroke(); line(q, '#d5daf2', 1.6, [0, 4], [0, 23]); for (const s of [-1, 1]) for (const k of [4.6, 7.6, 10.6]) line(q, '#070514', 1.5, [s * k, 5.4 - k * .3], [s * k, 12.6 - k * .4]); q.restore(); });
    else {
    kept(g, b, 'dial', q => { q.save(); q.translate(x, y); q.fillStyle = C.ink; q.beginPath(); q.arc(0, 0, 25, 0, TAU); q.fill(); q.fillStyle = stop(q, 0, -22, 0, 22, C.gold); for (let i = 0; i < 16; i++) { q.save(); q.rotate(i / 16 * TAU); q.fillRect(-2.6, -24, 5.2, 7); q.restore(); } q.beginPath(); q.arc(0, 0, 20.5, 0, TAU); q.fill(); q.fillStyle = C.ink; q.beginPath(); q.arc(0, 0, 16.6, 0, TAU); q.fill(); const f = q.createRadialGradient(-4, -6, 1, 0, 0, 16); f.addColorStop(0, C.face[0]); f.addColorStop(.7, C.face[1]); f.addColorStop(1, C.face[2]); q.fillStyle = f; q.beginPath(); q.arc(0, 0, 15.2, 0, TAU); q.fill(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(q, C.hand, i % 3 ? 1.2 : 2.4, [Math.sin(a) * 13.8, Math.cos(a) * 13.8], [Math.sin(a) * (i % 3 ? 12 : 10.5), Math.cos(a) * (i % 3 ? 12 : 10.5)]); } q.restore(); });
    const gone = 1 - b.hp, hand = (a, l, w) => line(g, C.hand, w, [x - Math.sin(a) * 3, y + Math.cos(a) * 3], [x + Math.sin(a) * l, y - Math.cos(a) * l]); hand(Math.PI + gone * Math.PI, 8.5, 4); hand(gone * 6 * TAU, 12.5, 2.6); blob(g, x, y, 2.4, 2.4, C.gold[1]);
    }
    if (beat) { g.globalAlpha = beat * .8; g.strokeStyle = C.sun; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 20 + (1 - beat) * 16, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  },
};
