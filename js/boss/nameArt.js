// THE BOSS'S NAME, in lettering of his own, painted on a canvas over the picture.
//   brass  the Captain: brass letters that fill with sea water from the bottom, then drip
//   ice    the Frost Troll: letters carved from ice that split once
//   bell   the Tollkeeper: cast bronze gone green with age; the bell in it is struck, the letters ring, and its crack lights up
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
  const g = cv.getContext('2d'); let n = null, k = 1;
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
    bell(C) {
      const fat = (q, p) => { q.strokeStyle = q.fillStyle; q.lineWidth = C.fat; q.lineJoin = 'round'; q.stroke(p); };
      const cast = layer(q => each(q, (p, l) => {
        q.fillStyle = ramp(q, T(), B, [C.metal[0], C.metal[1], C.metal[1], C.metal[2]]); fat(q, p); q.fill(p);
        // green that grew up from the foot and ran down from the edges
        q.save(); q.clip(p); const v = ramp(q, T(), B + 8, [C.patina[1] + '00', C.patina[1] + '22', C.patina[1] + 'dd', C.patina[2]]); q.fillStyle = v; q.fillRect(-10, -130, 150, 160);
        for (let i = 0; i < 26; i++) { q.globalAlpha = .25 + rnd() * .4; q.fillStyle = C.patina[rnd() < .5 ? 0 : 1]; q.beginPath(); q.ellipse(rnd() * 110, -(rnd() ** 1.5) * 104, 1.5 + rnd() * 6, 2 + rnd() * 11, 0, 0, 7); q.fill(); } q.globalAlpha = 1; q.restore(); bevel(q, p, C.edge, C.dark, 3);
      }));
      const { top, base, x0, x1 } = n.L, O = n.L.letters.find(l => l.big && l.w / l.s > 99 && l.x < W / 2) || n.L.letters.find(l => l.big), bx = O.x + 50 * O.s, by = base - 42 * O.s, r0 = O.s * 50;
      const jag = [[-2, -82], [5, -66], [-6, -52], [4, -36], [-4, -22], [3, -10], [-1, 1]].map(([x, y]) => [bx + x * O.s, base + y * O.s]);
      return t => {
        // struck at .05 s: every letter shakes, the nearest to the bell first
        const shake = Math.max(0, 1 - t / .9), still = graphics.reduceShake;
        for (const l of n.L.letters) { const d = Math.abs(l.x + l.w / 2 - bx) / 900, u = t - .05 - d * .28, a = u > 0 && !still ? Math.exp(-u * 5) * 5 * Math.sin(u * 62) : 0, lift = l.big ? 1 : .5; const x = l.x - 7, w = l.w + 14, y = l.big ? top - 40 : l.y - 60, h = l.big ? H - y : 80; g.drawImage(cast, x * k, y * k, w * k, h * k, x + a * .5, y + a * lift, w, h); }
        // the crack in the bell
        const c = Math.min(1, t / .12) * (1 - .35 * sat((t - .4) / 1.4)) + (still ? 0 : .12 * Math.sin(t * 40) * shake); g.lineJoin = 'miter'; for (const [w, col, a] of [[13 * O.s, C.ink, 1], [8 * O.s, C.patina[1], c], [4 * O.s, C.crack, c]]) { g.globalAlpha = Math.max(0, a); g.strokeStyle = col; g.lineWidth = w * .55; g.beginPath(); jag.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); } g.globalAlpha = 1;
        // rings run out of the bell, behind the letters
        g.save(); g.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 4; i++) { const u = (t - .05 - i * .17) / 1.15; if (u <= 0 || u >= 1) continue; const e = ease(u); g.globalAlpha = (1 - u) ** 1.4 * .95; g.strokeStyle = i % 2 ? C.patina[0] : C.crack; g.lineWidth = 7 * (1 - u) + 2; g.beginPath(); g.ellipse(bx, by, r0 + 640 * e, (r0 + 640 * e) * .30, 0, 0, 7); g.stroke(); } g.restore(); g.globalAlpha = 1;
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
  };

  function show(id) {
    if (!NAME_LETTERS[id]) return; seed = 7;
    k = Math.min(1.6, Math.min(innerWidth / 1600, innerHeight / 900) * Math.min(2, devicePixelRatio || 1)) || 1; cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    const C = NAME_LOOK[id]; n = { id, C, t: 0, out: 0, L: lay(id) };
    // behind the letters: a soft dark bloom in his color, so the name reads on any picture, and one thick ink line around the letters
    n.back = layer(q => { const { top, base } = n.L, y = (top + base) / 2; q.save(); q.translate(W / 2, y); q.scale(1, C.shade ? .24 : .3); const r = q.createRadialGradient(0, 0, 60, 0, 0, W * .5); const [b0, b1] = C.shade || ['d0', '70']; r.addColorStop(0, C.back + b0); r.addColorStop(.6, C.back + b1); if (C.shade) r.addColorStop(.82, C.back + '34'); r.addColorStop(1, C.back + '00'); q.fillStyle = r; q.fillRect(-W / 2, -H * 2, W, H * 4); q.restore();
      q.lineJoin = 'round'; q.strokeStyle = C.ink; q.fillStyle = C.ink; each(q, (p, l) => { q.lineWidth = 15 / l.s * (l.big ? 1 : .62) + (C.fat || 0); q.stroke(p); q.save(); q.translate(0, (l.big ? 7 : 4) / l.s); q.stroke(p); q.restore(); q.fill(p); }, l => !l.big || C.style !== 'ice');
      const { small: m } = n.L; q.lineCap = 'round'; for (const [c, w] of [[C.ink, 11], [C.small, 3.5]]) { q.strokeStyle = c; q.lineWidth = w; for (const s of [-1, 1]) { const a = s < 0 ? m.x0 - 26 : m.x1 + 26; q.beginPath(); q.moveTo(a, m.y); q.lineTo(a + s * 190, m.y); q.stroke(); q.beginPath(); q.moveTo(a + s * 202, m.y - 7); q.lineTo(a + s * 209, m.y); q.lineTo(a + s * 202, m.y + 7); q.lineTo(a + s * 195, m.y); q.closePath(); q.stroke(); } } });
    n.paint = STYLES[C.style](C); cv.style.display = 'block';
  }
  return {
    show, hide() { if (n && !n.out) n.out = .001; }, get on() { return !!n; },
    clear() { n = null; cv.style.display = 'none'; },
    update(dt) {
      if (!n) return; n.t += dt; if (n.out) n.out += dt;
      const a = ease(n.t / .16) * (n.out ? 1 - sat(n.out / .35) : 1); if (n.out > .35) { this.clear(); return; }
      const land = graphics.reduceShake ? 1 : 1 + .34 * (1 - ease(n.t / .2)) + .012 * n.t;
      cv.style.opacity = a.toFixed(3); cv.style.transform = `translateX(-50%) scale(${land.toFixed(4)})`;
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); n.paint(n.t);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.drawImage(n.back, 0, 0); g.restore();
    },
  };
}
