// THE BOSS BAR OF THE UNFINISHED: his own sword. The blade is still hot from the fire; what he loses cools to black iron. On the left his
// horned helmet, whose eyes burn brighter with every phase. On the right the point that was never forged: only a chalk drawing of it.
// Dark iron with a cold bright edge all around, because behind it is orange lava. What draw(g, b) gets: js/data/bossBars.js.
import { path } from '../hud/water.js';
import { kept, inside, blob, line, stop, rnd } from './bossBarsRedmoon.js';

const poly = (g, pts, fill, ink, w = 2.8) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (ink) { g.strokeStyle = ink; g.lineWidth = w; g.stroke(); } };
export const FORGE_BAR = {
  id: 'forge', name: 'His sword',
  colors: { ink: '#07040f', edge: '#d9defc', iron: ['#7f86b8', '#2c2a4c', '#100d20'], cold: ['#3b3858', '#1f1c35', '#0f0c1d'], dent: '#0a0815', scrape: '#5a5782', hot: [['#ffc65a', '#f77f1c', '#cf3a0c', '#7c150c'], ['#ffdb72', '#ff9420', '#e2460e', '#8e180c'], ['#fff6bd', '#ffbe3c', '#f7600f', '#a81d0a']], glint: '#fffbe2', slag: '#3a0d12', cool: ['#c9280c', '#5c0f12'], crack: '#ff7a1e', bone: ['#ffffff', '#d5d3ee', '#8a86b4'], eye: '#ff8a1e', eyeHot: '#fff2a8', chalk: '#f0eaff', grip: ['#b4532c', '#5c2018'] },
  draw(g, b) {
    const { T, C, t } = b, end = T.at(b.hp), p = Math.min(2, b.phase - 1), y0 = x => T.mid(Math.max(T.x0 + 1, Math.min(T.x1 - 1, x)));
    kept(g, b, 'back', q => {
      // the point that was never forged: chalk
      q.setLineDash([7, 5]); q.lineCap = 'butt'; poly(q, [[946, 12], [972, 12], [996, y0(950)], [972, 40], [946, 40]], 'rgba(20,12,40,.62)', C.chalk, 2.4); q.setLineDash([]); q.lineCap = 'round';
      path(q, T); q.strokeStyle = C.ink; q.lineWidth = 21; q.stroke(); q.strokeStyle = C.edge; q.lineWidth = 15.5; q.stroke(); q.strokeStyle = stop(q, 0, 4, 0, 46, C.iron); q.lineWidth = 12; q.stroke();
      for (let i = 1; i < 12; i++) { if (i % 4 === 0) continue; const x = T.at(i / 12); for (const s of [-1, 1]) blob(q, x, T.mid(x) + s * (T.r(x) + 3.2), 2.5, 2.2, C.bone[1], C.ink, 1.8); }
      path(q, T); q.fillStyle = stop(q, 0, 10, 0, 42, C.cold); q.fill(); path(q, T); q.strokeStyle = C.ink; q.lineWidth = 2.6; q.stroke();
      inside(q, b, () => { for (let i = 0; i < 46; i++) { const x = T.at(rnd(i)), y = T.mid(x) + (rnd(i + 90) * 2 - 1) * 10, w = 5 + rnd(i + 40) * 9; q.globalAlpha = .75; blob(q, x, y, w, 2.4 + rnd(i + 7) * 2, C.dent); q.globalAlpha = .55; line(q, C.scrape, 1.3, [x - w * .7, y + 2.8], [x + w * .5, y + 3.2]); } q.globalAlpha = 1; });
    });
    inside(g, b, () => {
      // just lost: dark red, going out from the far side
      for (const c of b.cuts) { const k = Math.max(0, 1 - c.age / 2.4); if (!k) continue; const l = T.at(Math.min(c.from, c.to)), r = T.at(Math.max(c.from, c.to)); g.globalAlpha = k; g.fillStyle = stop(g, l, 0, r, 0, C.cool); g.fillRect(l, 0, r - l, 50); } g.globalAlpha = 1;
      if (b.lag > b.hp + .001) { const z = T.at(b.lag); g.globalAlpha = .9; g.fillStyle = stop(g, end, 0, z, 0, C.cool); g.fillRect(end, 0, z - end, 50); g.globalAlpha = 1; }
      if (b.hp < .001) return;
      g.save(); g.beginPath(); g.moveTo(T.x0 - 4, 0); g.lineTo(end - 7, 0); g.lineTo(end + 3, 17); g.lineTo(end - 5, 25); g.lineTo(end + 5, 34); g.lineTo(end - 4, 50); g.lineTo(T.x0 - 4, 50); g.closePath(); g.clip();
      g.fillStyle = stop(g, 0, 10, 0, 41, C.hot[p]); g.fillRect(T.x0 - 4, 0, end - T.x0 + 12, 50);
      // light runs along the blade
      if (!b.still) for (let i = 0; i < 3; i++) { const x = T.x0 + ((t * .11 + i / 3) % 1) * T.len, w = 46; g.globalAlpha = .30 + .12 * p; g.fillStyle = C.glint; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w - 18, 50); g.lineTo(x - 18, 50); g.closePath(); g.fill(); } g.globalAlpha = 1;
      // its teeth: black iron along the lower edge
      for (let x = T.x0 + 14; x < end; x += 34) { const y = T.mid(x) + T.r(x); poly(g, [[x, y + 3], [x + 9, y - 8.5], [x + 14, y - 3], [x + 28, y + 3]], C.slag); }
      g.lineCap = 'round'; g.strokeStyle = C.glint; g.lineWidth = 2.6; g.globalAlpha = .95; g.beginPath(); for (let i = 0; i <= 24; i++) { const x = T.x0 + 12 + (end - T.x0 - 26) * i / 24; g.lineTo(x, T.mid(x) - T.r(x) * .58); } if (end - T.x0 > 44) g.stroke(); g.globalAlpha = 1;
      const e = g.createLinearGradient(end - 54, 0, end + 4, 0); e.addColorStop(0, C.cool[0] + '00'); e.addColorStop(.6, C.cool[0] + 'cc'); e.addColorStop(1, C.cool[1]); g.fillStyle = e; g.fillRect(end - 54, 0, 62, 50); g.restore();
      // cracks that still glow in the cold part
      const beat = b.still ? .8 : .75 + .25 * Math.sin(t * 5); for (const [d, a, z] of [[14, -9, 6], [30, 9, -4], [50, -6, 3]]) { const x = end + d; if (x > T.x1) break; const y = T.mid(x); g.globalAlpha = beat * (1 - d / 74); line(g, C.crack, 2.4, [x - 9, y + a], [x - 2, y + a * .3], [x - 6, y + z], [x + 4, y + z + 5]); } g.globalAlpha = 1;
    });
    // sparks where a blow took something
    if (!b.still) for (const c of b.cuts) { if (c.age > .7) continue; for (let i = 0; i < 9; i++) { const u = c.age / .7, x = T.at(c.from) + (rnd(i + c.to * 50) - .35) * 90 * u, y = T.mid(T.at(c.from)) - 26 * u * rnd(i + 5) + 30 * u * u; g.globalAlpha = 1 - u; blob(g, x, y, 2.8 * (1 - u * .6), 2.8 * (1 - u * .6), C.hot[2][i % 2]); } } g.globalAlpha = 1;
    // his helmet: big, pale, simple
    kept(g, b, 'helm', q => {
      poly(q, [[42, 13], [62, 9], [66, 26], [62, 44], [42, 40]], stop(q, 0, 8, 0, 44, C.grip), C.ink);
      const bone = stop(q, 0, 2, 0, 48, C.bone); for (const s of [-1, 1]) { const X = v => 29 + s * v; q.beginPath(); q.moveTo(X(7), 17); q.quadraticCurveTo(X(20), 16, X(25), 2.5); q.quadraticCurveTo(X(27), 19, X(14), 27); q.closePath(); q.fillStyle = bone; q.fill(); q.strokeStyle = C.ink; q.lineWidth = 3; q.stroke(); }
      poly(q, [[29, 8], [43, 15], [44, 27], [36, 39], [29, 48], [22, 39], [14, 27], [15, 15]], bone, C.ink, 3); line(q, C.bone[2], 2, [29, 11], [29, 24]);
    });
    const lit = Math.min(1, .55 + .2 * p + b.hit * .4 + (b.still ? 0 : .08 * Math.sin(t * 6)));
    for (const s of [-1, 1]) { const X = v => 29 + s * v; poly(g, [[X(2.5), 28], [X(12), 22], [X(11), 28.5], [X(4), 32]], C.ink, C.ink, 2.6); g.globalAlpha = lit; poly(g, [[X(3.4), 28.2], [X(11), 23.4], [X(10), 28], [X(4.4), 30.8]], p > 1 || b.hit > .3 ? C.eyeHot : C.eye); g.globalAlpha = 1; }
  },
};
