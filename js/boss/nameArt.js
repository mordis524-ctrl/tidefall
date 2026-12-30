// THE BOSS'S NAME, in lettering of his own, painted on a canvas over the picture.
//   brass  the Captain: brass letters that fill with sea water from the bottom, then drip
//   ice    the Frost Troll: letters carved from ice that split once
//   glass  Vesperlock: stained glass in brass, one piece after another lights up; the O is his lock, and it opens like an eye
//   bell   the Tollkeeper: cast bronze gone green with age; the bell in it is struck, the letters ring, and its crack lights up
//   hush   The Hush: letters of black ice that are simply there, without a sound; frost grows up them, and one crack of light runs through
//   forged The Unfinished: the heat runs from the left and finishes one letter after the other. It doesn't get to the end
//   beacon the Lighthouse Crab: whitewashed letters with a sea green band, chipped to the brick; the I is his lighthouse, and its lamp lights them
//   dusk   Orren: an evening sky inside the letters. The O is his dial: its hands run round to midnight, and then it gets dark from the right
//   iron   the Forge Tyrant: black iron that heats to white, then cools to orange
// Letters: js/data/bossNameLetters.js. Colors: NAME_LOOK in js/data/bossEntrances.js.
//   const name = createNameArt();  name.show('captain');  name.update(dt);  name.hide()
import { NAME_LETTERS } from '../data/bossNameLetters.js';
import { NAME_LOOK } from '../data/bossEntrances.js';
import { graphics } from '../graphics/preferences.js';

