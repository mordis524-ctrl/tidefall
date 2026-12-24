// BOSS BARS: how the boss's health looks. One entry = one skin; every skin has the same size, place, name and phase marks
// (js/hud/bossBar.js draws those), so a boss is only told apart by what is inside the glass.
// TO ADD ONE: 1. an entry in BOSS_BARS (id, name, colors, draw)  2. a line in BAR_OF: enemy type -> id
// (or `bar: '<id>'` in the boss's own def).
// Try one on any boss: ?bossTest=captain&bar=<id>
//
// draw(g, b) paints the whole bar, about 30 times a second, on a clean canvas. g = the 2D context, in design units. b holds:
//   b.T          the tube: T.at(share) = x of a health share, T.mid(x) / T.r(x) = middle line and half thickness there,
//                T.x0, T.x1 = the ends, T.half = half thickness, T.len = length (js/hud/water.js)
//   b.C          the colors: the entry's `colors`, with the boss's own on top (def.barColors in js/data/enemies.js)
//   b.hp         health share now, 1 to 0 (eased)          b.lag   the share it had a moment ago (follows slowly)
//   b.hit        1 right after damage, back to 0 in half a second
//   b.cuts       the last bits lost: [{ from, to, age }], newest last, age in seconds, gone after 3 (ice chunks, sparks)
//   b.marks      the phase marks, as shares     b.phase   1, 2, 3...     b.phaseTime   seconds since that phase began
//   b.t, b.dt    seconds that run on, seconds since the last drawing
//   b.still      true = Reduced flashes or reduced motion: no flashing; `t` stands still, `age` and `phaseTime` still run
//   b.mem        an empty object kept for this fight: put your own chunks, cracks or drops in it
// Drawing helpers from js/hud/water.js: glassBack, glassFront (the tube), water (living water),
//   path(g, b.T, from, to, inset) = the shape of the tube between two shares, to fill, stroke or clip.
import { glassBack, glassFront, path, water } from '../hud/water.js';
import { REDMOON_BARS } from './bossBarsRedmoon.js';   // LAND
import { MINI_BARS } from './bossBarsMini.js';

export const BOSS_BAR = { w: 1000, h: 50, tube: { x: 500, y: 26, len: 900, half: 13, sag: -5 }, mark: '#ffe9b8', markPast: '#8f86b8' };

