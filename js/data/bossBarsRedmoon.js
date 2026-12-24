// THE BOSS BARS OF THE REDMOON COAST: one skin each for the Longlegs Arch, Old Vinegar, the Shepherd of No Sheep and the Hitch.
// Same place, size, name and phase marks as every boss bar (js/hud/bossBar.js); what draw(g, b) gets is explained in js/data/bossBars.js.
// Look at them all, big and small: boss-bars-test.html
import { glassFront, path, water } from '../hud/water.js';

const TAU = Math.PI * 2, rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
// what never moves is painted once per fight and window size
function kept(g, b, name, paint) {
  let c = b.mem[name]; const W = g.canvas.width, H = g.canvas.height;
  if (!c || c.width !== W || c.height !== H) { c = b.mem[name] = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.setTransform(g.getTransform()); q.lineJoin = q.lineCap = 'round'; paint(q); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
}
// the frame around the glass: ink, then a rim of the boss's own stuff, `wide` units thick, light from above
function rim(g, b, wide, [hi, mid, lo]) {
  path(g, b.T); g.strokeStyle = b.C.ink; g.lineWidth = wide * 2 + 5; g.stroke();
  const f = g.createLinearGradient(0, 2, 0, 44); f.addColorStop(0, hi); f.addColorStop(.45, mid); f.addColorStop(1, lo); path(g, b.T); g.strokeStyle = f; g.lineWidth = wide * 2; g.stroke();
}
const inside = (g, b, fn) => { g.save(); path(g, b.T); g.clip(); fn(); g.restore(); };
const blob = (g, x, y, rx, ry, fill, ink, w = 2.4, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fillStyle = fill; g.fill(); if (ink) { g.strokeStyle = ink; g.lineWidth = w; g.stroke(); } };
const line = (g, color, w, ...p) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const stop = (g, x0, y0, x1, y1, list) => { const f = g.createLinearGradient(x0, y0, x1, y1); list.forEach((c, i) => f.addColorStop(i / (list.length - 1), c)); return f; };

export const REDMOON_BARS = {
  // ---------- a channel of honey stone; the last water of the aqueduct is his health, and it pours out at both ends ----------
  longlegs: {
    id: 'longlegs', name: 'The channel',
    colors: { ink: '#2a1626', rim: '#fff0c9', foam: '#f2fffb', deep: '#0c5a78', water: ['#a6fff0', '#2fd0cf', '#128aa6'], lost: '#ffe3ae', stone: ['#ffe9b8', '#dfae72', '#9a6350'], dry: ['#4b3044', '#6e4a50'], moss: ['#8fbf4a', '#4f8a3a'] },
    draw(g, b) {
      const { T, C } = b;
      kept(g, b, 'back', q => {
        rim(q, b, 5.5, C.stone); path(q, T); q.fillStyle = stop(q, 0, 8, 0, 40, C.dry); q.fill();
        inside(q, b, () => { for (let i = 0; i < 46; i++) { const x = T.x0 + 12 + i * 19.4 + rnd(i) * 9; blob(q, x, T.mid(x) + 10.5 - rnd(i + 50) * 3, 4 + rnd(i + 9) * 4, 2.4, i % 3 ? '#8a6158' : '#a57a62'); } q.strokeStyle = '#2f1c33'; q.lineWidth = 2; for (let i = 0; i < 9; i++) { let x = T.at(.08 + i * .105), y = T.mid(x) - 12; q.beginPath(); q.moveTo(x, y); for (let k = 0; k < 4; k++) q.lineTo(x += (rnd(i * 7 + k) - .4) * 9, y += 5); q.stroke(); } });
        for (let i = 1, x = T.x0 + 24; x < T.x1 - 20; i++, x += 34 + rnd(i) * 22) for (const s of [-1, 1]) { const u = x + s * 7, y = T.mid(u), r = T.r(u); line(q, C.ink, 2.4, [u, y + s * (r + .5)], [u, y + s * (r + 6)]); }
      });
      water(g, T, b.hp, C, { t: b.t, wave: 2.2 + b.hit * 3.5, lag: b.lag, still: b.still });
      glassFront(g, T, { ...C, rim: '#fff3d080' }, 1.6);
      // the spouts: what he has left falls out of both ends
      const flow = b.hp > 0 ? .45 + .55 * b.hp + b.hit * .4 : 0;
      for (const s of [-1, 1]) { const x = s < 0 ? 27 : 973, w = 8.5 * Math.min(1.15, flow);
        g.fillStyle = '#1f1530'; g.beginPath(); g.arc(x, 27, 10, 0, TAU); g.fill();
        if (flow) { g.fillStyle = stop(g, 0, 18, 0, 50, [C.water[2], C.water[1], C.water[0]]); g.beginPath(); g.moveTo(x - w * .8, 27); g.quadraticCurveTo(x, 17, x + w * .8, 27); g.lineTo(x + w + 1.5, 50); g.lineTo(x - w - 1.5, 50); g.fill();
          g.strokeStyle = C.foam; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = x + (i - 1) * w * .72, f = (b.t * 1.7 + i * .37) % 1, y = 26 + f * 17; g.globalAlpha = .95 - f * .3; g.beginPath(); g.moveTo(u, y); g.lineTo(u, y + 7); g.stroke(); } g.globalAlpha = 1; } }
      kept(g, b, 'ends', q => { for (const s of [-1, 1]) { const x = s < 0 ? 27 : 973;
        for (let i = 0; i < 7; i++) { const a = Math.PI * (1 + i / 7) + .03, z = Math.PI * (1 + (i + 1) / 7) - .03, key = i === 3, R = key ? 25 : 22; q.beginPath(); q.arc(x, 27, R, a, z); q.arc(x, 27, 10.5, z, a, true); q.closePath(); q.fillStyle = key ? '#fff0c4' : i % 2 ? '#e9bd80' : '#d39c66'; q.fill(); q.strokeStyle = C.ink; q.lineWidth = 2.4; q.stroke(); }
        for (const k of [-1, 1]) { const u = x + k * 16.3; q.beginPath(); q.rect(u - 5.7, 28, 11.4, 21); q.fillStyle = k < 0 ? '#e2b276' : '#c28a5c'; q.fill(); q.strokeStyle = C.ink; q.lineWidth = 2.4; q.stroke(); line(q, C.ink, 2, [u - 5, 39], [u + 5, 39]); }
        for (const [u, y, r] of [[x - 17 * s, 9, 4.5], [x - 11 * s, 6.5, 3.4], [x + 19 * s, 16, 3]]) { blob(q, u, y, r + 1.2, r, C.moss[1]); blob(q, u - 1, y - 1.2, r * .7, r * .6, C.moss[0]); } }
        for (let i = 0; i < 9; i++) { const x = T.at(.06 + i * .11 + rnd(i) * .03), y = T.mid(x) + 16; for (let k = 0; k < 3; k++) blob(q, x + k * 5 - 5, y + (k === 1 ? 2.5 : 0), 4, 2.8, k === 1 ? C.moss[0] : C.moss[1]); } });
      // every hit knocks crumbs off the edge
      if (!b.still) for (const c of b.cuts) if (c.age < .7) for (let i = 0; i < 4; i++) { const x = T.at(c.to) + (rnd(c.to * 99 + i) - .5) * 46, y = T.mid(x) + 14 + c.age * c.age * 60; if (y > 49) continue; g.globalAlpha = 1 - c.age / .7; g.save(); g.translate(x, y); g.rotate(c.age * 7 + i); g.fillStyle = C.stone[1]; g.strokeStyle = C.ink; g.lineWidth = 1.6; g.beginPath(); g.rect(-3.5, -2.7, 7, 5.4); g.fill(); g.stroke(); g.restore(); } g.globalAlpha = 1;
    },
  },

  // ---------- a barrel on its side: staves, hoops, a head and a tap. His health is what is still in it ----------
  vinegar: {
    id: 'vinegar', name: 'The barrel',
    colors: { ink: '#2a0f1c', rim: '#ffdca0', foam: '#ffe6ec', deep: '#5c0d38', water: ['#ff86a6', '#cf2c63', '#76123f'], lost: '#ffd0a8', wood: ['#d99a5a', '#a4622f', '#5e3020'], brass: ['#fff0b0', '#e8a93a', '#8f5418'], iron: ['#c3cbe0', '#6f7793', '#363a55'] },
    draw(g, b) {
      const { T, C } = b;
      kept(g, b, 'back', q => {
        rim(q, b, 5.5, C.wood); path(q, T); q.fillStyle = stop(q, 0, 8, 0, 40, ['#3b1a24', '#2a1020', '#451f26']); q.fill();
        inside(q, b, () => { for (const k of [-.48, .02, .52]) { q.strokeStyle = '#1a0914'; q.lineWidth = 2.2; q.beginPath(); for (let v = T.x0; v <= T.x1; v += 20) q.lineTo(v, T.mid(v) + 13 * k); q.stroke(); } q.strokeStyle = '#7a3c3055'; q.lineWidth = 1.6; for (let i = 0; i < 30; i++) { const x = T.at(rnd(i)), y = T.mid(x) - 10 + rnd(i + 40) * 20; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 14 + rnd(i + 80) * 16, y + .6); q.stroke(); } });
        q.strokeStyle = '#5e302099'; q.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const x = T.at(.02 + i * .0245), s = i % 2 ? 1 : -1; q.beginPath(); q.moveTo(x, T.mid(x) + s * (T.r(x) + 3)); q.lineTo(x + 15, T.mid(x + 15) + s * (T.r(x + 15) + 3)); q.stroke(); }
      });
      water(g, T, b.hp, C, { t: b.t * 1.15, wave: 2 + b.hit * 4.5, lag: b.lag, still: b.still });
      // it is alive in there: rings of foam where the wine is
      g.save(); path(g, T, 0, Math.max(.001, b.hp), 5); g.clip(); g.strokeStyle = '#ffd3dfaa'; g.lineWidth = 1.7; for (let i = 0; i < 16; i++) { const f = (b.t * .35 + rnd(i)) % 1, x = T.at(rnd(i + 20)); g.globalAlpha = Math.sin(f * Math.PI); g.beginPath(); g.arc(x, T.mid(x) + 11 - f * 17, 1.5 + rnd(i + 60) * 2.4, 0, TAU); g.stroke(); } g.restore(); g.globalAlpha = 1;
      glassFront(g, T, { ...C, rim: '#ffdca070' }, 1.6);
      kept(g, b, 'front', q => {
        for (const s of [.165, .5, .835]) { const x = T.at(s); for (const k of [-1, 1]) { const y = T.mid(x) + k * (T.r(x) + 3); q.beginPath(); q.roundRect(x - 10, y - 5, 20, 10, 3); q.fillStyle = stop(q, x - 10, 0, x + 10, 0, C.iron); q.fill(); q.strokeStyle = C.ink; q.lineWidth = 2.2; q.stroke(); blob(q, x, y, 1.9, 1.9, '#f3f6ff'); } }
        // the barrel's head
        blob(q, 29, 26, 23, 22.5, stop(q, 10, 6, 46, 46, C.iron), C.ink, 3); blob(q, 28, 26, 17.5, 17.5, stop(q, 12, 8, 44, 44, C.wood), C.ink, 2.4);
        q.save(); q.beginPath(); q.ellipse(28, 26, 16.5, 16.5, 0, 0, TAU); q.clip(); for (const x of [18.5, 28, 37.5]) line(q, '#5e3020', 2.2, [x, 8], [x, 44]); q.restore(); blob(q, 28, 26, 4.6, 4.6, '#6a1038', C.ink, 2.2); blob(q, 26.7, 24.5, 1.5, 1.3, '#ffb0c4');
        // the tap at the other end
        const B = stop(q, 0, 4, 0, 46, C.brass); q.strokeStyle = C.ink; q.lineWidth = 2.6; q.fillStyle = B;
        q.beginPath(); q.roundRect(944, 15, 13, 23, 4); q.fill(); q.stroke(); q.beginPath(); q.moveTo(956, 20); q.lineTo(975, 20); q.quadraticCurveTo(989, 20, 989, 33); q.lineTo(989, 39); q.lineTo(977, 39); q.lineTo(977, 34); q.quadraticCurveTo(977, 31.5, 972, 31.5); q.lineTo(956, 31.5); q.closePath(); q.fill(); q.stroke();
        q.beginPath(); q.roundRect(964, 9, 7, 12, 2); q.fill(); q.stroke(); q.beginPath(); q.roundRect(954, 3, 27, 8.5, 4.2); q.fillStyle = '#e2475a'; q.fill(); q.stroke(); line(q, '#ffb7a8', 1.9, [959, 5.7], [973, 5.7]); line(q, '#fff6d0', 1.9, [959, 23], [974, 23]);
      });
      // the tap drips. After a hit it runs
      if (b.hp > 0 && !b.still) { g.fillStyle = C.water[1]; if (b.hit > .05) { g.beginPath(); g.roundRect(980 - b.hit * 2, 39, 6 + b.hit * 4 - 2, 11, 2); g.fill(); g.fillStyle = C.water[0]; g.fillRect(982, 39, 1.8, 11); } else { const f = (b.t * .8) % 1, y = 40 + f * f * 12; g.beginPath(); g.arc(983, y, 2.9, 0, TAU); g.fill(); g.beginPath(); g.moveTo(980.6, y - 1); g.lineTo(983, y - 6); g.lineTo(985.4, y - 1); g.fill(); } }
      if (!b.still) for (const c of b.cuts) if (c.age < .6) for (let i = 0; i < 6; i++) { const f = c.age / .6, x = T.at(c.from) + (rnd(c.to * 77 + i) * 60 - 14) * f, y = T.mid(x) - 6 - Math.sin(f * Math.PI) * (6 + rnd(i) * 11) + f * 14; g.globalAlpha = 1 - f; blob(g, x, y, 3 - f, 3 - f, i % 2 ? C.water[0] : C.water[1]); } g.globalAlpha = 1;
    },
  },

  // ---------- a strip of his moor, sewn into felt: tall silver grass that bends where nobody runs. A bell on an empty collar walks at its edge ----------
  shepherd: {
    id: 'shepherd', name: 'The pasture',
    colors: { ink: '#0d0b26', rim: '#efe3c8', glass: '#181640', lost: '#b9a4ff', felt: ['#8a76bd', '#5a4790', '#33265f'], grass: ['#2f7a80', '#7fd6b4', '#f3ffe2'], heath: '#d58cf0', bell: ['#fff3b8', '#f2b93e', '#8f5a1c'], leather: '#a5533c' },
    draw(g, b) {
      const { T, C } = b, end = T.at(b.hp), W = 5.2, n = Math.floor(T.len / W), t = b.t;
      kept(g, b, 'back', q => {
        rim(q, b, 5.5, C.felt); path(q, T); q.fillStyle = stop(q, 0, 8, 0, 40, ['#0f0d30', '#1c1a4a', '#2b2560']); q.fill();
        inside(q, b, () => { for (let i = 0; i < 26; i++) { const x = T.at(rnd(i + 3)); blob(q, x, T.mid(x) - 11 + rnd(i + 31) * 11, .9, .9, '#cfc8ff99'); } q.strokeStyle = '#575091'; q.lineWidth = 2.2; for (let i = 0; i < n; i++) { const x = T.x0 + (i + .5) * W, y = T.mid(x) + 13; q.beginPath(); q.moveTo(x, y); q.lineTo(x + (rnd(i) - .5) * 5, y - 4 - rnd(i + 200) * 3.5); q.stroke(); } });
      });
      // the flock: nobody sees it. `sheep` = where one runs right now, in shares; the grass gets out of the way
      const sheep = b.still ? [] : [0, 1, 2, 3].map(i => ((t * (.045 + i * .009) + i * .29) % 1.3) - .12), push = x => { let p = 0, d = 0; for (const s of sheep) { const k = (x - T.at(s)) / 21, e = Math.exp(-k * k); p += e; d += e * (k > 0 ? 1 : -1) * Math.min(1, Math.abs(k) * 2.2); } return [Math.min(1, p), d]; };
      inside(g, b, () => {
        if (b.lag > b.hp + .002) { g.fillStyle = C.lost + '55'; const z = T.at(b.lag); g.fillRect(end, 0, z - end, 50); }
        g.fillStyle = stop(g, 0, 8, 0, 40, ['#2a6f86aa', '#48aea4', '#2a7484']); g.fillRect(T.x0, 8, Math.max(0, end - T.x0 - 2), 42);
        const sets = [new Path2D(), new Path2D(), new Path2D()], tips = new Path2D(), buds = [];
        for (let i = 0; i < n; i++) {
          const x = T.x0 + (i + .5) * W; if (x > end) break; const [p, d] = push(x), edge = Math.min(1, (end - x) / 16 + .35), wind = b.still ? 0 : Math.sin(t * 1.7 + x * .017) * 3 + Math.sin(t * 3.1 + x * .05) * 1.1;
          const tall = (18 + rnd(i) * 7) * edge * (1 - .56 * p), lean = wind + d * 10 + (rnd(i + 90) - .5) * 5 + b.hit * 7 * Math.sin(t * 30 + i), y = T.mid(x) + 13.5, u = x + lean, v = y - tall, w = 2.7;
          const s = sets[i % 3]; s.moveTo(x - w, y); s.quadraticCurveTo(x - w * .6 + lean * .3, y - tall * .55, u, v); s.quadraticCurveTo(x + w * .9 + lean * .3, y - tall * .5, x + w, y); s.closePath();
          tips.moveTo(x + lean * .55, y - tall * .62); tips.quadraticCurveTo(x + lean * .8, y - tall * .85, u, v); if (i % 11 === 4) buds.push([u, v + 1]);
        }
        const f = stop(g, 0, 10, 0, 38, [C.grass[2], C.grass[1], C.grass[0]]), f2 = stop(g, 0, 8, 0, 40, ['#d9ffe9', '#5fc4b0', '#25607a']), f3 = stop(g, 0, 8, 0, 40, ['#fff', '#a8ecc4', '#3a8a88']);
        g.fillStyle = f2; g.fill(sets[1]); g.fillStyle = f; g.fill(sets[0]); g.fillStyle = f3; g.fill(sets[2]); g.strokeStyle = '#ffffffb0'; g.lineWidth = 1.3; g.lineCap = 'round'; g.stroke(tips); for (const [x, y] of buds) { blob(g, x, y, 2.9, 2.5, C.heath); blob(g, x - .8, y - .8, 1.1, 1, '#fff0ff'); }
      });
      // an empty collar with a bell, right at the edge of the grass
      if (b.hp > .012 && b.hp < .995) { const x = Math.max(T.x0 + 16, end + 7), hop = b.still ? 0 : Math.abs(Math.sin(t * 4.2)) * 2.2 + b.hit * 5, y = T.mid(x) - 3 - hop, a = b.still ? 0 : Math.sin(t * 4.2) * .3 + b.hit * Math.sin(t * 26) * .7;
        g.strokeStyle = C.ink; g.lineWidth = 7.5; g.beginPath(); g.ellipse(x, y, 8, 4.6, -.12, 0, TAU); g.stroke(); g.strokeStyle = C.leather; g.lineWidth = 4; g.stroke(); bell(g, x + 1, y + 4, 5.6, a, C); }
      glassFront(g, T, { ...C, rim: '#efe3c860' }, 1.5);
      kept(g, b, 'front', q => {
        q.setLineDash([9, 7]); path(q, { ...T, r: v => T.r(v) + 3.3, half: T.half + 3.3, x0: T.x0 - 3.3, x1: T.x1 + 3.3 }); q.strokeStyle = C.rim; q.lineWidth = 2.3; q.stroke(); q.setLineDash([]);
        // his crook
        for (const [c, w] of [[C.ink, 10.5], ['#8a5a34', 6], ['#d9a05e', 2]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(45, 47); q.lineTo(43, 19); q.quadraticCurveTo(41, 4.5, 27, 5.5); q.quadraticCurveTo(14, 7, 15, 17); q.stroke(); }
      });
      // its lantern, and three bells at the far end that ring when he is hit
      const sw = b.still ? 0 : Math.sin(t * 1.9) * .12 + b.hit * Math.sin(t * 22) * .3; g.save(); g.translate(15, 18); g.rotate(sw); const G = g.createRadialGradient(0, 13, 1, 0, 13, 21); G.addColorStop(0, '#ffe9a0cc'); G.addColorStop(1, '#ffb84800'); g.fillStyle = G; g.fillRect(-21, -8, 42, 42); g.strokeStyle = C.ink; g.lineWidth = 2.6; g.lineJoin = 'round'; g.fillStyle = '#ffe28a'; g.beginPath(); g.roundRect(-6.5, 6, 13, 15, 3); g.fill(); g.stroke(); blob(g, 0, 14.5, 3, 4.5, '#fffbe6'); g.fillStyle = '#6f7fae'; g.beginPath(); g.moveTo(-9, 7); g.lineTo(0, 0); g.lineTo(9, 7); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-8, 20, 16, 4.5, 2); g.fill(); g.stroke(); g.restore();
      g.strokeStyle = C.ink; g.lineWidth = 7.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(953, 13); g.quadraticCurveTo(975, 7, 994, 14); g.stroke(); g.strokeStyle = C.leather; g.lineWidth = 4; g.stroke();
      [[960, 13, 6.6], [975.5, 11.5, 8.6], [990, 14, 6]].forEach(([x, y, r], i) => bell(g, x, y, r, b.still ? 0 : Math.sin(t * 2 + i * 1.3) * .14 + b.hit * Math.sin(t * 24 + i * 2) * .75, C));
    },
  },

  // ---------- the rope itself, pulled out a little with every blow. Where it is gone, only a few threads are left ----------
  hitch: {
    id: 'hitch', name: 'The red rope',
    colors: { ink: '#22061a', rim: '#aeb6d2', glass: '#1c1030', lost: '#ffb29a', rope: ['#ffa58a', '#ec3f4c', '#8c1034'], thread: '#ff7a6e', iron: ['#d6def2', '#7d86a6', '#3b3f5e'] },
    draw(g, b) {
      const { T, C } = b, end = T.at(b.hp), t = b.t, shake = b.still ? 0 : b.hit * 2.6, Y = v => T.mid(v) + Math.sin(v * .045 + t * 46) * shake + (b.still ? 0 : Math.sin(v * .012 + t * 1.3) * .7);
      kept(g, b, 'back', q => {
        rim(q, b, 4.5, C.iron); path(q, T); q.fillStyle = stop(q, 0, 8, 0, 40, ['#120a24', '#241539', '#39204a']); q.fill();
        for (let i = 0; i < 12; i++) { const x = T.at(.045 + i * .083); for (const k of [-1, 1]) blob(q, x, T.mid(x) + k * (T.r(x) + 2.6), 2.5, 2.5, '#eef2ff', '#22061a', 1.5); }
        inside(q, b, () => { q.lineWidth = 1.7; for (let i = 0; i < 26; i++) { const x = T.at(i / 26), y = T.mid(x) + 4 + rnd(i) * 7; q.strokeStyle = i % 2 ? '#a8385a' : '#7a2a50'; q.beginPath(); q.moveTo(x, y); q.bezierCurveTo(x + 14, y - 10 * rnd(i + 5), x + 28, y + 7, x + 46, y - 4 + rnd(i + 9) * 6); q.stroke(); } });
      });
      inside(g, b, () => {
        if (b.lag > b.hp + .002) line(g, C.lost, 3, ...Array.from({ length: 13 }, (_, i) => { const v = end + (T.at(b.lag) - end) * i / 12; return [v, T.mid(v) + Math.sin(v * .06 + t * 9) * 3]; }));
        if (b.hp > .001) {
          // frayed end first, the rope lies over it
          g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const k = (i - 4) / 4, l = 15 + rnd(i) * 17, w = b.still ? 0 : Math.sin(t * 3.3 + i * 1.7) * 3; g.strokeStyle = C.ink; g.lineWidth = 4.6; g.beginPath(); g.moveTo(end - 5, Y(end) + k * 7); g.quadraticCurveTo(end + l * .5, Y(end) + k * 9, end + l, T.mid(end) + k * 12 + w); g.stroke(); g.strokeStyle = i % 2 ? C.rope[0] : C.thread; g.lineWidth = 2.4; g.stroke(); }
          // strands: they hang on the end, so losing health pulls the whole rope along
          const S = 17, first = end + 6; g.save(); g.beginPath(); g.rect(0, 0, end + 1.5, 50); g.clip(); g.fillStyle = C.rope[2]; g.fillRect(T.x0, 4, end - T.x0, 42); g.lineWidth = 2.3; g.strokeStyle = '#5a0a2a';
          const f = stop(g, 0, 8, 0, 38, C.rope); for (let x = first; x > T.x0 - 30; x -= S) { const a = Y(x - 13), z = Y(x + 9); g.beginPath(); g.moveTo(x - 24, a + 14); g.bezierCurveTo(x - 16, a + 2, x - 6, z - 6, x + 5, z - 15); g.lineTo(x + 21, z - 15); g.bezierCurveTo(x + 11, z - 4, x + 1, a + 5, x - 7, a + 14); g.closePath(); g.fillStyle = f; g.fill(); g.stroke(); }
          g.strokeStyle = '#ffe0c8aa'; g.lineWidth = 1.9; g.beginPath(); for (let x = first; x > T.x0 - 30; x -= S) { const z = Y(x + 6); g.moveTo(x + 1.5, z - 7); g.lineTo(x + 7.5, z - 11.5); } g.stroke(); g.restore();
          // the string that keeps the end from coming undone
          const x = end - 9; if (x > T.x0 + 12) for (const k of [0, 5]) { g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(x + k, Y(x) - 13); g.quadraticCurveTo(x + k + 3, Y(x), x + k, Y(x) + 13); g.stroke(); g.strokeStyle = '#ffe9c0'; g.lineWidth = 2.6; g.stroke(); }
        }
      });
      kept(g, b, 'front', q => {
        path(q, T); q.strokeStyle = '#ffffff30'; q.lineWidth = 1.3; q.stroke();
        // a fat knot holds one end
        const loop = (cx, cy, rx, ry, a, s, e) => { for (const [c, w] of [[C.ink, 14.5], [C.rope[2], 10.5], [C.rope[1], 7.5], [C.rope[0], 2]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.ellipse(cx - (w === 2 ? .7 : 0), cy - (w === 2 ? 1.6 : 0), rx, ry, a, s, e); q.stroke(); } };
        loop(19, 24, 10, 15, .5, 0, TAU); loop(38, 25, 10, 15, -.5, 0, TAU); loop(29, 25, 13, 7, 0, .1, Math.PI * 1.15); loop(29, 24.5, 5, 14, .1, -1.8, 1.5);
        // an iron ring with a hook on it waits at the other
        for (const [c, w] of [[C.ink, 11.5], [C.iron[1], 7], [C.iron[0], 2.2]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.arc(965, 24, 11.5, 0, TAU); q.stroke(); q.beginPath(); q.moveTo(977, 21); q.quadraticCurveTo(995, 18, 993, 32); q.quadraticCurveTo(990, 44, 979, 39.5); q.stroke(); }
      });
    },
  },
};
function bell(g, x, y, r, a, C) {
  g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = 'round'; blob(g, Math.sin(a) * r * .5, r * 1.72, r * .27, r * .27, C.bell[2], C.ink, 1.8);
  g.beginPath(); g.moveTo(-r * .95, r * 1.5); g.quadraticCurveTo(-r * .55, r * 1.05, -r * .55, r * .55); g.quadraticCurveTo(-r * .5, 0, 0, 0); g.quadraticCurveTo(r * .5, 0, r * .55, r * .55); g.quadraticCurveTo(r * .55, r * 1.05, r * .95, r * 1.5); g.closePath(); g.fillStyle = stop(g, -r, 0, r, r * 1.3, C.bell); g.strokeStyle = C.ink; g.lineWidth = 2.2; g.fill(); g.stroke(); line(g, '#fffbe0', 1.5, [-r * .25, r * .4], [-r * .3, r * .95]); g.restore();
}
export { kept, rim, inside, blob, line, stop, rnd };   // the same drawing helpers for js/data/bossBarsMini.js
