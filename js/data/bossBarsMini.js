// THE BOSS BARS OF THE THREE DUNGEON BOSSES: the Drowned Captain, the Frost Troll and the Forge Tyrant (the owner, Dec 23: "I think they
// just look really cool"). Same place, size, name and phase marks as every boss bar (js/hud/bossBar.js); what draw(g, b) gets is explained
// in js/data/bossBars.js. Every color is in `colors`. Look at them: boss-bars-test.html?bar=voyage (or pelt, furnace; &phase=3, &hit)
// What never moves is painted once (`kept`); only the light, the ship, the fur and the fire are drawn every time.
import { path } from '../hud/water.js';
import { kept, rim, inside, blob, line, stop, rnd } from './bossBarsRedmoon.js';

const TAU = Math.PI * 2, clamp = (v, a, z) => Math.max(a, Math.min(z, v));
const poly = (g, pts, fill, ink, w = 2.6) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (ink) { g.strokeStyle = ink; g.lineWidth = w; g.stroke(); } };
// a soft light. The canvas is only 50 high, so near the ends keep r under 24 or draw it inside the glass: a cut-off light shows a box
const glow = (g, x, y, r, color, a) => { if (a <= 0) return; g.save(); g.globalAlpha = Math.min(1, a); const f = g.createRadialGradient(x, y, r * .15, x, y, r); f.addColorStop(0, color); f.addColorStop(1, color + '00'); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
const along = (g, T, a, z, k, w, color) => { g.lineCap = 'round'; g.strokeStyle = color; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 16; i++) { const v = T.at(a + (z - a) * i / 16); g.lineTo(v, T.mid(v) + T.r(v) * k); } g.stroke(); };
// a flash right when a new phase begins, gone after a second
const surge = b => b.phase > 1 ? Math.max(0, 1 - b.phaseTime) : 0;
// how the little pieces of the last hits fly: fn(x, y, u, i), u = 0 to 1
function bits(b, each, life, most, fn) { if (b.still) return; for (const c of b.cuts) { if (c.age >= life) continue; const n = Math.min(most, each + Math.floor((c.to - c.from) * 120)); for (let i = 0; i < n; i++) { const x = b.T.at(c.from + (c.to - c.from) * rnd(c.to * 91 + i)); fn(x, b.T.mid(x), c.age / life, i, rnd(c.to * 57 + i * 3)); } } }

