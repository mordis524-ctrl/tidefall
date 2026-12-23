// GLASS TIDE: a nearly straight glass tube with living water in it. Pure drawing on a 2D canvas: the hero's health
// (js/hud/heroBar.js) and the boss bar's skins (js/data/bossBars.js) share these pieces.
//   T = tube({ x, y, len, half, sag })   x, y = the middle; sag > 0 hangs in the middle, < 0 arches
//   T.at(share) = x of a health share    T.mid(x), T.r(x) = middle line and half thickness there
//   path(g, T, from, to, inset)          traces the piece between two shares (0 to 1), ready to fill, stroke or clip
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function tube({ x, y, len, half, sag = 0 }) {
  const L = len / 2, q = v => clamp((v - x) / L, -1, 1);
  return { x, y, len, half, x0: x - L, x1: x + L, at: s => x - L + len * s,
    mid: v => y + sag * (1 - q(v) ** 2), r: v => half * (.9 + .1 * (1 - q(v) ** 2)) * Math.sqrt(Math.max(0, 1 - Math.abs(q(v)) ** 26)) };
}
export function path(g, T, from = 0, to = 1, inset = 0) {
  const a = Math.max(T.at(from), T.x0 + inset), b = Math.min(T.at(to), T.x1 - inset), n = 64, e = v => v < T.x ? T.x0 + inset : T.x1 - inset;
  // more points near the round ends
  const xs = []; for (let i = 0; i <= n; i++) { const t = i / n, s = t - Math.sin(TAU * t) / TAU; xs.push(a + (b - a) * s); }
  const r = v => { const d = Math.abs(v - e(v)), cap = T.half - inset; return Math.max(0, Math.min(T.r(v) - inset, d < cap ? Math.sqrt(Math.max(0, cap * cap - (cap - d) ** 2)) : 1e9)); };
  g.beginPath(); for (const v of xs) g.lineTo(v, T.mid(v) - r(v)); for (let i = n; i >= 0; i--) g.lineTo(xs[i], T.mid(xs[i]) + r(xs[i])); g.closePath();
}
// The empty glass: ink outline, dark inside, bright rim.
export function glassBack(g, T, C, edge = 5) {
  path(g, T); g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = edge * 2.5; g.stroke(); g.fillStyle = C.glass; g.fill();
}
export function glassFront(g, T, C, edge = 5) {
  path(g, T); g.strokeStyle = C.rim; g.lineWidth = edge; g.stroke();
  // the light on the glass: a long soft streak near the top, a small one at the far end
  g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = T.half * .13;
  const line = (a, b, k) => { g.beginPath(); for (let i = 0; i <= 20; i++) { const v = T.at(a + (b - a) * i / 20); g.lineTo(v, T.mid(v) - T.r(v) * k); } g.stroke(); };
  line(.03, .2, .62); line(.225, .25, .62); g.strokeStyle = 'rgba(255,255,255,.26)'; line(.86, .97, -.6);
}
// Water up to `hp` (0 to 1). o = { t, wave: height of the waves, lag: share it had a moment ago, still }
export function water(g, T, hp, C, o) {
  const t = o.t, w = o.wave, end = T.at(hp), H = T.half;
  g.save(); path(g, T, 0, 1, 4); g.clip();
  if (o.lag > hp + .002) {   // what the last hit took: a thin pale line running back to the water, clearly not health
    const a = Math.max(T.x0 + H, end), z = T.at(o.lag); g.strokeStyle = C.lost; g.lineWidth = H * .22; g.lineCap = 'round'; g.globalAlpha = .85;
    g.beginPath(); for (let i = 0; i <= 24; i++) { const v = a + (z - a) * i / 24; g.lineTo(v, T.mid(v) + H * .62); } g.stroke(); g.globalAlpha = 1;
  }
  if (hp > .001) {
    // the front of the water: a rounded wave that breaks toward the empty end
    const nose = Math.min(H * 1.25, (end - T.x0) * .9, Math.max(.5, (1 - hp) * T.len * 1.6)), front = v => Math.sqrt(clamp((end - v) / nose, 0, 1)), crest = v => w * 1.3 * Math.exp(-(((end - nose * 1.3 - v) / (H * 1.5)) ** 2));
    const top = (v, k, sp, amp, drop) => T.mid(v) + H - front(v) * (H * 1.72 - drop + Math.sin(v * k - t * sp) * amp + Math.sin(v * k * 2.3 - t * sp * 1.6) * amp * .4 + crest(v));
    const body = (k, sp, amp, drop) => { g.beginPath(); g.moveTo(T.x0 - 4, T.y + H * 3); for (let v = T.x0 - 4; v < end; v += 6) g.lineTo(v, top(v, k, sp, amp, drop)); g.lineTo(end, T.mid(end) + H); g.lineTo(end, T.y + H * 3); g.closePath(); };
    g.globalAlpha = .6; g.fillStyle = C.deep; body(.034, 2.1, w, -5); g.fill(); g.globalAlpha = 1;
    const gr = g.createLinearGradient(0, T.y - H, 0, T.y + H * 1.25); C.water.forEach((c, i) => gr.addColorStop(i / (C.water.length - 1), c));
    g.fillStyle = gr; body(.04, 3, w, 0); g.fill();
    g.beginPath(); for (let v = T.x0; v < end; v += 5) g.lineTo(v, top(v, .04, 3, w, 0)); g.lineTo(end - .5, T.mid(end) + H); g.strokeStyle = C.foam; g.lineWidth = H * .17; g.lineCap = g.lineJoin = 'round'; g.stroke();
    const sh = g.createLinearGradient(0, T.y - H * .2, 0, T.y + H * 1.2); sh.addColorStop(0, 'rgba(20,0,60,0)'); sh.addColorStop(1, 'rgba(20,0,60,.2)'); g.fillStyle = sh; body(.04, 3, w, 0); g.fill();   // deeper toward the bottom
    // light in the water, and a few bubbles going up
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = H * .14; g.beginPath(); for (let v = T.x0 + H; v < end - nose; v += 8) g.lineTo(v, T.mid(v) + H * .5 + Math.sin(v * .02 + t) * 1.5); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 9; i++) { const f = (t * (.22 + i % 3 * .06) + i * .37) % 1, v = T.x0 + ((i * 137.5) % 100) / 100 * T.len; if (v > end - nose) continue; g.beginPath(); g.arc(v + Math.sin(t * 2 + i) * 2, T.mid(v) + H * (.85 - 1.25 * f), H * (.05 + .035 * (i % 3)), 0, TAU); g.fill(); }
  }
  g.restore();
  if (hp > .02 && hp < .985 && !o.still) {   // spray off the breaking front
    g.fillStyle = C.foam; for (let i = 0; i < 5; i++) { const f = (t * .8 + i / 5) % 1, v = end + 3 + f * H * (.35 + .3 * (i % 3)), y = T.mid(v) - Math.sin(f * Math.PI) * H * (.25 + .12 * i) + H * .1; g.globalAlpha = (1 - f) * .9; g.beginPath(); g.arc(v, y, H * (.1 - i * .01), 0, TAU); g.fill(); } g.globalAlpha = 1;
  }
}
