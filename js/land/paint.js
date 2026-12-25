// Paints the ground from data, one square at a time, in a browser worker or on the page. Colors live in the land's data file
// (paints, skins). Every dab, stone and flower gets its numbers from where it lies, so neighboring squares always match.
import { inPoly, polyDist, onWay, ribbon } from './heights.js';

export const roll = (a, b, n = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(n | 0, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const sheet = (w, h) => { if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const boxOf = (P, r = 0) => [Math.min(...P.map(p => p[0])) - r, Math.min(...P.map(p => p[1])) - r, Math.max(...P.map(p => p[0])) + r, Math.max(...P.map(p => p[1])) + r];

// x, z = the north-west corner in meters, w x d meters, px = pixels per meter, rim = extra pixels all around.
export function paintGround(land, x, z, w, d, px, rim = 0, fine = true) {
  const cv = sheet(Math.round(w * px) + rim * 2, Math.round(d * px) + rim * 2), g = cv.getContext('2d');
  const pad = 3, X0 = x - pad, Z0 = z - pad, X1 = x + w + pad, Z1 = z + d + pad, near = b => b[0] < X1 && b[2] > X0 && b[1] < Z1 && b[3] > Z0;
  g.setTransform(px, 0, 0, px, rim - x * px, rim - z * px); g.lineCap = g.lineJoin = 'round';
  const oval = (a, b, u, v, col, turn = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(a, b, u, v, turn, 0, 6.2832); g.fill(); };
  const trace = (P, closed = true) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (closed) g.closePath(); };
  const cells = (s, fn, b = [X0, Z0, X1, Z1]) => { for (let j = Math.floor(Math.max(b[1], Z0) / s); j <= Math.min(b[3], Z1) / s; j++) for (let i = Math.floor(Math.max(b[0], X0) / s); i <= Math.min(b[2], X1) / s; i++) fn(i, j, i * s, j * s); };
  const P = land.paints, kind = (a, b) => P[land.paintAt(a, b)];

  // ---- wild ground: big soft washes, then brush dabs ----
  g.fillStyle = P[land.paintAt(x + w / 2, z + d / 2)][0]; g.fillRect(X0, Z0, X1 - X0, Z1 - Z0);
  cells(6, (i, j, a, b) => { a += 3; b += 3; const c = kind(a, b)[0], f = g.createRadialGradient(a, b, 2, a, b, 10); f.addColorStop(0, c); f.addColorStop(1, c + '00'); g.fillStyle = f; g.fillRect(a - 10, b - 10, 20, 20); }, [X0 - 9, Z0 - 9, X1 + 9, Z1 + 9]);
  const dab = fine ? 1.05 : 2.2;
  cells(dab, (i, j, a, b) => {
    const u = a + roll(i, j, 1) * dab, v = b + roll(i, j, 2) * dab, p = kind(u, v), s = roll(i, j, 3) ** 3;
    g.globalAlpha = .2 + .3 * roll(i, j, 4); oval(u, v, .25 + s * (land.dab ?? 2.1), .13 + s * (land.dab ? land.dab * .5 : .8), p[1 + (roll(i, j, 5) * 3 | 0)], roll(i, j, 6) * 1.4 - .7);
  });
  if (fine) cells(.62, (i, j, a, b) => {
    const u = a + roll(i, j, 11) * .62, v = b + roll(i, j, 12) * .62, p = kind(u, v), k = roll(i, j, 13);
    if (k < .62) { g.globalAlpha = .6; oval(u, v, .05, .17, p[k < .24 ? 1 : k < .5 ? 2 : 3], roll(i, j, 14) - .5); }
    else if (k > .985) { g.globalAlpha = .95; for (let q = 0; q < 4; q++) oval(u + roll(i, j, 20 + q) * .5, v + roll(i, j, 30 + q) * .4, .07, .06, p[4]); }
  });
  g.globalAlpha = 1;
  // the beach
  if (land.shore) cells(fine ? .9 : 1.8, (i, j, a, b) => {
    const h = land.shore(a, b); if (h > 1.5) return;
    g.globalAlpha = h < .5 ? .85 : .5 * (1.5 - h); const c = land.sand;
    oval(a + roll(i, j, 7), b + roll(i, j, 8), 1.1, .7, h < -.6 ? c[3] : h < -.05 ? c[2] : c[roll(i, j, 9) < .5 ? 0 : 1]);
  });
  g.globalAlpha = 1;
  // ---- dirt paths ----
  for (const r of land.roads || []) if (!r.over && near(boxOf(r.pts, r.w))) way(r);
  if (land.brush) land.brush(land, { cells, oval, roll, g, fine, near, free: (a, b) => !(land.roads || []).some(r => onWay(r, a, b, r.w / 2 + .35)) });   // BLOOM: striped flower fields
  // ---- terraces, lowest first; each one throws a soft shadow on what lies at its foot ----
  for (const q of land.terraces || []) {
    if (q.show === false) continue; const t = q.show ? { ...q, poly: q.show } : q, b = boxOf(t.poly, 2); if (!near(b)) continue;
    shadow(() => trace(t.poly));
    g.save(); trace(t.poly); g.clip(); floor(t.skin, b, t); g.restore();
  }
  for (const r of land.roads || []) if (r.over && near(boxOf(r.pts, r.w))) way(r);          // over = a path across a floor of the terraces
  for (const s of land.stairs || []) if (near(boxOf(s.pts, s.w))) { shadow(() => trace(s.pts, false), s.w); way(s); }
  function shadow(line, w0 = 0) {
    for (const [r, a] of [[3.2, .07], [2.1, .1], [1.1, .16], [.5, .2]]) { line(); g.strokeStyle = land.shade; g.globalAlpha = a; g.lineWidth = w0 + r * 2; g.lineCap = 'butt'; g.stroke(); }
    g.globalAlpha = 1; g.lineCap = 'round';
  }
  // ---- marks: round floors, stars, rings ----
  if (!land.crisp) for (const m of land.inlays || []) if (near([m.x - m.r, m.z - m.r, m.x + m.r, m.z + m.r])) inlay(m);
  // ---- lines laid into the floor (the brass line of the old flood) ----
  for (const l of land.lines || []) for (const [k, c, a] of [[2.2, land.shade, .45], [1, l.color, 1], [.35, l.light, .9]]) { g.beginPath(); g.moveTo(...l.a); g.lineTo(...l.b); g.lineCap = 'butt'; g.lineWidth = l.w * k; g.strokeStyle = c; g.globalAlpha = a; g.stroke(); g.globalAlpha = 1; }
  // ---- houses sit on the ground: a dark hem, then flower beds and a pool of lantern light at the door ----
  for (const p of land.plots || []) {
    const R = Math.hypot(p.w, p.d) / 2 + 3; if (!near([p.x - R, p.z - R, p.x + R, p.z + R])) continue;
    g.save(); g.translate(p.x, p.z); g.rotate(-(p.yaw || 0));
    for (const [r, a] of [[1.3, .12], [.8, .18], [.35, .3]]) { g.globalAlpha = a; g.fillStyle = land.shade; g.beginPath(); g.roundRect(-p.w / 2 - r, -p.d / 2 - r, p.w + r * 2, p.d + r * 2, r); g.fill(); }
    if (fine && land.blooms && !p.plain) for (let q = 0; q < p.w * 5; q++) {
      const u = (roll(p.x, p.z, q) - .5) * p.w; if (Math.abs(u) < 1.1) continue;
      g.globalAlpha = .95; oval(u, p.d / 2 + .1 + roll(p.x, p.z, q + 99) * .45, .13, .1, land.blooms[q % land.blooms.length]);
    }
    g.restore();
  }
  g.globalAlpha = 1;
  if (land.crisp) return cv;                                  // its light is worked out while drawing (js/land/paving.js)
  // lantern light: warm in the middle, gone after a few steps. First it lifts the stones' own color, then it lays a little gold on top
  for (const [how, k] of [['color-dodge', .34], ['soft-light', .8], ['lighter', .07]]) {
    g.globalCompositeOperation = how; g.globalAlpha = k;
    for (const l of land.lamps || []) {
      const r = l[2] || 5; if (!near([l[0] - r, l[1] - r, l[0] + r, l[1] + r])) continue;
      const f = g.createRadialGradient(l[0], l[1], 0, l[0], l[1], r), c = /^#..[4-9]/.test(l[3]) || !l[3] ? land.lampColor : l[3]; f.addColorStop(0, c); f.addColorStop(.3, c + '99'); f.addColorStop(.65, c + '2c'); f.addColorStop(1, c + '00'); g.fillStyle = f; g.fillRect(l[0] - r, l[1] - r, r * 2, r * 2);
    }
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  return cv;

  function way(r) {
    const s = land.skins[r.skin], line = () => { g.beginPath(); r.pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
    if (s.style === 'dirt') {
      for (const [k, c, a] of [[1.12, s.edge, .28], [.84, s.base, 1], [.5, s.tones[0], .35]]) { line(); g.lineWidth = r.w * k; g.strokeStyle = c; g.globalAlpha = a; g.stroke(); }
      g.globalAlpha = 1;
      for (let i = 1; i < r.pts.length; i++) {                                      // a worn, uneven edge: overlapping blots, some of grass
        const [a, b] = r.pts[i - 1], [c, d] = r.pts[i], l = Math.hypot(c - a, d - b);
        for (let q = 0; q < l * 4; q++) { const t = roll(i, q, 31), e = q % 2 ? 1 : -1, o = e * r.w * (.36 + .16 * roll(i, q, 32)), u = a + (c - a) * t - (d - b) / l * o, v = b + (d - b) * t + (c - a) / l * o; if (u < X0 - 1 || u > X1 + 1 || v < Z0 - 1 || v > Z1 + 1) continue; g.globalAlpha = .4; oval(u, v, .22 + .42 * roll(i, q, 33), .14 + .2 * roll(i, q, 34), q % 3 ? s.base : kind(u, v)[1 + q % 3], roll(i, q, 35) * 1.2 - .6); }
      }
      g.globalAlpha = 1;
      if (fine) for (let i = 1; i < r.pts.length; i++) {
        const [a, b] = r.pts[i - 1], [c, d] = r.pts[i], n = Math.hypot(c - a, d - b) * 7;
        for (let q = 0; q < n; q++) { const t = roll(i, q, 1), o = (roll(i, q, 2) + roll(i, q, 3) - 1) * r.w * .62, l = Math.hypot(c - a, d - b), u = a + (c - a) * t - (d - b) / l * o, v = b + (d - b) * t + (c - a) / l * o; if (u < X0 || u > X1 || v < Z0 || v > Z1) continue; g.globalAlpha = .6; oval(u, v, .08 + .2 * roll(i, q, 4), .06 + .1 * roll(i, q, 5), Math.abs(o) > r.w * .42 ? kind(u, v)[1 + q % 3] : s.tones[q % s.tones.length], roll(i, q, 6) * 3); }
      }
      g.globalAlpha = 1; return;
    }
    // level stretches: one floor of stones, the same way round everywhere, cut to the shape of the street (no seams at the bends)
    const R = ribbon(r.pts, r.w), flat = i => Math.abs(r.pts[i][2] - r.pts[i - 1][2]) < .05;
    g.save(); g.beginPath();
    for (let i = 1; i < r.pts.length; i++) { const a = R[i - 1], b = R[i]; g.moveTo(...a.l); g.lineTo(...a.r); g.lineTo(...b.r); g.lineTo(...b.l); g.closePath(); }
    g.clip(); if (land.crisp && s.pave) { wash(s, boxOf(r.pts, r.w)); line(); g.lineWidth = r.w * .34; g.strokeStyle = s.worn; g.globalAlpha = .22; g.stroke(); g.restore(); return; }
    const row = s.row || .62, wide = s.wide || .95, b = boxOf(r.pts, r.w); g.fillStyle = s.base; g.fillRect(X0, Z0, X1 - X0, Z1 - Z0);
    for (let q = Math.floor(Math.max(b[1], Z0) / row); q * row < Math.min(b[3], Z1); q++) { const off = roll(q, 4, 3) * wide; for (let k = Math.floor((Math.max(b[0], X0) - off) / wide) - 1; k * wide + off < Math.min(b[2], X1); k++) stone(k * wide + off, q * row, wide, row, s, q, k); }
    // stairs: every step is a row of slabs, worn pale in the middle
    for (let i = 1; i < r.pts.length; i++) {
      const [a, b] = r.pts[i - 1], [c, d] = r.pts[i], l = Math.hypot(c - a, d - b); if (l < .1) continue;
      g.save(); g.translate(a, b); g.rotate(Math.atan2(-(c - a), d - b)); g.beginPath(); g.rect(-r.w / 2 - .6, 0, r.w + 1.2, l); g.clip();
      if (!flat(i)) { const n = Math.max(1, Math.round(l / .38)), t = l / n, u = 1.5; for (let q = 0; q < n; q++) for (let k = -Math.ceil(r.w / 2 / u) - 1; k <= r.w / 2 / u + 1; k++) stone(k * u + roll(q + i * 97, 5, 3) * u, q * t, u, t, s, q + i * 97, k); }
      const f = g.createLinearGradient(-r.w / 2, 0, r.w / 2, 0); f.addColorStop(0, land.shade + '55'); f.addColorStop(.14, land.shade + '00'); f.addColorStop(.5, s.worn + (flat(i) ? '28' : '55')); f.addColorStop(.86, land.shade + '00'); f.addColorStop(1, land.shade + '55');
      g.fillStyle = f; g.fillRect(-r.w / 2, 0, r.w, l); g.restore();
    }
    g.restore();
  }
  // under crisp paving (js/land/paving.js) the picture carries only what is bigger than a stone: warm and cool washes, stains, worn lanes
  function wash(s, b) {
    g.fillStyle = s.base; g.fillRect(X0, Z0, X1 - X0, Z1 - Z0);
    cells(1.6, (i, j, a, c) => { g.globalAlpha = .32; oval(a + roll(i, j, 1) * 1.6, c + roll(i, j, 2) * 1.6, .7 + 1.5 * roll(i, j, 3), .5 + .9 * roll(i, j, 4), s.tones[(roll(i, j, 5) * s.tones.length) | 0], roll(i, j, 6) * 3); }, b);
    cells(6, (i, j, a, c) => { if (roll(i, j, 7) > .6) return; g.globalAlpha = .2; oval(a + roll(i, j, 8) * 6, c + roll(i, j, 9) * 6, 1.4 + 2.4 * roll(i, j, 10), .8 + 1.4 * roll(i, j, 11), s.stain[(roll(i, j, 12) * s.stain.length) | 0], roll(i, j, 13) * 3); }, b); g.globalAlpha = 1;
  }
  function stone(a, b, u, v, s, q, k) {
    const t = roll(q, k, 1), c = s.tones[(t * s.tones.length) | 0]; g.fillStyle = c;
    if (!fine) { g.fillRect(a, b, u, v); return; }
    g.beginPath(); g.roundRect(a + .035, b + .035, u - .07, v - .07, .1); g.fill();
    g.fillStyle = s.light; g.globalAlpha = .1 + .22 * roll(q, k, 2); g.beginPath(); g.roundRect(a + .09, b + .07, u * .72, v * .34, .08); g.fill(); g.globalAlpha = 1;
  }
  function floor(name, b, t) {
    const s = land.skins[name]; g.fillStyle = s.base; g.fillRect(X0, Z0, X1 - X0, Z1 - Z0);
    if (land.crisp && s.pave) wash(s, b); else if (s.style === 'flags') {
      const row = s.row || .9, wide = s.wide || 1.25;
      for (let q = Math.floor(Math.max(b[1], Z0) / row); q * row < Math.min(b[3], Z1); q++) { const off = roll(q, 3, 3) * wide; for (let k = Math.floor((Math.max(b[0], X0) - off) / wide) - 1; k * wide + off < Math.min(b[2], X1); k++) stone(k * wide + off, q * row, wide, row, s, q, k); }
      cells(5, (i, j, a, c) => { g.globalAlpha = .16; oval(a + roll(i, j, 1) * 5, c + roll(i, j, 2) * 5, 2 + 3 * roll(i, j, 3), 1 + 1.6 * roll(i, j, 4), s.stain[(roll(i, j, 5) * s.stain.length) | 0]); }, b);
    } else if (s.style === 'checks') {
      const e = s.size || 2; cells(e, (i, j, a, c) => { const u = (i + j) & 1; g.fillStyle = s.tones[u * 2 + (roll(i, j, 1) < .5 ? 0 : 1)]; g.fillRect(a + .03, c + .03, e - .06, e - .06); if (fine) {                 // every field is four slabs around a small dark lozenge, worn by a hundred years of feet
          g.globalAlpha = .5; g.strokeStyle = s.base; g.lineWidth = .05; g.beginPath(); g.moveTo(a + e / 2, c); g.lineTo(a + e / 2, c + e); g.moveTo(a, c + e / 2); g.lineTo(a + e, c + e / 2); g.stroke();
          for (let q = 0; q < 4; q++) { g.globalAlpha = .18 * roll(i, j, 10 + q); g.fillStyle = q % 2 ? s.light : land.shade; g.fillRect(a + (q & 1) * e / 2 + .05, c + (q >> 1) * e / 2 + .05, e / 2 - .1, e / 2 - .1); }
          g.globalAlpha = .9; for (const [w, col] of [[.3, s.base], [.2, s.tones[u ? 0 : 3]]]) { g.fillStyle = col; g.beginPath(); g.moveTo(a, c - w); g.lineTo(a + w, c); g.lineTo(a, c + w); g.lineTo(a - w, c); g.fill(); }
          g.globalAlpha = .14; oval(a + roll(i, j, 2) * e, c + roll(i, j, 3) * e, .7, .25, s.light); g.globalAlpha = 1; } }, b);
    } else if (s.style === 'grass' || s.style === 'vines') {
      cells(.8, (i, j, a, c) => { g.globalAlpha = .3; const q = roll(i, j, 3) ** 2; oval(a + roll(i, j, 1), c + roll(i, j, 2), .2 + q * 1.4, .1 + q * .6, s.tones[(roll(i, j, 4) * s.tones.length) | 0], roll(i, j, 5) - .5); }, b); g.globalAlpha = 1;
      if (s.style === 'vines') for (let v = Math.ceil(b[1] / s.gap) * s.gap; v < b[3]; v += s.gap) {
        if (v < Z0 || v > Z1) continue; g.fillStyle = s.soil; g.globalAlpha = .8; g.fillRect(X0, v - .45, X1 - X0, .9); g.globalAlpha = 1;
        if (fine) for (let k = Math.floor(X0 / .4); k * .4 < X1; k++) oval(k * .4 + roll(k, v, 1) * .4, v - .3 + roll(k, v, 2) * .6, .09, .06, s.tones[0]);
      } else if (fine) cells(1.7, (i, j, a, c) => { if (roll(i, j, 21) > .5) return; const col = land.blooms[(roll(i >> 2, j >> 2, 22) * land.blooms.length) | 0]; for (let q = 0; q < 9; q++) { const u = a + roll(i, j, 30 + q) * 1.3, v = c + roll(i, j, 40 + q) * 1; g.globalAlpha = .5; oval(u + .03, v + .05, .11, .08, land.shade); g.globalAlpha = .97; oval(u, v, .1, .08, col); oval(u - .02, v - .02, .035, .03, '#fff3c8'); } }, b);
    }
    g.globalAlpha = 1;
    // a pale curb along the rim
    trace(t.poly); g.lineWidth = 1.1; g.strokeStyle = s.curb || land.curb; g.stroke(); trace(t.poly); g.lineWidth = .9; g.strokeStyle = s.light; g.globalAlpha = .35; g.stroke(); g.globalAlpha = 1;
  }
  function inlay(m) {
    const c = m.colors; g.save(); g.translate(m.x, m.z); oval(0, 0, m.r, m.r, c[0]);
    for (const [k, w0, q] of [[.93, .1, 1], [.8, .22, 2], [.5, .08, 1], [.24, .14, 2]]) { g.beginPath(); g.arc(0, 0, m.r * k, 0, 6.2832); g.lineWidth = m.r * w0; g.strokeStyle = c[q]; g.stroke(); }
    const n = m.points || 12; for (let i = 0; i < n; i++) { g.rotate(6.2832 / n); g.fillStyle = c[i % 2 ? 1 : 3]; g.beginPath(); g.moveTo(0, -m.r * (i % 2 ? .62 : .78)); g.lineTo(m.r * .08, -m.r * .3); g.lineTo(-m.r * .08, -m.r * .3); g.fill(); }
    oval(0, 0, m.r * .17, m.r * .17, c[3]);
    // it is laid from cut stones: joints around and across, every stone a little lighter or darker
    if (fine) for (const [a, b, k] of [[.17, .31, 8], [.31, .5, 14], [.5, .69, 20], [.69, .88, 28], [.88, 1, 36]]) for (let i = 0; i < k; i++) { const u = i / k * 6.2832, v = (i + 1) / k * 6.2832, t = roll(i, k, m.x + 40); g.beginPath(); g.arc(0, 0, m.r * b, u, v); g.arc(0, 0, m.r * a, v, u, true); g.closePath(); g.globalAlpha = Math.abs(t - .5) * .34; g.fillStyle = t > .5 ? c[2] : land.shade; g.fill(); g.globalAlpha = .5; g.lineWidth = .045; g.strokeStyle = land.shade; g.stroke(); }
    g.globalAlpha = 1; g.restore();
  }
}
export { inPoly, polyDist, onWay };