const W = 1500, H = 420, BIG = 1.4, SMALL = .42, sat = x => Math.max(0, Math.min(1, x)), ease = x => 1 - (1 - sat(x)) ** 3, smooth = x => (x = sat(x)) * x * (3 - 2 * x);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function createNameArt() {
  const cv = document.createElement('canvas'); cv.id = 'bossName'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
  const g = cv.getContext('2d'); let n = null, k = 1, kept = null, keep = false;
  const layer = draw => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const q = c.getContext('2d'); q.scale(k, k); draw(q); return c; };

  // where every letter stands: the first word small above, the rest big on one line
  function lay(id) {
    const { words } = NAME_LETTERS[id], L = NAME_LOOK[id], out = [], gap = 42, big = words.slice(1), wide = big.reduce((a, w) => a + w.w, 0) + gap * (big.length - 1), s = Math.min(BIG * L.size, (W - 150) / wide), base = 268;
    let x = (W - wide * s) / 2; const x0 = x;
    for (const w of big) { for (const l of w.letters) out.push({ p: new Path2D(l.d), x: x + l.x * s, y: base, s, w: l.w * s, big: true }); x += (w.w + gap) * s; }
    const f = words[0], fw = f.w * SMALL; let fx = (W - fw) / 2;
    for (const l of f.letters) out.push({ p: new Path2D(l.d), x: fx + l.x * SMALL, y: base - 100 * s - 34, s: SMALL, w: l.w * SMALL, big: false });
    return { letters: out, x0, x1: W - x0, top: base - 104 * s, base, s, small: { y: base - 100 * s - 34 - 21, x0: fx, x1: fx + fw } };
  }
  const each = (q, f, which = () => true) => { for (const l of n.L.letters) if (which(l)) { q.save(); q.translate(l.x, l.y); q.scale(l.s, l.s); f(l.p, l); q.restore(); } };
  const ramp = (q, a, b, c) => { const r = q.createLinearGradient(0, a, 0, b); c.forEach((v, i) => r.addColorStop(i / (c.length - 1), v)); return r; };
  // light from above on a solid letter: a bright upper edge and a dark lower one, both inside the shape
  function bevel(q, p, light, dark, w) {
    q.save(); q.clip(p); q.lineJoin = 'round';
    q.save(); q.translate(-w * .45, -w * .6); q.strokeStyle = dark; q.lineWidth = w * 1.9; q.globalAlpha = .85; q.stroke(p); q.restore();
    q.save(); q.translate(w * .4, w * .55); q.strokeStyle = light; q.lineWidth = w * 1.5; q.globalAlpha = .95; q.stroke(p); q.restore();
    q.restore();
  }
  const T = () => -104, B = 4;   // top and foot of a letter, in letter units

  const STYLES = {
    brass(C) {
      const fat = (q, p) => { q.strokeStyle = q.fillStyle; q.lineWidth = C.fat; q.lineJoin = 'round'; q.stroke(p); };   // heavier strokes than the baked letters
      const metal = layer(q => each(q, p => { q.fillStyle = ramp(q, T(), B, [C.metal[0], C.metal[1], C.metal[1], C.metal[2]]); fat(q, p); q.fill(p); bevel(q, p, C.edge, C.dark, 3.2); }));
      const wet = layer(q => each(q, (p, l) => { q.fillStyle = ramp(q, T(), B, C.water); fat(q, p); q.fill(p); bevel(q, p, C.foam, C.water[2], 2.6); }, l => l.big));
      const { top, base, x0, x1 } = n.L, drops = Array.from({ length: 15 }, (_, i) => ({ x: x0 + (x1 - x0) * (i + .2 + rnd() * .6) / 15, at: .55 + rnd() * .7, v: 60 + rnd() * 50, r: 4 + rnd() * 4 }));
      return t => {
        g.drawImage(metal, 0, 0, W, H);
        // the water: rises over .9 s and stops at two thirds, with a living edge
        const level = base + 6 - (base - top) * .56 * ease((t - .18) / 1.1), wave = 7 * (1 - sat((t - .9) / 1.4)) + 2;
        g.save(); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 14) g.lineTo(x, level + Math.sin(x * .021 + t * 7) * wave + Math.sin(x * .047 - t * 5) * wave * .5); g.lineTo(W, H); g.closePath(); g.clip(); g.drawImage(wet, 0, 0, W, H); g.restore();
        g.save(); g.globalCompositeOperation = 'source-atop'; g.strokeStyle = C.foam; g.lineWidth = 5; g.globalAlpha = .9 * sat((t - .15) * 5); g.beginPath(); for (let x = 0; x <= W; x += 14) g.lineTo(x, level + Math.sin(x * .021 + t * 7) * wave + Math.sin(x * .047 - t * 5) * wave * .5); g.stroke(); g.restore();
        // then it drips off the feet of the letters
        for (const d of drops) { const u = t - d.at; if (u <= 0) continue; const y = base + 6 + d.v * u * u * 1.5, a = sat(1.4 - u); g.globalAlpha = a; g.fillStyle = C.water[1]; g.beginPath(); g.ellipse(d.x, y, d.r * .72, d.r * (1 + u * .8), 0, 0, 7); g.fill(); g.fillStyle = C.foam; g.beginPath(); g.arc(d.x - d.r * .2, y - d.r * .3, d.r * .28, 0, 7); g.fill(); g.globalAlpha = 1; }
      };
    },
    ice(C) {
      const { top, base, x0, x1 } = n.L, mid = (x0 + x1) / 2 + 40;
      // the crack that splits the name: a jagged line from top to foot
      const jag = []; for (let i = 0; i <= 7; i++) jag.push([mid + 74 - 148 * i / 7 + (i % 2 ? 26 : -26) * (.6 + rnd() * .5), top - 40 + (base - top + 80) * i / 7]);
      jag.unshift([jag[0][0], -90]); jag.push([jag.at(-1)[0], H + 90]);
      const inkOf = (q, p, l) => { q.lineJoin = 'round'; q.strokeStyle = q.fillStyle = C.ink; q.lineWidth = 15 / l.s; q.stroke(p); q.save(); q.translate(0, 7 / l.s); q.stroke(p); q.restore(); q.fill(p); };
      const dark = layer(q => each(q, (p, l) => inkOf(q, p, l), l => l.big));   // shows in the open crack
      const paint = which => layer(q => { if (which) each(q, (p, l) => inkOf(q, p, l), l => l.big); each(q, (p, l) => {
        q.fillStyle = ramp(q, T(), B, C.ice); q.fill(p); q.save(); q.clip(p);
        for (let i = 0; i < 9; i++) { const a = rnd() * 100, y = -rnd() * 105, r = 22 + rnd() * 40; q.globalAlpha = .16 + rnd() * .3; q.fillStyle = rnd() < .5 ? C.facet : C.dark; q.beginPath(); q.moveTo(a, y); q.lineTo(a + r, y + r * (rnd() - .3)); q.lineTo(a + r * (rnd() - .4), y + r); q.closePath(); q.fill(); }
        q.restore(); bevel(q, p, '#ffffff', C.dark, 2.8);
      }, l => l.big === which); }), body = paint(true), small = paint(false);   // the outline breaks together with its letter
      const half = side => { g.beginPath(); jag.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.lineTo(side < 0 ? -80 : W + 80, H + 80); g.lineTo(side < 0 ? -80 : W + 80, -80); g.closePath(); };
      // a few big chips, each cut from three planes: light, middle, dark
      const chips = Array.from({ length: 9 }, (_, i) => ({ i: 1.2 + i * .72, vx: (i % 2 ? 1 : -1) * (70 + rnd() * 150), vy: -110 - rnd() * 150, r: 13 + (i * 5 % 9) * 1.7, a: rnd() * 6, w: (rnd() - .5) * 5, p: Array.from({ length: 5 }, (_, j) => { const q = j / 5 * 6.283 + rnd() * .5, k = .7 + rnd() * .5; return [Math.cos(q) * k, Math.sin(q) * k]; }) }));
      const chip = c => { const { p, r: z } = c, path = l => { g.beginPath(); l.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * z, y * z)); g.closePath(); }, m = [.12, -.1]; g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = 7; path(p); g.stroke();
        p.forEach((v, i) => { path([m, v, p[(i + 1) % 5]]); g.fillStyle = g.strokeStyle = [C.ice[1], C.ice[2], C.dark, C.ice[2], C.ice[0]][i]; g.lineWidth = .8; g.fill(); g.stroke(); }); };
      return t => {
        const u = t - .62, gap = u > 0 ? 9 * ease(u / .16) : 0;
        if (gap) { g.save(); g.beginPath(); jag.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x - gap - 2, y)); [...jag].reverse().forEach(([x, y]) => g.lineTo(x + gap + 2, y)); g.clip(); g.drawImage(dark, 0, 0, W, H); g.restore(); }
        g.drawImage(small, 0, 0, W, H); for (const s of [-1, 1]) { g.save(); g.translate(s * gap, s * gap * .45); if (gap) { g.translate(W / 2, base); g.rotate(s * -.006 * ease(u / .16)); g.translate(-W / 2, -base); } half(s); g.clip(); g.drawImage(body, 0, 0, W, H); g.restore(); }
        if (u > 0) for (const c of chips) { const j = jag[Math.floor(c.i)], a = sat((1.15 - u) * 4); if (a <= 0) continue; g.save(); g.globalAlpha = a; g.translate(j[0] + c.vx * u, j[1] + c.vy * u + 480 * u * u); g.rotate(c.a + c.w * u); chip(c); g.restore(); }
      };
    },
    dusk(C) {
      const fat = (q, p) => { q.strokeStyle = q.fillStyle; q.lineWidth = C.fat; q.lineJoin = 'round'; q.stroke(p); }, O = n.L.letters.find(l => l.big), ox = O.x + 52 * O.s, oy = O.y - 50 * O.s, r = 38 * O.s, { top, base, x0, x1 } = n.L;
      const paint = night => layer(q => each(q, (p, l) => { q.fillStyle = ramp(q, T(), B, !l.big ? C.rim : l === O ? [C.rim[0], C.rim[1], C.rim[2]] : night ? [C.sky[4], C.sky[3], C.sky[3], C.sky[2], C.sky[1]] : [C.sky[3], C.sky[2], C.sky[1], C.sky[0]]); fat(q, p); q.fill(p); bevel(q, p, l === O || !l.big ? C.edge : night ? '#b9a0ff' : C.edge, C.dark, l.big ? 3 : 2.4); }));
      const day = paint(false), night = paint(true), stars = Array.from({ length: 26 }, () => [x0 + (x1 - x0) * rnd(), top + (base - top) * (.08 + .6 * rnd()), 1.4 + rnd() * 2.2, rnd() * 6]), larks = Array.from({ length: 9 }, (_, i) => ({ at: .5 + i * .11, y: -30 - rnd() * 90, v: 260 + rnd() * 120, s: 9 + rnd() * 6 }));
      return t => {
        g.drawImage(day, 0, 0, W, H);
        // it gets dark: from the right, along a soft slanted edge, while the hands run to twelve
        const go = smooth((t - .25) / 1.5), edge = x1 + 120 - (x1 - x0 + 260 - O.w) * go; g.save(); g.beginPath(); g.moveTo(edge + 60, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(edge - 60, H); g.closePath(); g.clip(); g.drawImage(night, 0, 0, W, H); g.restore();
        g.save(); g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(edge - 40, 0, edge + 50, 14); q.addColorStop(0, 'rgba(255,240,190,0)'); q.addColorStop(.5, `rgba(255,240,190,${(.9 * sat(3 - t * 1.6)).toFixed(2)})`); q.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = q; g.fillRect(edge - 100, 0, 200, H); for (const [x, y, s, p] of stars) { if (x < edge) continue; g.globalAlpha = .5 + .5 * Math.sin(t * 4 + p); g.fillStyle = '#fff6df'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); } g.restore();
        // THE NEW ORREN: the O is a birdcage with a small sun in it. It gets light in there while the rest gets dark
        if (C.cage) {
          const R = r * 1.46, up = smooth((t - .15) / 1.3), hit = sat(1 - (t - 1.62) / .6) * (t > 1.62 ? 1 : 0), line = (w, col) => { g.lineWidth = w; g.strokeStyle = col; g.stroke(); }; g.save(); g.translate(ox, oy); g.lineCap = 'round';
          g.beginPath(); g.arc(0, -R * 1.06, R * .13, 0, 7); line(R * .15, C.ink); g.fillStyle = C.ink; g.beginPath(); g.arc(0, 0, R * 1.03, 0, 7); g.fill(); g.beginPath(); g.arc(0, -R * 1.06, R * .13, 0, 7); line(R * .07, C.rim[1]);
          g.save(); g.beginPath(); g.arc(0, 0, R * .86, 0, 7); g.clip(); const sky = g.createLinearGradient(0, -R, 0, R); sky.addColorStop(0, '#0d1c5c'); sky.addColorStop(1, '#241a56'); g.fillStyle = sky; g.fillRect(-R, -R, R * 2, R * 2); g.globalAlpha = up; const day = g.createLinearGradient(0, -R * .9, 0, R * .8); day.addColorStop(0, '#2f6fe0'); day.addColorStop(.42, '#8fb4ff'); day.addColorStop(.62, '#ffb27a'); day.addColorStop(1, '#ffdf9a'); g.fillStyle = day; g.fillRect(-R, -R, R * 2, R * 2);
          const sy = R * (.55 - .45 * up), h = g.createRadialGradient(0, sy, 0, 0, sy, R * .95); h.addColorStop(0, 'rgba(255,250,225,1)'); h.addColorStop(.26, 'rgba(255,226,140,1)'); h.addColorStop(.31, 'rgba(255,186,90,.75)'); h.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = h; g.fillRect(-R, -R, R * 2, R * 2); g.globalAlpha = .9 * up; g.fillStyle = '#fff0dc'; for (const [x, y, q] of [[-.62, .66, .30], [-.25, .78, .34], [.2, .74, .32], [.62, .68, .30]]) { g.beginPath(); g.arc(x * R, y * R, q * R, 0, 7); g.fill(); } g.restore();
          for (const k of [-.62, -.24, .24, .62]) { g.beginPath(); g.moveTo(k * R * .35, -R * .88); g.quadraticCurveTo(k * R * 1.42, 0, k * R * .8, R * .84); line(R * .135, C.ink); line(R * .065, C.rim[1]); } g.beginPath(); g.moveTo(-R * .80, R * .32); g.lineTo(R * .80, R * .32); line(R * .135, C.ink); line(R * .065, C.rim[0]);
          g.beginPath(); g.arc(0, 0, R * .90, 0, 7); line(R * .15, C.rim[2]); line(R * .10, C.rim[1]); g.beginPath(); g.arc(0, 0, R * .925, 0, 7); line(R * .025, C.rim[0]);
          if (hit) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = hit * .8; const z = g.createRadialGradient(0, 0, 0, 0, 0, r * 2.6); z.addColorStop(0, 'rgba(255,200,110,.9)'); z.addColorStop(1, 'rgba(255,130,60,0)'); g.fillStyle = z; g.fillRect(-r * 3, -r * 3, r * 6, r * 6); } g.restore();
        } else {
        // the dial and its two hands
        g.save(); g.translate(ox, oy); g.fillStyle = C.ink; g.beginPath(); g.arc(0, 0, r * 1.03, 0, 7); g.fill(); const f = g.createRadialGradient(-r * .2, -r * .3, r * .1, 0, 0, r); f.addColorStop(0, '#fffdf2'); f.addColorStop(.7, C.face); f.addColorStop(1, '#e0a878'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, r * .93, 0, 7); g.fill();
        g.strokeStyle = C.hand; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.lineWidth = i % 3 ? 3 : 6; g.beginPath(); g.moveTo(0, -r * .82); g.lineTo(0, -r * (i % 3 ? .72 : .64)); g.stroke(); g.restore(); }
        const run = 1 - (1 - sat((t - .1) / 1.55)) ** 2.2, hand = (a, len, w) => { g.save(); g.rotate(a); g.fillStyle = C.hand; g.beginPath(); g.moveTo(-w * .5, r * .12); g.lineTo(-w * .34, -len * .55); g.lineTo(-w * 1.1, -len * .66); g.lineTo(0, -len); g.lineTo(w * 1.1, -len * .66); g.lineTo(w * .34, -len * .55); g.lineTo(w * .5, r * .12); g.closePath(); g.fill(); g.restore(); };
        hand(Math.PI * 2 * (3 + (run - 1) * 3.4), r * .78, 8); hand(Math.PI * 2 * (run - 1) * .283, r * .54, 11); g.fillStyle = C.rim[1]; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill();
        const hit = sat(1 - (t - 1.62) / .5) * (t > 1.62 ? 1 : 0); if (hit) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = hit * .8; const z = g.createRadialGradient(0, 0, 0, 0, 0, r * 2.4); z.addColorStop(0, 'rgba(255,190,90,.9)'); z.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = z; g.fillRect(-r * 3, -r * 3, r * 6, r * 6); } g.restore();
        }
        // a few larks leave the name
        for (const b of larks) { const v = t - b.at; if (v <= 0 || v > 2.2) continue; const x = x0 + 120 + b.v * v, y = base - 60 + b.y - 46 * v * v * .6, w = b.s, fl = Math.sin(v * 22 + b.at * 9) * w * .8; g.globalAlpha = sat(v * 5) * sat((2.2 - v) * 2); g.strokeStyle = C.ink; g.lineCap = g.lineJoin = 'round'; for (const [c, lw] of [[C.ink, 9], [C.lark, 4.5]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x - w * 1.3, y - fl); g.quadraticCurveTo(x - w * .5, y - fl * .3 - 3, x, y); g.quadraticCurveTo(x + w * .5, y - fl * .3 - 3, x + w * 1.3, y - fl); g.stroke(); } } g.globalAlpha = 1;
      };
    },
    glass(C) {
      const fat = (q, p) => { q.strokeStyle = q.fillStyle; q.lineWidth = C.fat; q.lineJoin = 'round'; q.stroke(p); }, cut = { p: null };
      // every big letter is cut into slanted pieces, each its own glass
      const lines = n.L.letters.map(() => Array.from({ length: 3 }, (_, i) => [-18 - i * 30 + (rnd() - .5) * 16, (rnd() - .5) * 34]));
      const panes = bright => layer(q => n.L.letters.forEach((l, li) => { if (!l.big) return; q.save(); q.translate(l.x, l.y); q.scale(l.s, l.s); q.save(); q.clip(l.p); const w = l.w / l.s + 20;
        for (let i = 3; i >= 0; i--) { const y = i < 3 ? lines[li][i] : [20, 0]; const col = C.glass[(li * 3 + i * 2 + (li % 3)) % C.glass.length]; const z = i === 0 ? null : lines[li][i - 1]; q.fillStyle = col; q.beginPath(); const lo = i === 0 ? [12, 0] : z, hi = i < 3 ? lines[li][i] : [-125, 0]; q.moveTo(-10, lo[0] - lo[1] / 2); q.lineTo(w, lo[0] + lo[1] / 2); q.lineTo(w, hi[0] + hi[1] / 2); q.lineTo(-10, hi[0] - hi[1] / 2); q.closePath(); q.fill(); const g2 = q.createLinearGradient(0, hi[0], w * .4, lo[0]); g2.addColorStop(0, bright ? 'rgba(255,255,255,.62)' : 'rgba(255,255,255,.10)'); g2.addColorStop(.55, 'rgba(255,255,255,0)'); g2.addColorStop(1, 'rgba(20,0,40,.35)'); q.fillStyle = g2; q.fill(); if (!bright) { q.fillStyle = 'rgba(18,4,40,.58)'; q.fill(); } }
        q.strokeStyle = C.lead; q.lineWidth = 3.4; for (const [y, d] of lines[li]) { q.beginPath(); q.moveTo(-10, y - d / 2); q.lineTo(w, y + d / 2); q.stroke(); } q.restore();
        q.lineJoin = 'round'; q.save(); q.clip(l.p); q.strokeStyle = C.dark; q.lineWidth = 13; q.stroke(l.p); q.strokeStyle = ramp(q, T(), B, C.brass); q.lineWidth = 9.5; q.stroke(l.p); q.strokeStyle = C.edge; q.lineWidth = 2.4; q.globalAlpha = .8; q.stroke(l.p); q.restore(); q.restore(); }));
      const small = layer(q => each(q, p => { q.fillStyle = ramp(q, T(), B, C.brass); fat(q, p); q.fill(p); bevel(q, p, C.edge, C.dark, 3); }, l => !l.big));
      const off = panes(false), on = panes(true), O = n.L.letters.filter(l => l.big)[7], ox = O.x + 50 * O.s, oy = O.y - 50 * O.s, r = 30 * O.s, big = n.L.letters.filter(l => l.big);
      return t => {
        g.drawImage(small, 0, 0, W, H); g.drawImage(off, 0, 0, W, H);
        // the light starts in the lock and runs out to both ends
        const reach = 80 + 1500 * smooth((t - .32) / .75); g.save(); g.beginPath(); g.ellipse(ox, oy, reach, reach * .8 + 60, 0, 0, 7); g.clip(); g.globalAlpha = sat((t - .3) * 6); g.drawImage(on, 0, 0, W, H); g.restore();
        // a glint walks over the brass
        const gx = -200 + 1900 * smooth((t - .75) / 1.1); g.save(); g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(gx - 90, 0, gx + 90, 50); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(gx - 160, 0, 320, H); g.restore();
        // the lock: dark, then the lids open over a mint eye with a keyhole for a pupil
        const o = ease((t - .1) / .24) * (1 - .94 * Math.max(0, 1 - Math.abs(t - 1.55) / .08)); g.save(); g.translate(ox, oy); g.fillStyle = C.ink; g.beginPath(); g.arc(0, 0, r * 1.08, 0, 7); g.fill(); g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 1.9 * o, r, 0); g.quadraticCurveTo(0, r * 1.9 * o, -r, 0); g.closePath(); g.clip();
        const e = g.createRadialGradient(0, 0, r * .1, 0, 0, r); e.addColorStop(0, '#f4fffb'); e.addColorStop(.35, C.mint); e.addColorStop(.75, C.glass[4]); e.addColorStop(1, C.glass[5]); g.fillStyle = e; g.fillRect(-r, -r, r * 2, r * 2); g.fillStyle = C.ink; g.beginPath(); g.arc(0, -r * .16, r * .24, 0, 7); g.fill(); g.beginPath(); g.moveTo(-r * .10, 0); g.lineTo(r * .10, 0); g.lineTo(r * .24, r * .60); g.lineTo(-r * .24, r * .60); g.closePath(); g.fill(); g.restore();
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 * o; const h = g.createRadialGradient(ox, oy, 0, ox, oy, r * 2.6); h.addColorStop(0, 'rgba(60,230,205,.5)'); h.addColorStop(1, 'rgba(60,230,205,0)'); g.fillStyle = h; g.fillRect(ox - r * 3, oy - r * 3, r * 6, r * 6); g.restore();
      };
    },
    bell(C) {
      const fat = (q, p) => { q.strokeStyle = q.fillStyle; q.lineWidth = C.fat; q.lineJoin = 'round'; q.stroke(p); };
      const cast = layer(q => each(q, (p, l) => {
        q.fillStyle = ramp(q, T(), B, [C.metal[0], C.metal[1], C.metal[1], C.metal[2]]); fat(q, p); q.fill(p);
        // green that grew up from the foot and ran down from the edges
        q.save(); q.clip(p); const v = ramp(q, T(), B + 8, [C.patina[1] + '00', C.patina[1] + '22', C.patina[1] + 'dd', C.patina[2]]); q.fillStyle = v; q.fillRect(-10, -130, 150, 160);
        for (let i = 0; i < 26; i++) { q.globalAlpha = .25 + rnd() * .4; q.fillStyle = C.patina[rnd() < .5 ? 0 : 1]; q.beginPath(); q.ellipse(rnd() * 110, -(rnd() ** 1.5) * 104, 1.5 + rnd() * 6, 2 + rnd() * 11, 0, 0, 7); q.fill(); } q.globalAlpha = 1; q.restore(); bevel(q, p, C.edge, C.dark, 3);
      }));
      const { top, base, x0, x1 } = n.L, O = n.L.letters.filter(l => l.big)[1], bx = O.x + 54 * O.s, by = base - 49 * O.s, r0 = O.s * 56;
      const jag = [[-2, -82], [5, -66], [-6, -52], [4, -36], [-4, -22], [3, -10], [-1, 1]].map(([x, y]) => [bx + x * .6 * O.s, base + (y * .6 - 24) * O.s]);
      return t => {
        // struck at .05 s: every letter shakes, the nearest to the bell first
        const shake = Math.max(0, 1 - t / .9), still = graphics.reduceShake;
        for (const l of n.L.letters) { const d = Math.abs(l.x + l.w / 2 - bx) / 900, u = t - .05 - d * .28, a = u > 0 && !still ? Math.exp(-u * 5) * 5 * Math.sin(u * 62) : 0, lift = l.big ? 1 : .5; const x = l.x - 7, w = l.w + 14, y = l.big ? top - 40 : l.y - 60, h = l.big ? H - y : 80; g.drawImage(cast, x * k, y * k, w * k, h * k, x + a * .5, y + a * lift, w, h); }
        // the crack in the bell
        const c = Math.min(1, t / .12) * (1 - .35 * sat((t - .4) / 1.4)) + (still ? 0 : .12 * Math.sin(t * 40) * shake); g.lineJoin = 'miter'; for (const [w, col, a] of [[10 * O.s, C.ink, 1], [6.5 * O.s, C.patina[1], c], [3.4 * O.s, C.crack, c]]) { g.globalAlpha = Math.max(0, a); g.strokeStyle = col; g.lineWidth = w * .55; g.beginPath(); jag.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); } g.globalAlpha = 1;
        // rings run out of the bell, behind the letters
        g.save(); g.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 4; i++) { const u = (t - .05 - i * .17) / 1.15; if (u <= 0 || u >= 1) continue; const e = ease(u); g.globalAlpha = (1 - u) ** 1.4 * .95; g.strokeStyle = i % 2 ? C.patina[0] : C.crack; g.lineWidth = 7 * (1 - u) + 2; g.beginPath(); g.ellipse(bx, by, r0 + 640 * e, (r0 + 640 * e) * .30, 0, 0, 7); g.stroke(); } g.restore(); g.globalAlpha = 1;
      };
    },
    hush(C) {
      const fat = (q, p) => { q.strokeStyle = q.fillStyle; q.lineWidth = C.fat; q.lineJoin = 'round'; q.stroke(p); }, { top, base, x0, x1 } = n.L;
      // black ice: dark planes, a pale edge where the light falls on it
      const body = layer(q => each(q, p => { q.fillStyle = ramp(q, T(), B, C.ice); fat(q, p); q.fill(p); q.save(); q.clip(p); for (let i = 0; i < 9; i++) { const a = rnd() * 100, y = -rnd() * 105, r = 24 + rnd() * 42; q.globalAlpha = .16 + rnd() * .26; q.fillStyle = rnd() < .5 ? C.cold : C.ice[3]; q.beginPath(); q.moveTo(a, y); q.lineTo(a + r, y + r * (rnd() - .3)); q.lineTo(a + r * (rnd() - .4), y + r); q.closePath(); q.fill(); } q.restore(); bevel(q, p, C.cold, C.ice[3], 2.6); }));
      // frost: ferns that climb from the foot of every letter, and icicles under it
      const fern = (q, x, y, a, L, w, d) => { let px = x, py = y; for (let i = 1; i <= 6; i++) { a += (rnd() - .5) * .22; const X = px + Math.cos(a) * L / 6, Y = py + Math.sin(a) * L / 6; q.lineWidth = Math.max(.6, w * (1 - i / 8)); q.beginPath(); q.moveTo(px, py); q.lineTo(X, Y); q.stroke(); if (d) for (const s of [-1, 1]) fern(q, X, Y, a + s * .85, L * .42 * (1 - i / 8), w * .55, d - 1); px = X; py = Y; } };
      const frost = layer(q => { each(q, (p, l) => { q.save(); q.clip(p); q.lineCap = 'round'; q.strokeStyle = C.frost; q.globalAlpha = .92; const w = l.w / l.s, m = l.big ? 5 : 2; for (let i = 0; i < m; i++) fern(q, w * (i + .2 + rnd() * .6) / m, 4, -1.571 + (rnd() - .5) * .6, l.big ? 46 + rnd() * 34 : 40, l.big ? 3.4 : 5, l.big ? 2 : 1); const g2 = q.createLinearGradient(0, -34, 0, 4); g2.addColorStop(0, 'rgba(238,250,255,0)'); g2.addColorStop(1, 'rgba(238,250,255,.85)'); q.globalAlpha = 1; q.fillStyle = g2; q.fillRect(-10, -36, w + 20, 44); q.restore(); });
        q.strokeStyle = C.ink; q.lineJoin = 'round'; for (const l of n.L.letters) if (l.big) for (let i = 0; i < 4; i++) { const x = l.x + l.w * (.16 + .68 * (i + rnd() * .7) / 4), h = (12 + rnd() * 30) * l.s, w = (3 + rnd() * 2.6) * l.s; q.beginPath(); q.moveTo(x - w, base + 1); q.lineTo(x + w * .15, base + h); q.lineTo(x + w, base + 1); q.closePath(); q.lineWidth = 7; q.stroke(); const g3 = q.createLinearGradient(0, base, 0, base + h); g3.addColorStop(0, C.frost); g3.addColorStop(1, C.cold); q.fillStyle = g3; q.fill(); } });
      // the crack in her mask goes through all four letters
      const y0 = (top + base) / 2 + 6, jag = [[x0 - 70, y0 + 16]]; for (let x = x0 - 30, i = 0; x < x1 + 60; x += 30 + rnd() * 34, i++) jag.push([x, y0 + (i % 2 ? 1 : -1) * (6 + rnd() * 17) - (x - 750) * .03]); jag.push([x1 + 90, y0 - 26]);
      const twigs = jag.slice(2, -2).filter((_, i) => i % 2).map(([x, y], i) => [[x, y], [x + 14 + rnd() * 16, y + (i % 2 ? 1 : -1) * (24 + rnd() * 26)], [x + 30 + rnd() * 24, y + (i % 2 ? 1 : -1) * (46 + rnd() * 34)]]);
      return t => {
        g.drawImage(body, 0, 0, W, H); const up = ease((t - .12) / 1.0), line = base + 46 * n.L.s - (base - top + 60 * n.L.s) * up; g.save(); g.beginPath(); g.moveTo(-10, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, line + 14 * Math.sin(x * .031 + 1) + 9 * Math.sin(x * .083)); g.lineTo(W + 10, H); g.closePath(); g.clip(); g.drawImage(frost, 0, 0, W, H); g.restore(); if (up > .02) { g.save(); g.beginPath(); g.rect(0, 0, W, n.L.small.y + 40); g.clip(); g.globalAlpha = up; g.drawImage(frost, 0, 0, W, H); g.restore(); }
        const k = ease((t - .62) / .5); if (k <= 0) return; const end = jag[0][0] + (jag.at(-1)[0] - jag[0][0]) * k, lit = .75 + .25 * Math.sin(t * 5); g.save(); g.beginPath(); g.rect(0, 0, end, H); g.clip(); g.lineJoin = 'miter'; g.lineCap = 'round';
        g.globalCompositeOperation = 'source-atop'; const trace = l => { g.beginPath(); l.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); }; for (const [w, c, a] of [[13, C.ink, 1], [8, C.glow, lit], [3.6, C.crack, 1]]) { g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w; trace(jag); g.lineWidth = w * .55; for (const q of twigs) trace(q); } g.restore();
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 * k * lit; for (const [x, y] of jag) { if (x > end) break; const q = g.createRadialGradient(x, y, 0, x, y, 56); q.addColorStop(0, 'rgba(70,190,255,.34)'); q.addColorStop(1, 'rgba(70,190,255,0)'); g.fillStyle = q; g.fillRect(x - 56, y - 56, 112, 112); } g.restore();
      };
    },
    beacon(C) {
      const fat = (q, p) => { q.strokeStyle = q.fillStyle; q.lineWidth = C.fat; q.lineJoin = 'round'; q.stroke(p); };
      const wall = dim => layer(q => each(q, (p, l) => {
        seed = 91 + Math.round(l.x); q.fillStyle = ramp(q, T(), B, C.wall); fat(q, p); q.fill(p); q.save(); q.clip(p);
        if (l.big) {   // the band, courses of bricks, places where the plaster came off
          q.fillStyle = ramp(q, -66, -34, C.teal); q.fillRect(-20, -66, 190, 32); q.fillStyle = C.edge; q.globalAlpha = .55; q.fillRect(-20, -67.5, 190, 2.4); q.globalAlpha = .28; q.strokeStyle = C.dark; q.lineWidth = 1.3; for (let y = -132; y < 6; y += 11) { q.beginPath(); q.moveTo(-10, y); q.lineTo(160, y); for (let x = (y / 11 % 2 ? 0 : 9); x < 150; x += 18) { q.moveTo(x, y); q.lineTo(x, y + 11); } q.stroke(); } q.globalAlpha = 1;
          for (let i = 0; i < 4; i++) { const x = rnd() * 100, y = -rnd() * 100, r = 6 + rnd() * 11; q.fillStyle = C.brick; q.beginPath(); for (let j = 0; j < 9; j++) { const a = j * .7, d = r * (.6 + rnd() * .55); q[j ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d * .8); } q.closePath(); q.fill(); q.strokeStyle = C.edge; q.globalAlpha = .7; q.lineWidth = 1.4; q.stroke(); q.globalAlpha = 1; }
          if (l === n.L.letters.filter(o => o.big)[1]) { q.fillStyle = ramp(q, -134, -106, ['#ff9a6a', '#d8492f', '#8a2436']); q.fillRect(0, -140, 70, 34); q.fillStyle = ramp(q, -88, -74, [C.teal[0], C.teal[2]]); q.fillRect(0, -88, 70, 14); }
        }
        q.restore(); bevel(q, p, C.edge, C.dark, 3); if (dim) { q.save(); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .74; q.fillStyle = '#251c4e'; q.fillRect(-20, -150, 200, 180); q.restore(); }
      })), day = wall(false), night = wall(true);
      const I = n.L.letters.filter(l => l.big)[1], lx = I.x + 31 * I.s, ly = I.y - 97 * I.s, off = document.createElement('canvas'); off.width = cv.width; off.height = cv.height; const o = off.getContext('2d');
      const cone = (q, a, w, len) => { q.beginPath(); q.moveTo(lx, ly); q.lineTo(lx + Math.cos(a - w) * len, ly + Math.sin(a - w) * len); q.lineTo(lx + Math.cos(a + w) * len, ly + Math.sin(a + w) * len); q.closePath(); };
      return t => {
        const still = graphics.reduceFlash, on = t < .05 ? 0 : t < .12 ? .7 : t < .2 && !still ? .15 : 1; g.drawImage(night, 0, 0, W, H);
        // the lamp turns once, and what the light has touched stays lit
        const u = smooth((t - .22) / .85), front = lx - 260 + (W + 420 - lx) * u; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, off.width, off.height); if (t > .2) { o.drawImage(day, 0, 0); o.setTransform(k, 0, 0, k, 0, 0); o.globalCompositeOperation = 'destination-in'; const r = o.createLinearGradient(front - 200, 0, front, 0); r.addColorStop(0, '#000'); r.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = r; o.fillRect(0, 0, W, H); o.globalCompositeOperation = 'source-over'; g.drawImage(off, 0, 0, W, H); }
        // warm light on the letters where the beam is just now, and a rest of it that stays around the lamp
        g.save(); g.globalCompositeOperation = 'source-atop'; const warm = g.createLinearGradient(front - 300, 0, front + 60, 0); warm.addColorStop(0, 'rgba(255,190,90,0)'); warm.addColorStop(.7, 'rgba(255,200,105,.62)'); warm.addColorStop(1, 'rgba(255,190,90,0)'); if (t > .2 && u < 1) { g.fillStyle = warm; g.fillRect(0, 0, W, H); } const rest = g.createRadialGradient(lx, ly, 8, lx, ly, 330); rest.addColorStop(0, 'rgba(255,205,110,.60)'); rest.addColorStop(1, 'rgba(255,170,80,0)'); g.globalAlpha = on; g.fillStyle = rest; g.fillRect(0, 0, W, H); g.restore();
        // the lamp itself, and two beams behind the name that keep turning
        g.save(); g.globalAlpha = on; const h = g.createRadialGradient(lx, ly, 1, lx, ly, 26 * I.s); h.addColorStop(0, C.heart); h.addColorStop(.3, C.lit); h.addColorStop(.62, C.hot + 'aa'); h.addColorStop(1, C.hot + '00'); g.fillStyle = h; g.beginPath(); g.arc(lx, ly, 26 * I.s, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-over';
        // they are painted apart and end softly before the edge of the canvas and above the black bar of the scene
        const turn = still ? 0 : .10 * Math.sin((t - .3) * 1.1), low = H - 72; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, off.width, off.height); o.setTransform(k, 0, 0, k, 0, 0);
        for (const [a, w, len, al] of [[.10 + turn, .115, W - lx - 40, .24], [Math.PI - .06 + turn, .16, lx - 30, .20]]) for (let i = 0; i < 6; i++) { const c = o.createRadialGradient(lx, ly, 10, lx, ly, len); c.addColorStop(0, C.lit); c.addColorStop(.3, C.lit + 'aa'); c.addColorStop(.7, C.hot + '44'); c.addColorStop(1, C.hot + '00'); o.globalAlpha = al; o.fillStyle = c; cone(o, a, w * (1 - i * .15), len); o.fill(); }
        o.globalAlpha = 1; o.globalCompositeOperation = 'destination-in'; const m = o.createLinearGradient(0, low - 110, 0, low); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = m; o.fillRect(0, 0, W, H); o.globalCompositeOperation = 'source-over';
        g.globalAlpha = on * sat((t - .15) * 4); g.drawImage(off, 0, 0, W, H); g.restore(); g.globalAlpha = 1;
      };
    },
    iron(C) {
      const make = (c, light, dark) => layer(q => each(q, p => { q.fillStyle = ramp(q, T(), B, c); q.fill(p); bevel(q, p, light, dark, 3); }));
      const cold = make(C.iron, '#8d7482', '#07030a'), white = make(C.hot, '#ffffff', C.hot[2]), warm = make(C.cool, C.edge, C.iron[1]);
      const { top, base, x0, x1 } = n.L, sparks = Array.from({ length: 34 }, () => ({ x: x0 + (x1 - x0) * rnd(), y: top + (base - top) * rnd(), at: .3 + rnd() * .75, vx: (rnd() - .5) * 90, vy: -70 - rnd() * 130, r: 2 + rnd() * 3 }));
      return t => {
        g.drawImage(cold, 0, 0, W, H);
        // heat runs through the metal from the left, then it cools from white to orange
        const front = x0 - 200 + (x1 - x0 + 500) * smooth((t - .12) / .7), h = ease((t - .8) / .9);
        const run = img => { g.save(); g.beginPath(); g.moveTo(-10, -10); g.lineTo(front + 60, -10); g.lineTo(front - 60, H + 10); g.lineTo(-10, H + 10); g.closePath(); g.clip(); g.drawImage(img, 0, 0, W, H); g.restore(); };
        run(warm); if (h < 1) { g.globalAlpha = 1 - h; run(white); g.globalAlpha = 1; }
        for (const s of sparks) { const u = t - s.at; if (u <= 0 || u > .9) continue; g.globalAlpha = 1 - u / .9; g.fillStyle = u < .3 ? C.hot[0] : C.hot[1]; g.beginPath(); g.arc(s.x + s.vx * u, s.y + s.vy * u, s.r * (1 - u * .6), 0, 7); g.fill(); } g.globalAlpha = 1;
      };
    },
    forged(C) {
      const fat = (q, p) => { q.strokeStyle = q.fillStyle; q.lineWidth = C.fat; q.lineJoin = 'round'; q.stroke(p); }, { top, base, x0, x1 } = n.L, big = n.L.letters.filter(l => l.big), last = big.at(-1), stop = big.at(-3), end = stop.x + stop.w * .45, small = l => !l.big, whole = l => l !== last;
      const dents = (q, c, k) => { for (let i = 0; i < k; i++) { q.globalAlpha = .16 + rnd() * .22; q.fillStyle = c[Math.floor(rnd() * c.length)]; q.beginPath(); q.ellipse(rnd() * 100, -rnd() * 104, 4 + rnd() * 9, 3 + rnd() * 7, rnd() * 3, 0, 7); q.fill(); } q.globalAlpha = 1; };
      // rough iron, as it comes out of the mold: gray, pitted, seams of slag on its rim
      const raw = layer(q => each(q, p => { q.fillStyle = ramp(q, T(), B, C.raw); fat(q, p); q.fill(p); q.save(); q.clip(p); dents(q, [C.raw[0], C.raw[3], C.raw[2]], 16); q.restore(); bevel(q, p, C.raw[0], C.raw[3], 3); }, whole));
      // finished: dark steel with an edge that still glows
      const done = layer(q => each(q, p => { q.save(); q.shadowColor = C.glow; q.shadowBlur = 26 * k; q.fillStyle = C.edge; fat(q, p); q.fill(p); q.restore(); q.fillStyle = ramp(q, T(), B, C.steel); q.fill(p); q.save(); q.clip(p); q.globalAlpha = .5; q.strokeStyle = C.steel[0]; q.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const y = -rnd() * 100; q.beginPath(); q.moveTo(-5, y); q.lineTo(110, y - 16 + rnd() * 6); q.stroke(); } q.globalAlpha = 1; q.lineJoin = 'round'; q.strokeStyle = C.glow; q.lineWidth = 9; q.globalAlpha = .55; q.stroke(p); q.globalAlpha = 1; q.strokeStyle = C.edge; q.lineWidth = 4.6; q.stroke(p); q.strokeStyle = C.hot[0]; q.lineWidth = 1.5; q.stroke(p); q.restore(); }, whole));
      const melt = layer(q => each(q, p => { q.fillStyle = ramp(q, T(), B, C.hot); fat(q, p); q.fill(p); bevel(q, p, '#ffffff', C.hot[2], 3); }, whole));
      // the last letter is only a drawing yet
      const plan = layer(q => each(q, (p, l) => { q.fillStyle = 'rgba(28,12,44,.55)'; q.fill(p); q.strokeStyle = C.chalk; q.lineWidth = 2.6; q.setLineDash([8, 5]); q.stroke(p); q.setLineDash([]); q.lineWidth = 1; q.globalAlpha = .75; q.beginPath(); q.moveTo(-10, 0); q.lineTo(l.w / l.s + 12, 0); q.moveTo(-10, -100); q.lineTo(l.w / l.s + 12, -100); q.moveTo(-8, 6); q.lineTo(-8, -108); q.stroke(); }, l => l === last));
      const cut = (img, a, b) => { g.save(); g.beginPath(); g.moveTo(a + 34, -10); g.lineTo(b + 34, -10); g.lineTo(b - 34, H + 10); g.lineTo(a - 34, H + 10); g.closePath(); g.clip(); g.drawImage(img, 0, 0, W, H); g.restore(); };
      const sparks = Array.from({ length: 46 }, () => ({ u: rnd(), at: rnd(), vx: (rnd() - .35) * 150, vy: -60 - rnd() * 170, r: 1.6 + rnd() * 3 }));
      return t => {
        const go = smooth((t - .10) / 1.15), front = x0 - 60 + (end - x0 + 60) * go, tail = front - 190 * (1 - .82 * smooth((t - 1.2) / .9)); g.globalAlpha = sat(t * 6); cut(raw, front, W + 60); g.drawImage(plan, 0, 0, W, H); g.globalAlpha = 1;
        cut(done, -60, tail); const m = 12, w = (front - tail) / m; for (let i = 0; i < m; i++) { const u = (i + .5) / m; cut(done, tail + i * w, tail + (i + 1) * w + 1); g.globalAlpha = u ** .8 * (t > 1.3 ? .80 + .20 * Math.sin(t * 7) : 1); cut(melt, tail + i * w, tail + (i + 1) * w + 1); g.globalAlpha = 1; }
        for (const s of sparks) { const at = .12 + s.at * 1.5, u = t - at; if (u <= 0 || u > .8) continue; const go2 = smooth((at - .10) / 1.15), x = x0 - 60 + (end - x0 + 60) * go2 + s.vx * u, y = top + (base - top) * s.u + s.vy * u + 210 * u * u; g.globalAlpha = 1 - u / .8; g.fillStyle = u < .3 ? C.hot[0] : C.hot[1]; g.beginPath(); g.ellipse(x, y, s.r, s.r * (1 + .4 * u), 0, 0, 7); g.fill(); } g.globalAlpha = 1;
      };
    },
  };

  function show(id) {
    if (!NAME_LETTERS[id]) return; seed = 7;
    k = Math.min(1.6, Math.min(innerWidth / 1600, innerHeight / 900) * Math.min(2, devicePixelRatio || 1)) || 1; cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    if (keep && kept?.id === id && kept.k === k) { n = kept; n.t = n.out = 0; cv.style.display = 'block'; return; }
    const C = NAME_LOOK[id]; n = { id, C, t: 0, out: 0, L: lay(id) };
    // behind the letters: a soft dark bloom in his color, so the name reads on any picture, and one thick ink line around the letters
    n.back = layer(q => { const { top, base } = n.L, y = (top + base) / 2; q.save(); q.translate(W / 2, y); q.scale(1, C.shade ? .24 : .3); const r = q.createRadialGradient(0, 0, 60, 0, 0, W * .5); const [b0, b1] = C.shade || ['d0', '70']; r.addColorStop(0, C.back + b0); r.addColorStop(.6, C.back + b1); if (C.shade) r.addColorStop(.82, C.back + '34'); r.addColorStop(1, C.back + '00'); q.fillStyle = r; q.fillRect(-W / 2, -H * 2, W, H * 4); q.restore();
      q.lineJoin = 'round'; q.strokeStyle = C.ink; q.fillStyle = C.ink; each(q, (p, l) => { q.lineWidth = 15 / l.s * (l.big ? 1 : .62) + (C.fat || 0); q.stroke(p); q.save(); q.translate(0, (l.big ? 7 : 4) / l.s); q.stroke(p); q.restore(); q.fill(p); }, l => !l.big || C.style !== 'ice');
      const { small: m } = n.L; q.lineCap = 'round'; for (const [c, w] of [[C.ink, 11], [C.small, 3.5]]) { q.strokeStyle = c; q.lineWidth = w; for (const s of [-1, 1]) { const a = s < 0 ? m.x0 - 26 : m.x1 + 26; q.beginPath(); q.moveTo(a, m.y); q.lineTo(a + s * 190, m.y); q.stroke(); q.beginPath(); q.moveTo(a + s * 202, m.y - 7); q.lineTo(a + s * 209, m.y); q.lineTo(a + s * 202, m.y + 7); q.lineTo(a + s * 195, m.y); q.closePath(); q.stroke(); } } });
    n.paint = STYLES[C.style](C); cv.style.display = 'block'; if (keep) { kept = n; n.k = k; }
  }
  const api = {
    set keep(on) { keep = on; if (!on) kept = null; }, quiet: false, canvas: cv,   // SCENE VIEWER: keep = the painted letters stay for the next time, quiet = the clock runs, nothing is drawn
    show, hide() { if (n && !n.out) n.out = .001; }, get on() { return !!n; },
    clear() { n = null; cv.style.display = 'none'; },
    update(dt) {
      if (!n) return; n.t += dt; if (n.out) n.out += dt;
      const a = ease(n.t / .16) * (n.out ? 1 - sat(n.out / .35) : 1); if (n.out > .35) { this.clear(); return; } if (api.quiet) return;
      const land = graphics.reduceShake ? 1 : 1 + .34 * (1 - ease(n.t / .2)) + .012 * n.t;
      cv.style.opacity = a.toFixed(3); cv.style.transform = `translateX(-50%) scale(${land.toFixed(4)})`;
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); n.paint(n.t);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.drawImage(n.back, 0, 0); g.restore();
    },
  };
  return api;
}
