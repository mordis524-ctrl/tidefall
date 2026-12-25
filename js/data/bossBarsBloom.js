// THE BOSS BARS OF THE DANDLEDOWN: one skin each for Clockmane and the Pick-Me-Not. How a skin works: js/data/bossBars.js.
import { glassFront, path, water } from '../hud/water.js';
import { kept, rim, inside, blob, line, stop, rnd } from './bossBarsRedmoon.js';

const TAU = Math.PI * 2;
const star = (g, x, y, r, a, color, w = 1.5) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); for (let i = 0; i < 7; i++) { const b = a + i / 7 * TAU; g.moveTo(x, y); g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } g.stroke(); };
export const BLOOM_BARS = {
  // ---------- a meadow seen from the side: what he has left is in flower. In his second phase twelve seeds stand along the top, and one after another they are gone ----------
  clockmane: {
    id: 'clockmane', name: 'The flower bed',
    colors: { ink: '#2c1208', rim: '#fff3c0', lost: '#fffbe0', wood: ['#a8d85a', '#5fa83c', '#2a6a3a'], sky: ['#1f3a2c', '#27492e', '#35602f'], petal: ['#fff59a', '#ffd428', '#f08a0c'], seed: '#fffdf2', coat: ['#ffd9a0', '#ee9a44', '#a04a2c'] },
    draw(g, b) {
      const { T, C } = b, end = T.at(b.hp), t = b.t, count = b.foe?.tufts, white = count != null, bald = !white && b.phase >= 3;
      kept(g, b, 'back', q => { rim(q, b, 5.5, C.wood); path(q, T); q.fillStyle = stop(q, 0, 8, 0, 40, C.sky); q.fill(); inside(q, b, () => { for (let i = 0; i < 90; i++) { const x = T.x0 + i * T.len / 90, y = T.mid(x) + 14; q.strokeStyle = i % 2 ? '#4a7a3a' : '#3c6a38'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(x, y); q.lineTo(x + (rnd(i) - .5) * 7, y - 5 - rnd(i + 40) * 6); q.stroke(); } }); });
      inside(g, b, () => {
        if (b.lag > b.hp + .002) { g.fillStyle = C.lost + '66'; const z = T.at(b.lag); g.fillRect(end, 0, z - end, 50); }
        g.fillStyle = stop(g, 0, 8, 0, 40, bald ? ['#c8a05a', '#8a6a34', '#5a3a24'] : ['#c8e86a', '#7cc23c', '#2f7a3c']); g.fillRect(T.x0, 6, Math.max(0, end - T.x0), 44);
        const n = 46, w = T.len / n; for (let i = 0; i < n; i++) { const x = T.x0 + (i + .5) * w; if (x > end - 3) break; const near = Math.min(1, (end - x) / 26), sway = b.still ? 0 : Math.sin(t * 1.6 + i * .7) * 1.8 + b.hit * Math.sin(t * 28 + i) * 2.4, y = T.mid(x) + (i % 2 ? 3.5 : -3.5) + (rnd(i) - .5) * 5, r = (6.8 + rnd(i + 9) * 2.6) * (.45 + .55 * near), u = x + sway;
          if (bald) { line(g, '#7a5a2c', 2.2, [x, T.mid(x) + 13], [u, y]); blob(g, u, y, 3.2 * near + .8, 3.2 * near + .8, '#e8d8a0', C.ink, 1.4); }
          else if (white) { star(g, u, y, r * .9, i, '#ffffff', 1.8); blob(g, u, y, r * .34, r * .34, '#ffe9b0'); }
          else { g.strokeStyle = C.petal[2]; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 9; k++) { const a = i + k / 9 * TAU; g.moveTo(u, y); g.lineTo(u + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); g.strokeStyle = C.petal[1]; g.lineWidth = 2.6; g.beginPath(); for (let k = 0; k < 9; k++) { const a = i + .3 + k / 9 * TAU; g.moveTo(u, y); g.lineTo(u + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); } g.stroke(); blob(g, u, y - .4, r * .30, r * .30, C.petal[0]); } }
        if (b.hp > .004) { const e = g.createLinearGradient(end - 18, 0, end + 2, 0); e.addColorStop(0, 'rgba(255,255,255,0)'); e.addColorStop(1, `rgba(255,252,220,${(.6 + .4 * b.hit).toFixed(2)})`); g.fillStyle = e; g.fillRect(end - 18, 0, 19, 60); }
      });
      glassFront(g, T, { ...C, rim: '#fff3c070' }, 1.5);
      // the count: twelve seeds on the upper edge
      if (white) for (let i = 0; i < 12; i++) { const x = T.at(.045 + i * .0828), y = T.mid(x) - T.r(x) - 2.5, gone = i < count; blob(g, x, y, 6.4, 6.4, C.ink); if (gone) blob(g, x, y, 4.2, 4.2, i === count - 1 && !b.still ? '#ffc81e' : '#6a4a2a'); else { star(g, x, y, 5.6, i, '#ffffff', 1.7); blob(g, x, y, 1.9, 1.9, '#ffdf80'); } }
      kept(g, b, 'front', q => { for (const s of [-1, 1]) { const x = s < 0 ? 27 : 973; q.lineCap = 'round';   // a paw at each end
        blob(q, x, 27, 21, 19, stop(q, 0, 8, 0, 46, C.coat), C.ink, 3); for (const [u, v] of [[-13, -9], [-4.6, -14.5], [4.6, -14.5], [13, -9]]) blob(q, x + u, 27 + v, 6.2, 7, stop(q, 0, 8, 0, 34, C.coat), C.ink, 2.4); blob(q, x, 32, 9.5, 7.5, '#c8506a', C.ink, 2); for (const [u, v] of [[-11.5, -7], [-4.2, -12], [4.2, -12], [11.5, -7]]) blob(q, x + u, 27 + v, 2.7, 3.2, '#e8788a'); } });
      if (!b.still) for (const c of b.cuts) if (c.age < 1.1) for (let i = 0; i < 4; i++) { const f = c.age / 1.1, x = T.at(c.from) + (rnd(c.to * 77 + i) - .3) * 70 * f, y = T.mid(x) - 4 - Math.sin(f * 2.4) * 16; g.globalAlpha = 1 - f; if (white) star(g, x, y, 4.5, c.age * 4 + i, '#ffffff', 1.4); else { g.save(); g.translate(x, y); g.rotate(c.age * 6 + i); blob(g, 0, 0, 5, 2, C.petal[i % 3], C.ink, 1.2); g.restore(); } } g.globalAlpha = 1;
    },
  },
  // ---------- a stem of black thorns. The red in it is what keeps it standing, and it beats ----------
  pickmenot: {
    id: 'pickmenot', name: 'The stem',
    colors: { ink: '#0c0309', rim: '#c08a9a', foam: '#ffb0a8', deep: '#3a0412', water: ['#ff6a70', '#c8142e', '#5a0818'], lost: '#ffd0c0', wood: ['#5a4450', '#2e1c2a', '#140a14'], thorn: ['#f4d0a8', '#a83a3c', '#3a0c1c'] },
    draw(g, b) {
      const { T, C } = b, t = b.t, rate = [1.05, 1.4, 1.9][Math.min(2, b.phase - 1)], p = b.still ? 0 : Math.max(0, Math.sin(t * rate * TAU * .5)) ** 6, end = T.at(b.hp);
      kept(g, b, 'back', q => {
        for (let i = 0; i < 26; i++) { const x = T.at(.02 + i * .0385), s = i % 2 ? 1 : -1, y = T.mid(x) + s * (T.r(x) + 3), h = 6 + rnd(i) * 5; q.beginPath(); q.moveTo(x - 6, y); q.quadraticCurveTo(x - 1, y + s * h * .5, x + 5, y + s * h); q.quadraticCurveTo(x + 4, y + s * h * .3, x + 7, y); q.closePath(); q.fillStyle = stop(q, 0, y, 0, y + s * h, [C.thorn[2], C.thorn[1], C.thorn[0]]); q.fill(); q.strokeStyle = C.ink; q.lineWidth = 2; q.stroke(); }
        rim(q, b, 5, C.wood); path(q, T); q.fillStyle = stop(q, 0, 8, 0, 40, ['#0e050c', '#1a0a16', '#26101c']); q.fill(); inside(q, b, () => { q.strokeStyle = '#4a1a2e'; q.lineWidth = 1.6; for (let i = 0; i < 22; i++) { let x = T.at(i / 22), y = T.mid(x) + (rnd(i) - .5) * 16; q.beginPath(); q.moveTo(x, y); for (let k = 0; k < 4; k++) q.lineTo(x += 11, y += (rnd(i * 5 + k) - .5) * 9); q.stroke(); } });
      });
      water(g, T, b.hp, C, { t: t * .45, wave: 1 + b.hit * 4 + p * 1.6, lag: b.lag, still: b.still });
      inside(g, b, () => { if (b.hp > .004) { g.save(); g.beginPath(); g.rect(T.x0, 0, Math.max(0, end - T.x0), 60); g.clip(); g.strokeStyle = `rgba(20,2,10,.55)`; g.lineWidth = 2.6; g.beginPath(); for (let x = T.x0; x < end; x += 6) { const y = T.mid(x) + Math.sin(x * .035) * 5; x === T.x0 ? g.moveTo(x, y) : g.lineTo(x, y); if ((x | 0) % 42 < 6) { g.lineTo(x + 9, y + ((x | 0) % 84 < 42 ? -9 : 9)); g.moveTo(x, y); } } g.stroke(); g.restore();
        const e = g.createRadialGradient(end - 6, T.mid(end), 0, end - 6, T.mid(end), 60 + p * 40); e.addColorStop(0, `rgba(255,120,110,${(.45 + .4 * p + .3 * b.hit).toFixed(2)})`); e.addColorStop(1, 'rgba(255,40,60,0)'); g.fillStyle = e; g.fillRect(end - 110, 0, 112, 60); } });
      glassFront(g, T, { ...C, rim: '#c08a9a55' }, 1.5);
      kept(g, b, 'front', q => { for (const s of [-1, 1]) { const x = s < 0 ? 28 : 972; for (let i = 0; i < 5; i++) { const a = (s < 0 ? Math.PI : 0) + (i - 2) * .62; q.save(); q.translate(x, 26); q.rotate(a); q.beginPath(); q.moveTo(2, -5); q.quadraticCurveTo(14, -10, 27, 0); q.quadraticCurveTo(14, 10, 2, 5); q.closePath(); q.fillStyle = stop(q, 0, -8, 0, 8, ['#5a2a44', '#2a1022', '#12060f']); q.fill(); q.strokeStyle = C.ink; q.lineWidth = 2.6; q.stroke(); line(q, '#a8243c', 1.5, [6, 0], [20, 0]); q.restore(); } blob(q, x, 26, 8.5, 8.5, '#1a0814', C.ink, 2.4); } });
      for (const x of [28, 972]) { const r = 4 + p * 1.6 + b.hit; blob(g, x, 26, r + 3, r + 3, 'rgba(255,47,79,.35)'); blob(g, x, 26, r, r, b.hp > 0 ? '#ff4a5a' : '#3a0c1c'); }
    },
  },
};