export const MINI_BARS = {
  // ---------- THE DROWNED CAPTAIN: his ship in a bottle. His lantern lights the sea inside; the ship sails at the edge of that light, and
  // every blow drives her back toward the lantern. Behind her it is night ----------
  voyage: {
    id: 'voyage', name: 'The ship in the bottle',
    colors: { ink: '#080a24', glass: ['#eafff0', '#6fc9ac', '#1f5f74'], sky: [['#ffb338', '#ffd766', '#fff4b8'], ['#ff9a34', '#ffc24e', '#fff0a4'], ['#ff6a3c', '#ff9f42', '#ffe58c']], sea: [['#ffce4e', '#f39a2e', '#c4502c'], ['#ffbe44', '#ee7f2c', '#b43c34'], ['#ff9a3c', '#e2502e', '#8e1f40']], foam: '#fffbe0', night: ['#0d1140', '#1b2566', '#2c3c86'], deep: ['#1c2a72', '#0d1240'], crest: '#5f7fd0', star: '#cfdcff', lost: '#ffb85c', gold: ['#fff0b0', '#f2b13a', '#a35a20'], coat: ['#ff8a72', '#d6304a', '#7a1238'], cork: ['#f0c48a', '#c98a50', '#7c4a34'], rope: ['#ffe6b0', '#d09a58', '#6a3c2c'], sail: ['#fff8e2', '#ffd9c0', '#ff6a5a'], hull: '#3a1a30', jelly: '#6bffd0' },
    draw(g, b) {
      const { T, C, t } = b, end = T.at(b.hp), wild = b.phase - 1 + surge(b), amp = 1.5 + wild * .8 + b.hit * 2.2, p = Math.min(2, b.phase - 1);   // the evening gets redder with every phase
      const wave = (v, k = 0) => T.mid(v) + 3.5 + k * 4.5 + Math.sin(v * .055 + t * (1.9 + k * .5) + k * 2) * amp + Math.sin(v * .13 - t * 2.6 + k) * amp * .35;
      const sea = (a, z, k) => { g.beginPath(); g.moveTo(a, 50); for (let v = a; v < z; v += 7) g.lineTo(v, wave(v, k)); g.lineTo(z, wave(z, k)); g.lineTo(z, 50); g.closePath(); };
      const crest = (a, z, k, color, w) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); for (let v = a; v < z; v += 7) g.lineTo(v, wave(v, k)); g.stroke(); };
      kept(g, b, 'back', q => { rim(q, b, 5.5, C.glass); path(q, T); q.fillStyle = stop(q, 0, 8, 0, 36, C.night); q.fill(); inside(q, b, () => { for (let i = 0; i < 60; i++) { const x = T.at(rnd(i)); q.globalAlpha = .45 + .55 * rnd(i + 7); blob(q, x, T.mid(x) - 11 + rnd(i + 20) * 11, .8 + rnd(i + 3) * .7, .8 + rnd(i + 3) * .7, C.star); } q.globalAlpha = 1; }); });
      inside(g, b, () => {
        // night, and a storm in it once he is angry
        if (b.phase >= 3 && !b.still) { const f = (t * .43) % 1, x = T.at(.12 + .84 * rnd(Math.floor(t * .43))); if (f < .16 && x > end + 40) { g.fillStyle = C.star; g.globalAlpha = .5 * (1 - f / .16); g.fillRect(end, 0, T.x1 - end, 50); g.globalAlpha = 1; const y = T.mid(x) - 14; line(g, '#ffffff', 2.6, [x, y], [x - 6, y + 7], [x + 2, y + 9], [x - 5, y + 19]); } }
        g.fillStyle = stop(g, 0, 18, 0, 40, C.deep); sea(end, T.x1, 0); g.fill(); crest(end, T.x1, 0, C.crest, 1.8); g.globalAlpha = .5; crest(end, T.x1, 1.1, C.crest, 1.4); g.globalAlpha = 1;
        if (b.lag > b.hp + .002) { const z = T.at(b.lag); g.globalAlpha = .3; g.fillStyle = C.lost; g.fillRect(end, 0, z - end, 50); g.globalAlpha = 1; crest(end, z, 0, C.lost, 3.4); }   // her wake, still lit
        // the light of the lantern
        if (end > T.x0 + 1) {
          g.save(); g.beginPath(); g.moveTo(T.x0, 0); g.lineTo(end - 2, 0); g.quadraticCurveTo(end + 4, 25, end - 2, 50); g.lineTo(T.x0, 50); g.closePath(); g.clip();
          g.fillStyle = stop(g, 0, 8, 0, 30, C.sky[p]); g.fillRect(T.x0, 0, end - T.x0 + 5, 50); g.fillStyle = stop(g, 0, 20, 0, 40, C.sea[p]); sea(T.x0, end + 5, 0); g.fill(); crest(T.x0, end + 5, 0, C.foam, 2.6);
          g.globalAlpha = .55; crest(T.x0, end + 5, 1.15, C.foam, 1.7); g.globalAlpha = 1; glow(g, T.x0 + 10, 26, 150 + wild * 40, '#fffbe0', .6 + .08 * wild + b.hit * .3 + (b.still ? 0 : Math.sin(t * 2.4) * .07));
          // glowing jellyfish come up to look, more in every phase
          if (b.phase > 1) for (let i = 0; i < (b.phase - 1) * 5; i++) { const x = T.at(.07 + ((i * .618) % 1) * .9), y = T.mid(x) + 1 + Math.sin(t * 1.3 + i * 2) * 4, o = Math.sin(t * 3 + i) * .5; if (x > end - 26) continue; g.strokeStyle = C.jelly; g.lineWidth = 1.7; g.beginPath(); for (const k of [-3, 0, 3]) { g.moveTo(x + k, y); g.quadraticCurveTo(x + k + o * 3, y + 4, x + k - o * 2, y + 8); } g.stroke(); g.beginPath(); g.arc(x, y, 5.6 + o * .6, Math.PI, 0); g.closePath(); g.fillStyle = C.jelly; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 1.6; g.stroke(); }
          g.restore(); g.strokeStyle = C.foam; g.lineWidth = 2.6 + b.hit * 1.4; g.beginPath(); g.moveTo(end - 2, 4); g.quadraticCurveTo(end + 4, 25, end - 2, 46); g.stroke();
        }
      });
      // the ship
      if (b.hp > .001) { const x = clamp(end, T.x0 + 36, T.x1 - 50), y = wave(x) + 3, a = b.still ? 0 : Math.sin(t * 2.1) * (.07 + wild * .035) + Math.sin(t * 23) * b.hit * .3, S = C.sail[p];
        g.save(); inside(g, b, () => { g.translate(x, y); g.rotate(a); g.scale(1.14, 1.08); g.lineJoin = 'round'; g.lineCap = 'round'; line(g, C.ink, 2.6, [-7, 0], [-7, -19]); line(g, C.ink, 2.6, [5, 0], [5, -21]);
          for (const [u, w, h, v] of [[-7, 8, 12, -4], [5, 10, 14, -4]]) { g.beginPath(); g.moveTo(u - w * .55, v); g.quadraticCurveTo(u - w * .1, v - h / 2, u - w * .4, v - h); g.lineTo(u + w * .45, v - h); g.quadraticCurveTo(u + w * 1.1, v - h / 2, u + w * .55, v); g.closePath(); g.fillStyle = S; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2; g.stroke(); }
          g.beginPath(); g.moveTo(-19, -7); g.lineTo(-12, -2.5); g.lineTo(12, -2.5); g.lineTo(21, -6.5); g.quadraticCurveTo(16, 7, 7, 7.5); g.lineTo(-10, 7.5); g.quadraticCurveTo(-18, 4, -19, -7); g.closePath(); g.fillStyle = C.hull; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2.2; g.stroke(); line(g, C.gold[1], 2.2, [-15, 1], [15, .5]); });
        g.restore(); }
      kept(g, b, 'front', q => {
        // the light on the glass, ropes around both shoulders, the cork
        along(q, T, .05, .60, -.66, 2.6, '#ffffffb8'); along(q, T, .625, .645, -.66, 2.6, '#ffffffb8'); along(q, T, .72, .96, .72, 2, '#ffffff66');
        q.fillStyle = stop(q, 0, 12, 0, 42, C.glass); q.strokeStyle = C.ink; q.lineWidth = 2.8; q.beginPath(); q.roundRect(948, 15, 16, 24, 3); q.fill(); q.stroke();
        poly(q, [[968, 14], [995, 10], [995, 44], [968, 40]], stop(q, 0, 10, 0, 44, C.cork), C.ink, 2.8); for (const [x, y] of [[976, 21], [987, 29], [978, 35], [989, 18]]) blob(q, x, y, 2, 1.5, C.cork[2]);
        q.fillStyle = stop(q, 0, 8, 0, 46, C.glass); q.beginPath(); q.roundRect(960, 9, 10, 36, 4); q.fill(); q.strokeStyle = C.ink; q.stroke();
        for (const [x, n] of [[927, 3]]) for (let i = 0; i < n; i++) { const u = x + i * 6.6, y = T.mid(u), r = T.r(u) + 7; q.strokeStyle = C.ink; q.lineWidth = 8.6; q.beginPath(); q.moveTo(u, y - r); q.quadraticCurveTo(u + 3.5, y, u, y + r); q.stroke(); q.strokeStyle = C.rope[1]; q.lineWidth = 5; q.stroke(); q.strokeStyle = C.rope[0]; q.lineWidth = 1.7; q.beginPath(); q.moveTo(u - .8, y - r + 1); q.quadraticCurveTo(u + 2.4, y, u - .8, y + 2); q.stroke(); }
      });
      // gold goes overboard with every hit
      bits(b, 2, .85, 6, (x, y, u, i, r) => { const X = x + (r - .4) * 60 * u, Y = y - 6 - Math.sin(u * 2.6) * 13 + u * u * 34; g.globalAlpha = u > .7 ? (1 - u) / .3 : 1; blob(g, X, Y, 1 + 3.1 * Math.abs(Math.cos(u * 11 + i)), 3.9, C.gold[i % 2], C.ink, 1.7); }); g.globalAlpha = 1;
      // his lantern: the flame is a jellyfish. Its light reaches further in every phase
      kept(g, b, 'lamp', q => {
        const G = stop(q, 8, 0, 54, 0, C.gold); q.lineJoin = 'round'; q.fillStyle = '#ffdc78'; q.beginPath(); q.roundRect(12, 13, 38, 26, 8); q.fill(); q.strokeStyle = C.ink; q.lineWidth = 2.8; q.stroke(); q.fillStyle = '#fff6cc'; q.beginPath(); q.roundRect(17, 15, 28, 21, 8); q.fill();
        poly(q, [[4, 48.5], [9, 37], [53, 37], [58, 48.5]], G, C.ink, 2.8); poly(q, [[5, 15.5], [16, 5], [24, 1.5], [38, 1.5], [46, 5], [57, 15.5]], stop(q, 0, 0, 0, 17, C.coat), C.ink, 2.8); line(q, C.gold[1], 3, [9, 13.5], [53, 13.5]); line(q, '#ffffffa0', 2, [15, 8], [22, 4.5]); line(q, C.gold[0], 2, [12, 40.5], [40, 40.5]);
      });
      { const p = b.still ? 0 : Math.sin(t * 3.2), x = 31, y = 26 - p; g.strokeStyle = C.coat[1]; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); for (const k of [-6, 0, 6]) { g.moveTo(x + k, y); g.quadraticCurveTo(x + k + p * 3, y + 5, x + k - p * 2, y + 9); } g.stroke(); g.beginPath(); g.arc(x, y, 9.5 + p * .7, Math.PI, 0); g.quadraticCurveTo(x, y + 4, x - 9.5 - p * .7, y); g.fillStyle = b.phase > 2 ? '#ff5a4e' : '#ff9a34'; g.fill(); g.strokeStyle = C.coat[2]; g.lineWidth = 2; g.stroke(); blob(g, x - 3.5, y - 4.5, 2.4, 1.6, '#fff8d8'); }
      for (const x of [21, 41]) { line(g, C.ink, 5.4, [x - (31 - x) * .35, 15], [x - (31 - x) * .35, 37]); line(g, C.gold[1], 2.6, [x - (31 - x) * .35, 16], [x - (31 - x) * .35, 36]); }
    },
  },

  // ---------- THE FROST TROLL: his hammer, lying down. The block of lake with the fish still in it, the pine trunk, snow on top. His health is
  // the shaggy pelt bound around the shaft, and the runes under it burn as long as it covers them ----------
  pelt: {
    id: 'pelt', name: 'The hammer',
    colors: { ink: '#150a24', bark: ['#e9ad6a', '#a5623a', '#542838'], bare: ['#2c1428', '#46232f', '#5e3436'], grain: '#7d4a40', cut: '#1c0b1c', fur: ['#3f7bd8', '#86c6fa', '#f8fdff'], gap: '#234a9e', lost: '#ffd9a0', rune: ['#ffc23a', '#ff8a2a', '#ff4a3c', '#ffeea0'], ice: ['#d8fbff', '#5fd0f4', '#2380d2', '#173f94'], snow: ['#ffffff', '#b9d6f6'], fish: ['#ffc04a', '#ff7a34', '#c63a3a'], rope: ['#ffe6a8', '#d89c50', '#6e3a30'], ivory: ['#fffbe6', '#f0d09a', '#a8745c'], rag: ['#ff7a68', '#cf3350', '#741648'] },
    draw(g, b) {
      const { T, C, t } = b, end = T.at(b.hp), wild = b.phase - 1 + surge(b), hot = C.rune[Math.min(2, b.phase - 1)], N = 9, R = 8.6, low = 1.6;   // low = the runes sit a little under the middle, clear of the snow
     
      kept(g, b, 'back', q => {
        rim(q, b, 5.5, C.bark); path(q, T); q.fillStyle = stop(q, 0, 8, 0, 38, C.bare); q.fill();
        inside(q, b, () => { q.strokeStyle = C.grain; q.lineWidth = 1.6; for (let i = 0; i < 44; i++) { const x = T.at(rnd(i)), y = T.mid(x) - 11 + rnd(i + 40) * 22, l = 16 + rnd(i + 80) * 30; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + l / 2, y + 2, x + l, y); q.stroke(); } for (let i = 0; i < N; i++) { const x = T.at((i + .5) / N); rune(q, i, x + 1, T.mid(x) + low + 1.4, R, C.grain, 3.4); rune(q, i, x, T.mid(x) + low, R, C.cut, 3.4); } });
        // bark: rough bites out of the edge
        for (let i = 0; i < 46; i++) { const x = T.at(.02 + i * .0212 + rnd(i) * .008), s = i % 2 ? 1 : -1, y = T.mid(x) + s * (T.r(x) + 3); line(q, C.bark[2], 2, [x, y - 2.6], [x + 5 + rnd(i) * 6, y + 1], [x + 14 + rnd(i) * 10, y]); }
      });
      inside(g, b, () => {
        if (b.lag > b.hp + .002) { const z = T.at(b.lag); g.globalAlpha = .4; g.fillStyle = C.lost; g.fillRect(end, 0, z - end, 50); g.globalAlpha = 1; }
        if (b.hp <= .001) return;
        // three rows of fur, each hanging over the next. The two below lie still and are painted once, the white one on top moves
        const wind = v => b.still ? 0 : Math.sin(v * .021 - t * 2.1) * 2.6 + Math.sin(v * .06 + t * 3.3) * .9 + b.hit * Math.sin(t * 30 + v) * 2.6, none = () => 0;
        const fur = (q, row, to, sway) => { const p = new Path2D(), W = [19, 17, 15][row], top = [-1, -8, -18][row], len = [18, 19, 23][row];
          for (let v = T.x0 - 6 + row * 5, i = 0; v < to; v += W, i++) { const y = T.mid(v) + top, L = len * (.7 + .5 * rnd(i + row * 70)), u = v + W * .5 + 10 + sway(v), e = W * 1.25; p.moveTo(v - 3, y - 2); p.quadraticCurveTo(v, y + L * .6, u + e * .25, y + L); p.quadraticCurveTo(v + e, y + L * .5, v + e + 1, y - 2); p.closePath(); }
          q.fillStyle = C.fur[row]; q.fill(p); if (row) { q.strokeStyle = C.fur[row - 1]; q.lineWidth = 1.5; q.stroke(p); } };
        g.save(); g.beginPath(); g.rect(0, 0, Math.max(0, end - 4), 50); g.clip();
        kept(g, b, 'fur', q => { q.fillStyle = C.gap; q.fillRect(T.x0, 0, T.len, 50); fur(q, 0, T.x1, none); fur(q, 1, T.x1, none); }); fur(g, 2, end, wind); g.restore();
        // the tips at the edge stick out into the bare wood
        const tips = new Path2D(), cy = T.mid(end); for (let i = 0; i < 5; i++) { const y = cy - 11 + i * 5.5, l = 9 + rnd(i + 4) * 8; tips.moveTo(end - 9, y - 4); tips.quadraticCurveTo(end + l * .4, y - 2, end + l, y + 3 + wind(end + i * 40) * .8); tips.quadraticCurveTo(end, y + 5, end - 9, y + 5); } g.fillStyle = C.fur[2]; g.fill(tips); g.strokeStyle = C.gap; g.lineWidth = 1.8; g.stroke(tips);
        // the runes burn as far as the pelt goes; the light in them walks along
        g.save(); g.beginPath(); g.rect(0, 0, end + 4, 50); g.clip();
        kept(g, b, 'runes' + b.phase, q => { for (let i = 0; i < N; i++) { const x = T.at((i + .5) / N), y = T.mid(x) + low; glow(q, x, y, 21, hot, .4 + .2 * (b.phase - 1)); rune(q, i, x, y, R, C.ink, 7); rune(q, i, x, y, R, hot, 3.8); } });
        for (let i = 0; i < N; i++) { const x = T.at((i + .5) / N), a = b.still ? .2 : Math.max(b.hit, .5 + .5 * Math.sin(t * (1.6 + wild) - i * .8)) - .35; if (x > end + 10 || a < .05) continue; g.globalAlpha = Math.min(1, a * 1.5); rune(g, i, x, T.mid(x) + low, R, C.rune[3], 1.9 + b.hit * 1.2); } g.restore();
      });
      // phase 3 is his blizzard: it blows over the bare wood
      if (b.phase >= 3 && !b.still) inside(g, b, () => { g.strokeStyle = C.snow[0]; g.lineCap = 'round'; g.lineWidth = 2; g.globalAlpha = .75; g.beginPath(); for (let i = 0; i < 22; i++) { const x = T.at(1 - ((t * (.28 + rnd(i) * .2) + rnd(i + 9)) % 1)); if (x < end) continue; const y = T.mid(x) - 11 + rnd(i + 30) * 22; g.moveTo(x, y); g.lineTo(x + 9, y - 1.6); } g.stroke(); g.globalAlpha = 1; });
      kept(g, b, 'front', q => {
        // snow on the trunk
        for (const [a, z] of [[.05, .17], [.215, .29], [.37, .50], [.545, .61], [.70, .84], [.885, .94]]) { q.beginPath(); const n = Math.ceil((z - a) * 60); for (let i = 0; i <= n; i++) { const v = T.at(a + (z - a) * i / n), k = Math.sin(i / n * Math.PI); q.lineTo(v, T.mid(v) - T.r(v) - 3.2 - Math.min(1, k * 2.6) * 3.4); } for (let i = n; i > 0; i--) { const v = T.at(a + (z - a) * i / n), w = T.at(a + (z - a) * (i - 1) / n), m = (v + w) / 2; q.quadraticCurveTo(m, T.mid(m) - T.r(m) + 1.6 + rnd(i + a * 99) * 2.6, w, T.mid(w) - T.r(w) - 1.2); } q.closePath(); q.strokeStyle = C.ink; q.lineWidth = 2.6; q.stroke(); q.fillStyle = C.snow[0]; q.fill(); }
        // tusks at the far end, in a red rag
        for (const s of [-1, 1]) { q.beginPath(); q.moveTo(944, 26 + s * 1); q.quadraticCurveTo(978, 26 + s * 3, s < 0 ? 990 : 986, 25 + s * 23.5); q.quadraticCurveTo(1002, 26 + s * 14, 988, 26 + s * 4 + (s < 0 ? -2 : 2)); q.quadraticCurveTo(972, 26 + s * 16, 944, 26 + s * 15); q.closePath(); }
        for (const s of [-1, 1]) { q.beginPath(); q.moveTo(942, 26); q.lineTo(942, 26 + s * 15); q.quadraticCurveTo(972, 26 + s * 20, 992, 26 + s * 23); q.quadraticCurveTo(988, 26 + s * 4, 962, 26); q.closePath(); q.fillStyle = stop(q, 942, 0, 994, 0, [C.ivory[2], C.ivory[1], C.ivory[0]]); q.fill(); q.strokeStyle = C.ink; q.lineWidth = 2.8; q.stroke(); }
        q.beginPath(); q.moveTo(930, 7); q.lineTo(949, 6); q.quadraticCurveTo(955, 26, 949, 46); q.lineTo(930, 45); q.quadraticCurveTo(935, 26, 930, 7); q.closePath(); q.fillStyle = stop(q, 0, 6, 0, 46, C.rag); q.fill(); q.strokeStyle = C.ink; q.lineWidth = 2.8; q.stroke(); line(q, C.rag[2], 2, [938, 12], [941, 26], [938, 40]); line(q, C.rag[0], 2, [945, 11], [948, 24]);
        // the rope that holds the block
        for (let i = 0; i < 2; i++) { const u = 62 + i * 7; for (const [c, w] of [[C.ink, 9], [C.rope[1], 5.4], [C.rope[0], 1.8]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(u, 7); q.quadraticCurveTo(u + 4, 26, u, 45); q.stroke(); } }
        // the block of frozen lake
        const B = [[5, 9], [12, 4], [50, 3], [58, 10], [57, 40], [50, 47.5], [11, 47.5], [3.5, 41]]; poly(q, B, stop(q, 6, 4, 52, 48, C.ice), C.ink, 3.2); poly(q, [[7, 13], [13, 9], [17, 40], [11, 44.5], [6, 40]], '#ffffff66'); poly(q, [[51, 12], [55, 13], [54.5, 39], [49, 44]], '#0f2f7a55'); line(q, '#ffffffc0', 2.2, [22, 42], [33, 44]);
      });
      // the fish: it still swims, and it does not like being hit
      { const w = b.still ? 0 : Math.sin(t * (2.4 + wild * 1.6)) * .22 + Math.sin(t * 27) * b.hit * .5, x = 29, y = 28; g.save(); g.translate(x, y); g.rotate(w * .25); g.lineJoin = 'round'; g.strokeStyle = C.ice[3]; g.lineWidth = 2.4; g.fillStyle = C.fish[2]; g.beginPath(); g.moveTo(9, 0); g.lineTo(21, -9 + w * 16); g.quadraticCurveTo(16.5, w * 8, 21, 9 + w * 16); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-17, 1); g.quadraticCurveTo(-6, -15, 12, 0); g.quadraticCurveTo(-6, 14, -17, 1); g.closePath(); g.fillStyle = C.fish[1]; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-4, 11, 9, 1); g.closePath(); g.fillStyle = C.fish[0]; g.fill(); blob(g, -9, -1.6, 3.3, 3.3, '#fff'); blob(g, -9.6, -1.4, 1.6, 1.6, C.ink); g.restore();
        // the ice around it gives way: a glowing crack for every phase
        for (const [n, ...p] of [[2, [50, 5], [43, 13], [47, 18], [40, 24]], [3, [16, 46], [22, 38], [17, 33], [26, 30]], [3, [57, 36], [48, 35], [45, 41], [38, 40]]]) if (b.phase >= n) { line(g, C.ink, 5.4, ...p); line(g, hot, 2.8, ...p); } if (b.phase > 1) glow(g, 32, 28, 21, hot, .2 * wild + b.hit * .25); }
      kept(g, b, 'cap', q => { q.beginPath(); q.moveTo(2.5, 14); q.quadraticCurveTo(1, 3, 14, 2.5); q.quadraticCurveTo(32, -1.5, 50, 2.5); q.quadraticCurveTo(61, 4, 60, 14); q.quadraticCurveTo(55, 19, 50, 12); q.quadraticCurveTo(43, 9, 38, 14); q.quadraticCurveTo(31, 20, 25, 12); q.quadraticCurveTo(18, 9, 13, 15); q.quadraticCurveTo(6, 22, 2.5, 14); q.closePath(); q.fillStyle = stop(q, 0, 2, 0, 18, C.snow); q.fill(); q.strokeStyle = C.ink; q.lineWidth = 2.6; q.stroke(); });
      // every hit tears out fur, and snow falls off the trunk
      bits(b, 3, .8, 8, (x, y, u, i, r) => { const X = x + (r - .3) * 70 * u, Y = y - 4 - Math.sin(u * 2.4) * 10 + u * u * 30; g.save(); g.globalAlpha = u > .6 ? (1 - u) / .4 : 1; g.translate(X, Y); if (i % 3 === 2) blob(g, 0, 0, 3.6 - u, 3.2 - u, C.snow[0], C.gap, 1.4); else { g.rotate(u * 6 * (r - .5) + i); g.beginPath(); g.moveTo(-7, 0); g.quadraticCurveTo(0, -6, 8, -1); g.quadraticCurveTo(0, 5, -7, 0); g.fillStyle = C.fur[1 + i % 2]; g.fill(); g.strokeStyle = C.gap; g.lineWidth = 1.6; g.stroke(); } g.restore(); });
    },
  },

  // ---------- THE FORGE TYRANT: the row of furnaces that he is king of. A fire behind every door; as he loses health they are shut and
  // chained one after another. His crowned head at one end, his chimney at the other ----------
  furnace: {
    id: 'furnace', name: 'The row of furnaces',
    colors: { ink: '#12061a', iron: ['#dcb0a6', '#7c5a78', '#3a2348'], wall: '#241430', dull: '#80586a', shut: ['#584060', '#392844', '#1f1228'], slat: '#7d5f7c', chain: ['#bfa6b4', '#160a1e'], gold: ['#fff0a8', '#f5b233', '#9c4a22'], fire: [['#a3122a', '#e8391c', '#ff8a1e'], ['#bd1626', '#ff4a18', '#ffa024'], ['#e02a1c', '#ff7a1a', '#ffd23e']], tongue: ['#ffa524', '#ffc22e', '#ffe05a'], core: ['#fff0a0', '#fff6c4', '#ffffff'], coal: '#5a0f22', lost: '#ff7a2a', eye: ['#5fd4ff', '#8fe6ff', '#ffffff'], copper: ['#ffcf9a', '#cf7444', '#6a2c34'], gem: '#ff3d4a' },
    draw(g, b) {
      const { T, C, t } = b, end = T.at(b.hp), n = 18, w = T.len / n, wild = b.phase - 1 + surge(b), p = Math.min(2, b.phase - 1);
      kept(g, b, 'back', q => {
        rim(q, b, 5.8, C.iron); path(q, T); q.fillStyle = C.shut[2]; q.fill();
        inside(q, b, () => { for (let i = 0; i < n; i++) { const a = T.x0 + i * w, y = T.mid(a + w / 2); q.fillStyle = stop(q, 0, y - 13, 0, y + 13, C.shut); q.fillRect(a, y - 14, w, 28); for (const k of [-7, 0, 7]) { line(q, C.shut[2], 2, [a, y + k + 1.6], [a + w, y + k + 1.6]); line(q, C.slat, 1.2, [a, y + k], [a + w, y + k]); } }
          // the chain across the shut doors
          for (const pass of [1, 0]) for (let x = T.x0 + 6, i = 0; x < T.x1; x += 10, i++) { const u = ((x - T.x0) % w) / w, y = T.mid(x) - 4 + Math.sin(u * Math.PI) * 9; const link = () => { q.beginPath(); if (i % 2) { q.moveTo(x - 4.4, y); q.lineTo(x + 4.4, y); } else q.ellipse(x, y, 6, 4.4, 0, 0, TAU); q.stroke(); }; q.strokeStyle = C.chain[pass]; q.lineWidth = pass ? 6.4 : 2.8; link(); } });
      });
      inside(g, b, () => {
        // doors that were just shut are still hot
        for (const c of b.cuts) if (c.age < 1.1) { const a = Math.max(end, T.at(c.from)), z = T.at(c.to); if (z > a) { g.globalAlpha = .75 * (1 - c.age / 1.1); g.fillStyle = C.lost; g.fillRect(a, 0, z - a, 50); } } g.globalAlpha = 1;
        if (b.hp <= .001) return;
        g.save(); g.beginPath(); g.rect(T.x0, 0, end - T.x0, 50); g.clip(); g.fillStyle = stop(g, 0, 8, 0, 38, C.fire[p]); g.fillRect(T.x0, 0, end - T.x0, 50);
        // flames: sharp tongues, the pale ones smaller and faster
        const tongues = (h, k, sp, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(T.x0, 50); for (let v = T.x0, i = 0; v < end + 12; v += 12.5, i++) { const f = b.still ? rnd(i + k) : .5 + .5 * Math.sin(t * sp + rnd(i + k) * 40), y = T.mid(v) + 13, H = h * (.55 + .5 * f) * (1 + .12 * wild + b.hit * .3), s = b.still ? 0 : Math.sin(t * sp * .6 + i) * 2.5; g.quadraticCurveTo(v - 3.5, y - H * .35, v + s, y - H); g.quadraticCurveTo(v + 3.5, y - H * .3, v + 6.25, y - 4); } g.lineTo(end + 14, 50); g.closePath(); g.fill(); };
        tongues(23, 0, 6.2, C.tongue[p]); tongues(14.5, 50, 8.3, C.core[p]); g.restore();
        // the edge of the fire
        const e = g.createLinearGradient(end - 16, 0, end, 0); e.addColorStop(0, '#fff6c400'); e.addColorStop(1, '#fffbe0'); g.globalAlpha = .7 + .3 * b.hit; g.fillStyle = e; g.fillRect(end - 16, 0, 16, 50); g.globalAlpha = 1;
      });
      // the walls between the doors, with round tops
      kept(g, b, 'front', q => {
        inside(q, b, () => { q.fillStyle = C.wall; for (let i = 0; i <= n; i++) { const a = T.x0 + i * w; if (i < n) { const c = a + w / 2, y = T.mid(c), h = w / 2 - 3.6; q.beginPath(); q.rect(a - .5, y - 20, w + 1, 40); q.moveTo(c - h, y + 11.5); q.lineTo(c - h, y - 3); q.bezierCurveTo(c - h, y - 14, c + h, y - 14, c + h, y - 3); q.lineTo(c + h, y + 11.5); q.closePath(); q.fill('evenodd'); q.strokeStyle = C.dull; q.lineWidth = 1.8; q.beginPath(); q.moveTo(c - h, y + 11.5); q.lineTo(c - h, y - 3); q.bezierCurveTo(c - h, y - 14, c + h, y - 14, c + h, y - 3); q.lineTo(c + h, y + 11.5); q.stroke(); } } });
        for (let i = 1; i < n; i++) { const x = T.x0 + i * w; for (const s of [-1, 1]) blob(q, x, T.mid(x) + s * (T.r(x) + 2.6), 2.8, 2.8, C.gold[0], C.ink, 1.8); }
        // the chimney
        const K = stop(q, 958, 0, 994, 0, C.copper); q.lineJoin = 'round'; q.strokeStyle = C.ink; q.lineWidth = 2.8; q.fillStyle = stop(q, 0, 14, 0, 38, C.copper); q.beginPath(); q.roundRect(942, 16, 24, 21, 3); q.fill(); q.stroke(); poly(q, [[964, 48], [967, 20], [985, 20], [988, 48]], K, C.ink, 2.8); q.fillStyle = K; q.beginPath(); q.roundRect(957.5, 14, 37, 9, 3); q.fill(); q.strokeStyle = C.ink; q.stroke(); q.fillStyle = stop(q, 0, 34, 0, 42, C.gold); q.beginPath(); q.roundRect(961, 34, 30, 7, 2.5); q.fill(); q.stroke(); line(q, '#fff2d0', 2, [970, 25], [969.5, 31]);
      });
      // the arches of the doors that still burn glow, hotter in every phase
      if (b.hp > .001) { g.save(); g.beginPath(); g.rect(0, 0, end, 50); g.clip(); g.beginPath(); for (let i = 0; i < n && T.x0 + i * w < end; i++) { const c = T.x0 + (i + .5) * w, y = T.mid(c), h = w / 2 - 3.6; g.moveTo(c - h, y + 11.5); g.lineTo(c - h, y - 3); g.bezierCurveTo(c - h, y - 14, c + h, y - 14, c + h, y - 3); g.lineTo(c + h, y + 11.5); } g.lineCap = 'butt'; g.strokeStyle = C.lost; g.globalAlpha = Math.min(1, .25 + .3 * wild + b.hit * .4); g.lineWidth = 6; g.stroke(); g.globalAlpha = 1; g.strokeStyle = C.gold[p === 2 ? 0 : 1]; g.lineWidth = 2.6; g.stroke(); g.restore(); }
      // fire on two places: out of the chimney, and behind his crown
      const flame = (x, y, r, h, k) => { const f = b.still ? .5 : .5 + .5 * Math.sin(t * 9 + k * 3), s = b.still ? 0 : Math.sin(t * 6 + k) * r * .35; for (const [m, c] of [[1, C.fire[p][1]], [.62, C.tongue[p]], [.3, C.core[p]]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - r * m, y); g.quadraticCurveTo(x - r * m, y - h * m * .5, x + s * m, y - h * m * (.8 + .3 * f)); g.quadraticCurveTo(x + r * m, y - h * m * .45, x + r * m, y); g.closePath(); g.fill(); } }, up = 1 + .22 * wild + b.hit * .35;
      flame(976, 14.5, 11 + wild * 1.5, 12 * Math.min(1.15, up), 1); 
      for (const [x, k] of [[20.5, 0], [44.5, 5]]) flame(x, 26, 9, 21 * Math.min(1.2, up), k);
      // the king
      kept(g, b, 'king', q => {
        q.lineJoin = 'round'; poly(q, [[6, 26], [58, 26], [60, 36], [54, 48.5], [10, 48.5], [4, 36]], stop(q, 0, 26, 0, 48, C.iron), C.ink, 3); q.fillStyle = C.ink; q.beginPath(); q.moveTo(9, 33); q.lineTo(55, 33); q.lineTo(51, 44); q.lineTo(38, 44); q.lineTo(32, 38); q.lineTo(26, 44); q.lineTo(13, 44); q.closePath(); q.fill();
        poly(q, [[3, 34], [3, 10], [16, 21], [24, 9], [32, 2.5], [40, 9], [48, 21], [61, 10], [61, 34], [32, 30]], stop(q, 0, 2, 0, 34, C.gold), C.ink, 3); poly(q, [[32, 11], [37, 18], [32, 25], [27, 18]], C.gem, C.ink, 2.2); for (const x of [11, 53]) blob(q, x, 25, 3, 3, C.gem, C.ink, 1.8); line(q, '#fffbe0', 2, [6.5, 17], [6.5, 28]); line(q, '#fffbe0', 2, [27, 10], [31, 6.5]);
      });
      const E = C.eye[p], beat = b.still ? 0 : Math.sin(t * (2 + wild)) * .12; for (const s of [-1, 1]) { glow(g, 32 + s * 13, 38.5, 13, C.eye[0], .5 + .2 * wild + b.hit * .4 + beat); poly(g, [[32 + s * 6, 41.5], [32 + s * 20, 35], [32 + s * 18, 41.5], [32 + s * 10, 43]], E); }
      // sparks fly off every hit
      bits(b, 4, .7, 10, (x, y, u, i, r) => { const a = -2.7 + r * 2.3, d = 34 * u * (.6 + r), X = x + Math.cos(a) * d * 1.3, Y = y + Math.sin(a) * d * .6 + u * u * 26; g.globalAlpha = 1 - u * u; line(g, i % 2 ? C.core[1] : C.tongue[1], 3 - u * 1.6, [X, Y], [X - Math.cos(a) * 6, Y - Math.sin(a) * 3 - u * 4]); }); g.globalAlpha = 1;
    },
  },
};
// his marks: straight cuts of our own, made up for him (no real runes: some of those are signs of hate groups today).
// two peaks, a fish, his hammer, a pine, a snow crystal, a wave, two tusks, icicles, an eye
const RUNES = [
  [[-.85, 1, -.3, -.7], [-.3, -.7, .1, .3], [.1, .3, .4, -.3], [.4, -.3, .85, 1]],
  [[-.75, 0, 0, -.65], [0, -.65, .85, .6], [-.75, 0, 0, .65], [0, .65, .85, -.6]],
  [[-.7, -1, .7, -1], [-.7, -1, -.7, -.3], [.7, -1, .7, -.3], [-.7, -.3, .7, -.3], [0, -.3, 0, 1]],
  [[0, -1, -.55, -.25], [0, -1, .55, -.25], [0, -.35, -.75, .55], [0, -.35, .75, .55], [0, .1, 0, 1]],
  [[0, -1, .65, 0], [.65, 0, 0, 1], [0, 1, -.65, 0], [-.65, 0, 0, -1]],
  [[-.85, .5, -.45, -.5], [-.45, -.5, 0, .5], [0, .5, .45, -.5], [.45, -.5, .85, .5]],
  [[-.75, -1, -.7, .1], [-.7, .1, -.15, 1], [.75, -1, .7, .1], [.7, .1, .15, 1]],
  [[-.75, -1, .75, -1], [-.6, -1, -.6, .1], [0, -1, 0, 1], [.6, -1, .6, -.2]],
  [[-.85, 0, 0, -.7], [0, -.7, .85, 0], [.85, 0, 0, .7], [0, .7, -.85, 0], [0, -.2, 0, .2]],
];
function rune(g, i, x, y, r, color, w) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (const [a, c, d, e] of RUNES[i % RUNES.length]) { g.moveTo(x + a * r, y + c * r); g.lineTo(x + d * r, y + e * r); } g.stroke(); }