export const BOSS_BARS = {
  // The normal one: Floating Glass Tide, violet water
  tide: {
    id: 'tide', name: 'Glass Tide',
    colors: { ink: '#07122e', rim: '#e3d2ff', glass: 'rgba(14,14,48,.82)', foam: '#fbf5ff', deep: '#3d1f8f', water: ['#d3b6ff', '#9a66f5', '#5a2fc4'], lost: '#e9ddff' },
    draw(g, b) { glassBack(g, b.T, b.C, 3.5); water(g, b.T, b.hp, b.C, { t: b.t * .7, wave: 1.8 + b.hit * 3, lag: b.lag, still: b.still }); glassFront(g, b.T, b.C, 3.5); },
  },
  ...REDMOON_BARS,   // LAND: Longlegs Arch, Old Vinegar, the Shepherd of No Sheep, the Hitch
  ...MINI_BARS,   // the Drowned Captain, the Frost Troll, the Forge Tyrant
  // VESPERLOCK: a bar of dark wood with brass ends. In it panes of mint glass with a light behind them, one after another put out; on the
  // left his lock, whose keyhole burns brighter in every phase
  vesper: {
    id: 'vesper', name: 'The Shut Gate',
    colors: { ink: '#0d0518', wood: ['#5a2f4a', '#3a1a38', '#1f0c26'], grain: 'rgba(255,180,140,.16)', brass: ['#fff0bc', '#eda348', '#97511f', '#4b2412'], glass: ['#d8fff4', '#4ff0d2', '#12a99c', '#0b5f70'], rose: ['#ffd0d6', '#ff5f7c', '#b81c4c', '#5e1040'], dark: '#1a0b2c', lead: '#160a26', lost: '#ffd27a', mint: '#7dffe8' },
    draw(g, b) {
      const { T, C } = b, H = T.half, n = 26, ramp = (y0, y1, c, at) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => q.addColorStop(at ? at[i] : i / (c.length - 1), v)); return q; }, cy = T.mid(T.x);
      // the beam of dark wood and the brass rail around the slot
      path(g, T); g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = 19; g.stroke(); g.strokeStyle = ramp(cy - H - 9, cy + H + 9, C.wood); g.lineWidth = 14.5; g.stroke();
      g.save(); g.strokeStyle = C.grain; g.lineWidth = 1; for (const [k, a] of [[1.32, 0], [1.50, 2], [-1.36, 4], [-1.52, 1]]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const x = T.at(.02 + .96 * i / 60); g.lineTo(x, T.mid(x) + H * k + Math.sin(i * .7 + a) * .7); } g.stroke(); } g.restore();
      path(g, T, 0, 1, -1.2); g.strokeStyle = ramp(cy - H, cy + H, C.brass, [0, .3, .7, 1]); g.lineWidth = 3.2; g.stroke(); path(g, T); g.fillStyle = C.dark; g.fill();
      // the panes: slanted pieces, each with a shade of its own. Lit up to his health, the lamp behind them wanders
      g.save(); path(g, T, 0, 1, 1.5); g.clip(); const w = T.len / n, lit = T.at(b.hp), lag = T.at(b.lag), warm = b.phase >= 3 ? 5 : b.phase === 2 ? 9 : 0;
      const pane = i => { const a = T.x0 + i * w, s = (i % 2 ? 5 : -5), e = (i % 2 ? -5 : 5); g.beginPath(); g.moveTo(a + s, cy - 26); g.lineTo(a + w + e, cy - 26); g.lineTo(a + w - e, cy + 26); g.lineTo(a - s, cy + 26); g.closePath(); };
      const row = (alpha, on) => { for (let i = 0; i < n; i++) { const r = ((i * 37) % 11) / 11, c = warm && i % warm === 2 ? C.rose : C.glass; pane(i); g.globalAlpha = alpha * (on ? 1 : .16 + .12 * r); g.fillStyle = ramp(cy - H, cy + H, c, [0, .22, .68, 1]); g.fill(); if (on) { g.globalAlpha = alpha * (.10 + .26 * r + (b.still ? 0 : .10 * Math.sin(b.t * 1.7 + i * 1.3))); g.fillStyle = '#ffffff'; g.fill(); } } g.globalAlpha = 1; };
      row(1, false); if (lag > lit + .5) { g.fillStyle = C.lost; g.globalAlpha = .85; g.fillRect(lit, cy - H, lag - lit, H * 2); g.globalAlpha = 1; }
      g.save(); g.beginPath(); g.rect(T.x0, 0, Math.max(0, lit - T.x0), 60); g.clip(); row(1, true); const lamp = b.still ? T.x : T.x + Math.sin(b.t * .45) * T.len * .42, q = g.createRadialGradient(lamp, cy, 0, lamp, cy, 150); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(T.x0, 0, T.len, 60); g.restore();
      g.strokeStyle = C.lead; g.lineWidth = 2.6; for (let i = 1; i < n; i++) { const a = T.x0 + i * w, s = i % 2 ? 5 : -5; g.beginPath(); g.moveTo(a + s, cy - 26); g.lineTo(a - s, cy + 26); g.stroke(); }
      // the edge of the light burns
      if (b.hp > .004) { const e = g.createLinearGradient(lit - 26, 0, lit + 3, 0); e.addColorStop(0, 'rgba(255,255,255,0)'); e.addColorStop(1, `rgba(240,255,250,${(.75 + .25 * b.hit).toFixed(2)})`); g.fillStyle = e; g.fillRect(lit - 26, 0, 27, 60); }
      g.restore();
      // what the last hits broke: panes that fall
      for (const c of b.cuts) { if (c.age > .9 || b.still) continue; const m = Math.min(6, 2 + Math.floor((c.to - c.from) * 120)); for (let i = 0; i < m; i++) { const u = c.age, x = T.at(c.from + (c.to - c.from) * ((i * .618 + .2) % 1)) + (i % 2 ? 14 : -10) * u, y = T.mid(x) - 4 + 40 * u * u - 14 * u; g.save(); g.globalAlpha = 1 - u / .9; g.translate(x, y); g.rotate(u * (i % 2 ? 6 : -5) + i); g.fillStyle = [C.glass[1], C.rose[1], C.lost][i % 3]; g.strokeStyle = C.lead; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-4, -4); g.lineTo(5, -2); g.lineTo(-1, 5); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
      // a long light on the glass
      g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 20; i++) { const x = T.at(.06 + .3 * i / 20); g.lineTo(x, T.mid(x) - T.r(x) * .62); } g.stroke();
      // the brass cap on the right, his lock on the left
      const X = T.x1 - 6, Y = T.mid(X); g.fillStyle = C.ink; g.beginPath(); g.moveTo(X - 13, Y - 22); g.lineTo(X + 8, Y - 17); g.lineTo(X + 19, Y); g.lineTo(X + 8, Y + 17); g.lineTo(X - 13, Y + 22); g.closePath(); g.fill(); g.fillStyle = ramp(Y - 19, Y + 19, C.brass, [0, .3, .7, 1]); g.beginPath(); g.moveTo(X - 10, Y - 18); g.lineTo(X + 6, Y - 14); g.lineTo(X + 15, Y); g.lineTo(X + 6, Y + 14); g.lineTo(X - 10, Y + 18); g.closePath(); g.fill(); g.fillStyle = C.ink; g.beginPath(); g.moveTo(X, Y - 9); g.lineTo(X + 6, Y); g.lineTo(X, Y + 9); g.lineTo(X - 6, Y); g.closePath(); g.fill(); g.fillStyle = b.hp > .985 ? C.glass[1] : C.rose[1]; g.beginPath(); g.moveTo(X, Y - 6); g.lineTo(X + 4, Y); g.lineTo(X, Y + 6); g.lineTo(X - 4, Y); g.closePath(); g.fill();
      const x = T.x0 + 12, y = Math.min(26, T.mid(x) + 1), beat = b.still ? 0 : Math.sin(b.t * (1.6 + b.phase * .9)), glow = Math.min(1, .42 + .16 * b.phase + .14 * beat + .4 * b.hit + (b.phaseTime < 1 && b.phase > 1 ? .5 : 0)), disc = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
      disc(24, C.ink); disc(21.5, ramp(y - 21, y + 21, C.brass, [0, .3, .7, 1])); disc(16.5, C.brass[3]); disc(15, C.dark); const h = g.createRadialGradient(x, y, 1, x, y, 15); h.addColorStop(0, `rgba(125,255,232,${(glow * .9).toFixed(2)})`); h.addColorStop(1, 'rgba(125,255,232,0)'); disc(15, h);
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + .52; g.fillStyle = C.brass[3]; g.beginPath(); g.arc(x + Math.cos(a) * 18.8, y + Math.sin(a) * 18.8, 1.9, 0, 7); g.fill(); g.fillStyle = C.brass[0]; g.beginPath(); g.arc(x + Math.cos(a) * 18.8 - .5, y + Math.sin(a) * 18.8 - .5, 1, 0, 7); g.fill(); }
      g.fillStyle = glow > .8 ? '#f2fffb' : C.mint; g.beginPath(); g.arc(x, y - 3.6, 5, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 2.4, y - 2); g.lineTo(x + 2.4, y - 2); g.lineTo(x + 5, y + 10); g.lineTo(x - 5, y + 10); g.closePath(); g.fill();
    },
  },
  // THE HUSH: a slab of clear ice in a bed of black ice. It cracks where it is hit, chunks break off at the end that is lost, and on the
  // left sits her mask: it breaks open with her
  hush: {
    id: 'hush', name: 'Black Ice',
    colors: { ink: '#050412', black: ['#4a58b4', '#262a70', '#12103a', '#080618'], frost: '#eaf8ff', hollow: '#0d0e30', ice: ['#f6fdff', '#a8e0ff', '#4f97ee', '#2a55c0'], facet: ['rgba(255,255,255,.24)', 'rgba(210,240,255,.12)', 'rgba(20,50,150,.18)', 'rgba(120,190,255,.14)'], crack: '#17206e', lost: '#cfeaff', light: '#b8f4ff', mask: ['#ffffff', '#cfe0fa', '#7f93d8'] },
    draw(g, b) {
      const { T, C } = b, H = T.half, cy = T.mid(T.x), M = b.mem, ramp = (y0, y1, c, at) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => q.addColorStop(at ? at[i] : i / (c.length - 1), v)); return q; }, poly = l => { g.beginPath(); l.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); };
      if (!M.facets) { let a = 5; const R = () => (a = (a * 16807) % 2147483647) / 2147483647; M.facets = []; for (let x = T.x0 - 10; x < T.x1 + 10;) { const w = 16 + R() * 34; M.facets.push([x, w, R() * 26 - 13, R() * 26 - 13, Math.floor(R() * 4)]); x += w; } M.rim = Array.from({ length: 74 }, (_, i) => [i / 73, 3 + R() * 8, 2.5 + R() * 3, R() < .5 ? -1 : 1]); M.cracks = Array.from({ length: 34 }, () => { const x = R(), n = 3 + Math.floor(R() * 3), l = [[0, -14 + R() * 6]]; for (let i = 1; i <= n; i++) l.push([l[i - 1][0] + (R() - .5) * 20, -12 + 25 * i / n]); return [x, l, R()]; }); M.chips = Array.from({ length: 9 }, () => [R(), R(), R(), R()]); }
      // the bed: rough black ice with needles of frost on it
      path(g, T); g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = 18; g.stroke(); g.strokeStyle = ramp(cy - H - 8, cy + H + 8, C.black); g.lineWidth = 13; g.stroke();
      for (const [u, h, w, s] of M.rim) { const x = T.at(u), y = T.mid(x) + s * (H + 5); poly([[x - w, y], [x + w * .4, y + s * h], [x + w, y]]); g.fillStyle = C.ink; g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke(); g.fillStyle = s < 0 ? C.black[0] : C.black[1]; g.fill(); }
      path(g, T); g.fillStyle = C.hollow; g.fill(); g.strokeStyle = C.frost; g.globalAlpha = .75; g.lineWidth = 1.6; path(g, T, 0, 1, -.4); g.stroke(); g.globalAlpha = 1;
      // the slab, to a broken edge where his health ends
      const end = T.at(b.hp), lag = T.at(b.lag), jag = [[0, -1], [5, -.55], [-3, -.2], [6, .15], [-2, .5], [4, 1]];
      g.save(); path(g, T, 0, 1, 1.2); g.clip();
      if (lag > end + .5) { g.fillStyle = C.lost; g.globalAlpha = .5; g.fillRect(end, cy - H - 6, lag - end, H * 2 + 12); g.globalAlpha = 1; }
      if (b.hp > .002) {
        g.save(); g.beginPath(); g.moveTo(T.x0 - 5, 0); jag.forEach(([dx, dy]) => g.lineTo(end + dx, cy + dy * (H + 4))); g.lineTo(T.x0 - 5, 60); g.closePath(); g.clip(); g.fillStyle = ramp(cy - H, cy + H, C.ice, [0, .26, .7, 1]); g.fillRect(T.x0 - 5, 0, end - T.x0 + 14, 60);
        for (const [x, w, a, c, f] of M.facets) { if (x > end + 10) break; poly([[x + a, cy - 20], [x + w + a * .4, cy - 20], [x + w + c, cy + 20], [x + c * .4, cy + 20]]); g.fillStyle = C.facet[f]; g.fill(); }
        // cracks: more of them the less is left; new ones near the last hit
        const many = Math.round((1 - b.hp) * 30 + (b.phase - 1) * 2); g.lineCap = 'round'; for (let i = 0; i < Math.min(many, M.cracks.length); i++) { const [u, l] = M.cracks[i], x = T.x0 + 40 + (end - T.x0 - 46) * u; if (end - T.x0 < 60) break; for (const [col, w, d] of [[C.crack, 2.2, 0], ['rgba(255,255,255,.8)', .9, 1.4]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); l.forEach(([dx, dy], j) => g[j ? 'lineTo' : 'moveTo'](x + dx + d, cy + dy)); g.stroke(); } }
        if (!b.still) { const gx = T.x0 + ((b.t * 120) % (T.len * 1.8)), q = g.createLinearGradient(gx - 40, 0, gx + 40, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; poly([[gx - 30, 0], [gx + 40, 0], [gx + 20, 60], [gx - 50, 60]]); g.fill(); }
        g.restore(); g.strokeStyle = b.hit > .1 ? '#ffffff' : C.frost; g.lineWidth = 2.6; g.beginPath(); jag.forEach(([dx, dy], i) => g[i ? 'lineTo' : 'moveTo'](end + dx, cy + dy * (H + 4))); g.stroke();
      }
      g.restore();
      // chunks that break off
      for (const c of b.cuts) { if (c.age > 1 || b.still) continue; const m = Math.min(M.chips.length, 2 + Math.floor((c.to - c.from) * 150)); for (let i = 0; i < m; i++) { const [p, q, r, s] = M.chips[i], u = c.age, x = T.at(c.from + (c.to - c.from) * p) + (q - .5) * 50 * u, y = cy - 6 + 12 * r + 62 * u * u - 18 * u, z = 4 + 6 * s; g.save(); g.globalAlpha = Math.min(1, (1 - u) * 2.5); g.translate(x, y); g.rotate(u * (q - .5) * 11 + p * 6); poly([[-z, -z * .5], [z * .3, -z], [z, z * .2], [-z * .1, z]]); g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke(); g.fillStyle = C.ice[i % 3]; g.fill(); poly([[-z, -z * .5], [z * .3, -z], [0, 0]]); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(); g.restore(); } }
      // the far end: a spike of black ice
      const X = T.x1 - 4; poly([[X - 16, cy - 20], [X + 6, cy - 9], [X + 26, cy + 1], [X + 6, cy + 10], [X - 16, cy + 21], [X - 6, cy]]); g.strokeStyle = C.ink; g.lineWidth = 5; g.stroke(); g.fillStyle = ramp(cy - 20, cy + 20, C.black); g.fill(); poly([[X - 14, cy - 17], [X + 5, cy - 7], [X + 24, cy + 1], [X - 5, cy - 1]]); g.fillStyle = 'rgba(190,225,255,.45)'; g.fill();
      // her mask: antlers, a pale shield, the crack. Phase 2: shards are missing. Phase 3: open, and the light stands out of it
      const x = T.x0 + 12, y = 25, beat = b.still ? .7 : .7 + .3 * Math.sin(b.t * (1.4 + b.phase)), p = b.phase + (b.phaseTime < .4 && b.phase > 1 ? -.3 : 0), open = p < 2 ? 1.1 : p < 3 ? 3.2 : 7.2, lit = p < 2 ? .25 + .75 * b.hit : p < 3 ? .75 * beat + .25 : 1; g.lineCap = 'round';
      for (const [c, w] of [[C.ink, 7.5], [C.black[0], 3.6]]) { g.strokeStyle = c; for (const s of [-1, 1]) for (const l of [[[9, -11], [18, -18], [21, -25]], [[15, -16], [25, -17]], [[18, -18], [15, -25]]]) { g.lineWidth = w; g.beginPath(); l.forEach(([dx, dy], i) => g[i ? 'lineTo' : 'moveTo'](x + s * dx, y + dy)); g.stroke(); } }
      const face = k => { g.beginPath(); g.moveTo(x, y - 21 * k); g.quadraticCurveTo(x + 17 * k, y - 15 * k, x + 15 * k, y + 1); g.quadraticCurveTo(x + 11 * k, y + 15 * k, x, y + 24 * k); g.quadraticCurveTo(x - 11 * k, y + 15 * k, x - 15 * k, y + 1); g.quadraticCurveTo(x - 17 * k, y - 15 * k, x, y - 21 * k); g.closePath(); }; face(1.14); g.fillStyle = C.ink; g.fill(); face(1); g.fillStyle = ramp(y - 21, y + 24, C.mask); g.fill(); g.save(); face(1); g.clip();
      if (p >= 2) { const h = g.createRadialGradient(x, y, 0, x, y, 22); h.addColorStop(0, `rgba(120,225,255,${(.8 * lit).toFixed(2)})`); h.addColorStop(1, 'rgba(120,225,255,0)'); g.fillStyle = h; g.fillRect(x - 24, y - 24, 48, 50); }
      const cr = [[1, -22], [-3, -13], [3, -6], [-2, 2], [3, 10], [0, 24]], sh = [.4, 1, .55, 1.15, .6, .3]; g.beginPath(); cr.forEach(([dx, dy], i) => g[i ? 'lineTo' : 'moveTo'](x + dx - open * sh[i], y + dy)); [...cr].reverse().forEach(([dx, dy], i) => g.lineTo(x + dx + open * sh[5 - i], y + dy)); g.closePath(); g.strokeStyle = C.crack; g.lineWidth = 2.4; g.stroke(); g.fillStyle = C.ink; g.fill(); g.globalAlpha = lit; g.fillStyle = p >= 3 ? '#f4feff' : C.light; g.fill(); g.restore(); g.globalAlpha = 1;
      if (p >= 3) { g.save(); g.globalCompositeOperation = 'lighter'; const h = g.createRadialGradient(x, y, 2, x, y, 34); h.addColorStop(0, `rgba(110,215,255,${(.55 * beat).toFixed(2)})`); h.addColorStop(1, 'rgba(110,215,255,0)'); g.fillStyle = h; g.fillRect(x - 36, y - 36, 72, 72); g.restore(); }
    },
  },
  // THE LIGHTHOUSE CRAB: the lens of a lighthouse lamp. Ribbed glass full of warm light, a gleam runs along it like the beam, white and
  // sea green stripes on both ends. The light he has lost leaves dark glass, and it gets redder and wilder in every phase
  beacon: {
    id: 'beacon', name: 'The Great Lens',
    colors: { ink: '#140a24', glass: 'rgba(20,14,48,.90)', brass: ['#fff0b8', '#eaa84a', '#9a5a26', '#4a2618'], wall: ['#fff6ea', '#e2cfd2', '#9d86a8'], teal: ['#7fe8dc', '#28a0aa', '#145066'], light: [['#fff4c8', '#ffc858', '#e07a1c'], ['#ffe9ae', '#ff9f38', '#c94a14'], ['#ffd59a', '#ff6a2a', '#a81f1c']], lost: '#ffdf9a' },
    draw(g, b) {
      const { T, C } = b, H = T.half, cy = T.mid(T.x), L = C.light[Math.min(2, b.phase - 1)], ramp = (y0, y1, c) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
      path(g, T); g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = 14; g.stroke(); g.strokeStyle = ramp(cy - H - 5, cy + H + 5, C.brass); g.lineWidth = 8.5; g.stroke(); path(g, T, 0, 1, -.5); g.strokeStyle = C.brass[3]; g.lineWidth = 2; g.stroke(); path(g, T); g.fillStyle = C.glass; g.fill();
      if (b.lag > b.hp + .002) { path(g, T, b.hp, b.lag, 1.5); g.fillStyle = C.lost; g.globalAlpha = .75; g.fill(); g.globalAlpha = 1; }
      g.save(); path(g, T, 0, Math.max(.004, b.hp), 1.2); g.clip(); const x1 = T.at(b.hp); g.fillStyle = ramp(cy - H, cy + H, [L[1], L[0], L[1], L[2]]); g.fillRect(T.x0 - 4, cy - H - 12, x1 - T.x0 + 8, H * 2 + 24);
      // the gleam: slow in the first phase, twice as fast in the last, with a second one behind it
      const wide = T.len * .11; for (let i = 0; i < (b.phase > 1 ? 2 : 1); i++) { const u = ((b.still ? .3 : b.t * (.13 + .07 * b.phase)) + i * .5) % 1, x = T.x0 - wide + (T.len + wide * 2) * u, q = g.createLinearGradient(x - wide, 0, x + wide, 0); q.addColorStop(0, 'rgba(255,255,240,0)'); q.addColorStop(.5, 'rgba(255,253,236,.80)'); q.addColorStop(1, 'rgba(255,255,240,0)'); g.fillStyle = q; g.fillRect(x - wide, cy - H - 12, wide * 2, H * 2 + 24); }
      if (b.hit > .02 && !b.still) { g.globalAlpha = b.hit * .35; g.fillStyle = '#fff'; g.fillRect(T.x0, cy - H - 12, x1 - T.x0, H * 2 + 24); g.globalAlpha = 1; } g.restore();
      // the ribs of the lens: closer together toward the middle, light on one side and dark on the other
      for (let i = 1; i < 34; i++) { const v = i / 34, x = T.at(v), y = T.mid(x), r = T.r(x) - 1, bend = (v - .5) * 9; for (const [o, col, w] of [[1.2, 'rgba(70,20,40,.42)', 1.6], [0, 'rgba(255,255,255,.34)', 1.3]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x + o, y - r); g.quadraticCurveTo(x + bend + o, y, x + o, y + r); g.stroke(); } }
      g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; for (const [a, z] of [[.05, .30], [.32, .35], [.70, .95]]) { g.beginPath(); for (let i = 0; i <= 14; i++) { const x = T.at(a + (z - a) * i / 14); g.lineTo(x, T.mid(x) - T.r(x) * .58); } g.stroke(); }
      // the ends: a piece of his tower, brass on both sides
      for (const [x, s] of [[T.x0 + 8, 1], [T.x1 - 8, -1]]) { const y = T.mid(Math.max(T.x0 + 1, Math.min(T.x1 - 1, x))), r = H + 7, box = (a, w, f, m = 0) => { g.fillStyle = f; g.beginPath(); g.roundRect(x + s * a - w / 2, y - r - m, w, r * 2 + m * 2, 4); g.fill(); }; box(0, 35, C.ink, 2.5); box(-9, 12, ramp(y - r, y + r, C.wall)); box(2, 11, ramp(y - r, y + r, C.teal)); box(11, 8, ramp(y - r, y + r, C.brass), 1); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 13, y - r + 2.6); g.lineTo(x + 13, y - r + 2.6); g.stroke(); g.fillStyle = C.ink; g.fillRect(x + s * -4 - .7, y - r, 1.4, r * 2); }
    },
  },
  // THE TOLLKEEPER: sea water in a ship's brass gauge. It runs out of the glass as he loses health, and drips where it was a moment ago
  toll: {
    id: 'toll', name: 'Ship\'s Gauge',
    colors: { ink: '#06121c', rim: '#c9f4ee', glass: 'rgba(5,24,38,.88)', foam: '#eafff8', deep: '#04323f', water: ['#7fe6d4', '#1f9c9c', '#0a4a5e'], lost: '#ffe3a0', brass: ['#fff0b8', '#dca550', '#8a5626', '#4a2a16'] },
    draw(g, b) {
      const { T, C } = b, H = T.half, cy = T.mid(T.x), metal = (y0, y1) => { const q = g.createLinearGradient(0, y0, 0, y1); C.brass.forEach((c, i) => q.addColorStop([0, .3, .72, 1][i], c)); return q; };
      // the brass bed the glass lies in
      path(g, T); g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = 15; g.stroke(); g.strokeStyle = metal(cy - H - 5, cy + H + 5); g.lineWidth = 9.5; g.stroke(); path(g, T, 0, 1, -.5); g.strokeStyle = C.brass[3]; g.lineWidth = 2; g.stroke(); path(g, T); g.fillStyle = C.glass; g.fill();
      water(g, T, b.hp, C, { t: b.t * .8, wave: 1.7 + b.hit * 4 + (b.phase - 1) * .5, lag: b.lag, still: b.still });
      // what the last hits let out: drops that run down the inside and off the tube
      g.save(); for (const c of b.cuts) { if (c.age > 1.3) continue; const n = Math.min(7, 2 + Math.floor((c.to - c.from) * 160)); for (let i = 0; i < n; i++) { const u = c.age * 1.1 - i * .07; if (u <= 0 || u > .9) continue; const x = T.at(c.from + (c.to - c.from) * ((i * .618) % 1)), y = T.mid(x) - H * .4 + 46 * u * u; g.globalAlpha = 1 - u; g.fillStyle = C.water[0]; g.beginPath(); g.ellipse(x, y, 2.1, 2.6 + 5 * u, 0, 0, 7); g.fill(); g.fillStyle = C.foam; g.beginPath(); g.arc(x - .7, y - 1, .9, 0, 7); g.fill(); } } g.restore();
      // the glass: a long light on top, and the marks of a gauge cut into its lower edge
      g.lineCap = 'round'; const line = (a, z, k, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 16; i++) { const v = T.at(a + (z - a) * i / 16); g.lineTo(v, T.mid(v) + T.r(v) * k); } g.stroke(); }; line(.05, .30, -.58, 2, 'rgba(255,255,255,.55)'); line(.32, .35, -.58, 2, 'rgba(255,255,255,.5)'); line(.70, .95, -.6, 1.6, 'rgba(255,255,255,.28)');
      g.strokeStyle = 'rgba(255,236,180,.62)'; g.lineWidth = 1.5; for (let i = 1; i < 40; i++) { const x = T.at(i / 40), y = T.mid(x) + T.r(x) - 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - (i % 5 ? 3 : 6)); g.stroke(); }
      // brass collars with bolts at both ends, two clamps near the ends (never where they could be taken for a phase mark)
      const collar = (x, w, r) => { const y = T.mid(Math.max(T.x0 + 1, Math.min(T.x1 - 1, x))); g.fillStyle = C.ink; g.beginPath(); g.roundRect(x - w / 2 - 2.5, y - r - 2.5, w + 5, r * 2 + 5, 6); g.fill(); g.fillStyle = metal(y - r, y + r); g.beginPath(); g.roundRect(x - w / 2, y - r, w, r * 2, 4); g.fill(); g.strokeStyle = 'rgba(255,248,214,.75)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - w / 2 + 3, y - r + 2.6); g.lineTo(x + w / 2 - 3, y - r + 2.6); g.stroke(); return y; };
      for (const x of [T.x0 + 9, T.x1 - 9]) { const y = collar(x, 26, H + 7); for (const s of [-1, 1]) { g.fillStyle = C.brass[3]; g.beginPath(); g.arc(x, y + s * (H - 3), 3.6, 0, 7); g.fill(); g.fillStyle = C.brass[0]; g.beginPath(); g.arc(x - .8, y + s * (H - 3) - .8, 2, 0, 7); g.fill(); } g.strokeStyle = C.brass[3]; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 4.6, 0, 7); g.stroke(); }
      for (const u of [.075, .925]) collar(T.at(u), 8, H + 4.5);
    },
  },
  // THE UNFINISHED: a bar of glowing metal in an anvil bed. What he loses goes from yellow to red and cools to black iron, from the right
  forge: {
    id: 'forge', name: 'Hot Metal',
    colors: { ink: '#0b0616', bed: ['#8d8ac2', '#4a4576', '#28233f', '#15101f'], hot: ['#fff6c8', '#ffc24a', '#ff7a12', '#c22c08'], cold: ['#4d4866', '#2a2540', '#171226', '#0d0a18'], crack: '#ff6a14', brass: ['#ffe2a0', '#cc8638', '#6d3a1c'], lost: '#ffe9a0' },
    draw(g, b) {
      const { T, C } = b, H = T.half, cy = T.mid(T.x), M = b.mem, ramp = (y0, y1, c, at) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => q.addColorStop(at ? at[i] : i / (c.length - 1), v)); return q; }, end = T.at(b.hp), t = b.still ? 0 : b.t;
      if (!M.dents) { let a = 9; const R = () => (a = (a * 16807) % 2147483647) / 2147483647; M.dents = Array.from({ length: 70 }, () => [R(), R() * 2 - 1, 3 + R() * 8, 1.6 + R() * 3, R()]); M.cr = Array.from({ length: 26 }, () => { const l = [[0, -13]]; for (let i = 1; i < 5; i++) l.push([l[i - 1][0] + (R() - .5) * 15, -13 + 26 * i / 4]); return [R(), l, R()]; }); M.sp = []; }
      // the bed: worn steel, riveted, with a glow from inside
      path(g, T); g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = 19; g.stroke(); g.strokeStyle = ramp(cy - H - 9, cy + H + 9, C.bed); g.lineWidth = 14; g.stroke(); path(g, T, 0, 1, -.8); g.strokeStyle = C.bed[3]; g.lineWidth = 2.6; g.stroke();
      for (let i = 1; i < 20; i++) { const x = T.at(i / 20); for (const s of [-1, 1]) { const y = T.mid(x) + s * (H + 4.2); g.fillStyle = C.ink; g.beginPath(); g.arc(x, y, 2.3, 0, 7); g.fill(); g.fillStyle = C.brass[i % 2 ? 0 : 1]; g.beginPath(); g.arc(x - .4, y - .5, 1.3, 0, 7); g.fill(); } }
      // black iron everywhere, with its hammer marks
      g.save(); path(g, T, 0, 1, .8); g.clip(); g.fillStyle = ramp(cy - H, cy + H, C.cold); g.fillRect(T.x0 - 5, 0, T.len + 10, 60);
      for (const [u, v, w, h, k] of M.dents) { const x = T.at(u), y = T.mid(x) + v * H * .8; g.globalAlpha = .5; g.fillStyle = C.cold[3]; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); g.globalAlpha = .35; g.strokeStyle = C.cold[0]; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y + 1, w * .9, h * .8, 0, .2, 2.8); g.stroke(); } g.globalAlpha = 1;
      // what was lost just now still glows in its cracks, and cools
      for (const c of b.cuts) { const k = Math.max(0, 1 - c.age / 2.6), a = T.at(c.from), z = T.at(c.to), l = Math.min(a, z), r = Math.max(a, z); g.save(); g.beginPath(); g.rect(l, 0, r - l, 60); g.clip(); g.globalAlpha = k * k * .85; g.fillStyle = ramp(cy - H, cy + H, k > .6 ? [C.hot[1], C.hot[2], C.hot[3]] : [C.hot[2], C.hot[3], '#5a1210']); g.fillRect(l, 0, r - l, 60); g.restore(); } g.globalAlpha = 1;
      if (b.lag > b.hp + .001) { const a = T.at(b.lag); g.globalAlpha = .55; g.fillStyle = C.lost; g.fillRect(end, cy - H - 6, a - end, H * 2 + 12); g.globalAlpha = 1; }
      // the hot metal: light runs through it, a skin of slag swims on it, brighter in every phase
      if (b.hp > .002) { g.save(); g.beginPath(); g.moveTo(T.x0 - 6, 0); for (let i = 0; i <= 8; i++) g.lineTo(end + 3.4 * Math.sin(i * 1.9 + t * 1.3) - (i % 2) * 2.5, i * 7.5); g.lineTo(T.x0 - 6, 60); g.closePath(); g.clip(); g.fillStyle = ramp(cy - H, cy + H, C.hot, [0, .26, .68, 1]); g.fillRect(T.x0 - 6, 0, end - T.x0 + 12, 60);
        for (let i = 0; i < 15; i++) { const u = (i / 15 + t * .012 * (1 + i % 3)) % 1, x = T.at(u), y = T.mid(x) + Math.sin(i * 2.4 + t * .8) * H * .62, w = 26 + (i % 4) * 13; g.globalAlpha = .34 - .07 * b.phase; g.fillStyle = C.hot[3]; g.beginPath(); g.ellipse(x, y, w, 2.2 + (i % 3), .04 * Math.sin(i), 0, 7); g.fill(); g.globalAlpha = .55; g.fillStyle = C.hot[0]; g.beginPath(); g.ellipse(x + 12, y - 3, w * .6, 1.1, 0, 0, 7); g.fill(); }
        g.globalAlpha = 1; const e = g.createLinearGradient(end - 46, 0, end + 4, 0); e.addColorStop(0, 'rgba(120,16,6,0)'); e.addColorStop(.75, 'rgba(150,22,8,.55)'); e.addColorStop(1, 'rgba(60,10,12,.9)'); g.fillStyle = e; g.fillRect(end - 46, 0, 54, 60); g.restore(); }
      g.lineCap = 'round'; for (const [u, l, k] of M.cr) { const x = T.at(u), hot = u > b.hp && u < b.hp + .11 + .05 * k; if (!hot) continue; g.globalAlpha = Math.max(0, 1 - (u - b.hp) / (.11 + .05 * k)) * (.7 + .3 * Math.sin(t * 5 + k * 9)); g.strokeStyle = C.crack; g.lineWidth = 1.8; g.beginPath(); l.forEach(([a, y], i) => g[i ? 'lineTo' : 'moveTo'](x + a, T.mid(x) + y)); g.stroke(); } g.globalAlpha = 1; g.restore();
      // sparks where a blow took something
      if (!b.still) for (const c of b.cuts) { if (c.age > .7) continue; const m = Math.min(9, 3 + Math.floor((c.to - c.from) * 160)); for (let i = 0; i < m; i++) { const u = c.age, x = T.at(c.from) + ((i * 37) % 11 - 4) * 9 * u, y = cy - 40 * u * ((i * 17) % 7) / 6 + 70 * u * u; g.globalAlpha = 1 - u / .7; g.fillStyle = C.hot[i % 3]; g.beginPath(); g.arc(x, y, 2.4 * (1 - u), 0, 7); g.fill(); } } g.globalAlpha = 1;
      g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 1.7; g.beginPath(); for (let i = 0; i <= 20; i++) { const x = T.at(.06 + .3 * i / 20); g.lineTo(x, T.mid(x) - T.r(x) * .62); } g.stroke();
      // right: a steel cap. Left: the grate of his furnace, brighter with every phase
      const cap = (x, w, r) => { const y = T.mid(Math.max(T.x0 + 1, Math.min(T.x1 - 1, x))); g.fillStyle = C.ink; g.beginPath(); g.moveTo(x - w - 3, y - r + 5); g.lineTo(x - w + 5, y - r - 3); g.lineTo(x + w - 5, y - r - 3); g.lineTo(x + w + 3, y - r + 5); g.lineTo(x + w + 3, y + r - 5); g.lineTo(x + w - 5, y + r + 3); g.lineTo(x - w + 5, y + r + 3); g.lineTo(x - w - 3, y + r - 5); g.closePath(); g.fill(); g.fillStyle = ramp(y - r, y + r, C.bed); g.beginPath(); g.moveTo(x - w, y - r + 6); g.lineTo(x - w + 6, y - r); g.lineTo(x + w - 6, y - r); g.lineTo(x + w, y - r + 6); g.lineTo(x + w, y + r - 6); g.lineTo(x + w - 6, y + r); g.lineTo(x - w + 6, y + r); g.lineTo(x - w, y + r - 6); g.closePath(); g.fill(); return y; };
      { const x = T.x1 - 6, y = cap(x, 12, H + 6); g.fillStyle = C.ink; g.beginPath(); g.arc(x, y, 5.6, 0, 7); g.fill(); g.fillStyle = C.brass[1]; g.beginPath(); g.arc(x, y, 4.2, 0, 7); g.fill(); g.fillStyle = C.brass[0]; g.beginPath(); g.arc(x - 1.2, y - 1.3, 1.8, 0, 7); g.fill(); }
      const x = T.x0 + 12, y = Math.min(26, cap(x, 21, 20)), lit = Math.min(1, .45 + .18 * b.phase + (b.still ? 0 : .08 * Math.sin(b.t * (3 + b.phase))) + .3 * b.hit), w = 14, h = 14; g.save(); g.beginPath(); g.moveTo(x - w, y + h); g.lineTo(x - w, y - 4); g.quadraticCurveTo(x - w, y - h, x, y - h - 1); g.quadraticCurveTo(x + w, y - h, x + w, y - 4); g.lineTo(x + w, y + h); g.closePath(); g.fillStyle = C.ink; g.strokeStyle = C.ink; g.lineWidth = 4; g.stroke(); g.fill(); g.clip(); const q = g.createRadialGradient(x, y + 6, 1, x, y + 2, 20); q.addColorStop(0, C.hot[0]); q.addColorStop(.35, C.hot[1]); q.addColorStop(.7, C.hot[2]); q.addColorStop(1, '#5a1210'); g.globalAlpha = lit; g.fillStyle = q; g.fillRect(x - 16, y - 18, 32, 36); g.globalAlpha = 1; g.strokeStyle = C.bed[2]; g.lineWidth = 3.6; for (const d of [-9, -3, 3, 9]) { g.beginPath(); g.moveTo(x + d, y - 18); g.lineTo(x + d, y + 18); g.stroke(); } g.strokeStyle = C.bed[0]; g.lineWidth = .9; for (const d of [-10, -4, 2, 8]) { g.beginPath(); g.moveTo(x + d, y - 18); g.lineTo(x + d, y + 18); g.stroke(); } g.restore();
    },
  },
};
// enemy type (js/data/enemies.js) -> skin id. Not listed = the normal one. A boss that borrows another enemy's type (the world
// bosses) names its skin itself: `bar: '<id>'` in its def.
export const BAR_OF = {
  hush: 'hush', tollkeeper: 'toll', vesperlock: 'vesper',
  captain: 'voyage',
  iceTroll: 'pelt',
  emberTyrant: 'furnace',
};
BAR_OF.unfinished = 'forge';
BAR_OF.lighthouseCrab = 'beacon';
export const barFor = foe => BOSS_BARS[foe.def?.bar || BAR_OF[foe.type]] || BOSS_BARS.tide;
