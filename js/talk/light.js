// WHAT LIGHTS UP THE ANSWER HE IS ON, and the dark behind the words (js/talk/window.js). Painted once and then moved, only the sun on the water is drawn on and on.
//   const light = createLight('sun'|'brush'|'beam', behind);     light.to({x, y, w, h}, shut)   in screen pixels, or null = out
//   light.update(dt)      light.ink(w, h)   the washed dark of the brush version, a canvas
import { canvas, seeded, stroke } from '../quests/paint.js';
import { windowUnit as unit } from '../ui/size.js';
import { TALK_LOOKS } from '../data/talkLook.js';

const el = cls => { const e = document.createElement('div'); e.className = cls; return e; };

// The sun's path: short flat strokes of gold, crowded under the words and thinner outward. Each one comes and goes by itself.
function sun(host) {
  const box = el('tkSun'), cv = document.createElement('canvas'), C = TALK_LOOKS.sun.gold; box.append(cv); host.append(box); let g = null, W = 0, H = 0, bits = [], t = 0, wait = 0, on = false;
  // one glint: a thin flat spark, white hot in the middle, gone at both ends
  const glints = C.map(c => { const s = document.createElement('canvas'); s.width = 192; s.height = 24; const q = s.getContext('2d'); for (const [w, h, col, k] of [[96, 12, c, .5], [78, 6, c, 1], [52, 3, '#fffbe8', .9]]) { const m = q.createRadialGradient(0, 0, 0, 0, 0, 1); m.addColorStop(0, col); m.addColorStop(.35, col + 'cc'); m.addColorStop(1, col + '00'); q.save(); q.globalAlpha = k; q.translate(96, 12); q.scale(w, h); q.fillStyle = m; q.fillRect(-1, -1, 2, 2); q.restore(); } return s; });
  function draw() {
    const u = unit(); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    for (const b of bits) {
      const a = Math.max(0, Math.sin(t * b.speed + b.turn)); if (a < .04) continue; const w = b.w * u * (.55 + a * .45), x = b.x * W + Math.sin(t * .5 + b.turn) * 7 * u, y = b.y * H;
      const hi = b.h * u * (.7 + a * .5); g.globalAlpha = a * b.a; g.drawImage(glints[b.c], x - w * .75, y - hi * 1.6, w * 1.5, hi * 3.2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  return {
    to(r, shut) {
      on = !!r; box.classList.toggle('on', on); if (!r) return; const u = unit(), px = 120 * u, py = 30 * u, w = r.w + px * 2, h = r.h + py * 2;
      if (Math.abs(w - W) > 1 || Math.abs(h - H) > 1) {
        W = w; H = h; [, g] = canvas(W, H, cv); const rnd = seeded('sun' + Math.round(h / u / 20)), n = Math.round(w * h / u / u / 620), foot = (r.h + py) / h;
        // low = under the words, where most of it lies. Behind the letters only a few faint ones
        bits = Array.from({ length: n }, () => { const low = rnd() < .74, x = .5 + (rnd() + rnd() - 1) * .48, y = low ? Math.min(.98, foot + (rnd() * 1.1 - .28) * py / h) : rnd() * foot, far = Math.abs(x - .5) * 2; return { x, y, w: (low ? 46 : 30) + rnd() * 90 * (1 - far * .6), h: (low ? 2.2 : 1.6) + rnd() * 2.4, a: (low ? .95 : .16) * (1 - far * .55), c: rnd() < .3 ? 0 : rnd() < .7 ? 1 : 2, speed: .7 + rnd() * 1.5, turn: rnd() * 6.3 }; });
      }
      box.classList.toggle('shut', shut); box.style.transform = `translate(${r.x - px}px,${r.y - py}px)`; box.style.width = W + 'px'; box.style.height = H + 'px'; draw();
    },
    update(dt) { if (!on || !g) return; t += dt; if ((wait -= dt) > 0) return; wait = .045; draw(); },
  };
}
// One stroke of a wet brush, pulled from left to right under the words: full where it starts, a few dry hairs where it ends.
function brush(host) {
  const box = el('tkStroke'), cv = document.createElement('canvas'), C = TALK_LOOKS.brush.stroke; box.append(cv); host.append(box); let key = '';
  function paint(w, h, fat, u, c, seed) {
    const [, g] = canvas(w, h, cv), rnd = seeded(seed), n = Math.round(fat / (1.15 * u)), mid = h / 2, bend = 5 * u; let run = 0, tone = 0; g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1) * 2 - 1, full = Math.sqrt(Math.max(0, 1 - k ** 4)); run += (rnd() - .5) * .5 - run * .25; tone += (rnd() - .5) * .6 - tone * .2;
      const x0 = (14 + (1 - full) * 46 + rnd() * 5) * u, x1 = w * (.985 - (1 - full) * .2 - Math.max(0, run) * .16 - rnd() ** 3 * .1), y = mid + k * fat / 2, at = t => [x0 + (x1 - x0) * t, y - Math.sin(t * 2.6) * bend + t * k * 2 * u];
      const shade = g.createLinearGradient(x0, 0, x1, 0), base = c[k < -.72 || tone > .32 ? 2 : k > .6 || tone < -.3 ? 0 : 1]; shade.addColorStop(0, base); shade.addColorStop(.62, base); shade.addColorStop(1, base + '00');
      g.strokeStyle = shade; g.globalAlpha = .9; g.lineWidth = 2.1 * u; g.beginPath(); g.moveTo(...at(0)); for (let t = .1; t <= 1.001; t += .1) g.lineTo(...at(t)); g.stroke();
    }
    g.globalAlpha = .55; g.strokeStyle = c[3]; for (const [k, a, b, l] of [[-.8, .05, .5, 1.6], [-.68, .2, .74, 1.1], [.86, .1, .42, 1.2]]) { g.lineWidth = l * u; g.beginPath(); for (let t = a; t <= b; t += .05) g.lineTo(w * t, mid + k * fat / 2 - Math.sin(t * 2.6) * bend); g.stroke(); }          // where it is still wet
  }
  return {
    to(r, shut) {
      if (!r) { box.classList.remove('on'); key = ''; return; }
      const k = [r.x, r.y, r.w, r.h].map(Math.round).join() + shut; if (k === key) return; key = k;
      const u = unit(), px = 52 * u, py = 22 * u, w = r.w + px * 2.6, h = r.h + py * 2; paint(w, h, r.h + 18 * u, u, shut ? ['#1a2738', '#26364a', '#33455c', '#7488a0'] : C, 'stroke' + Math.round(r.y / u / 30));
      box.style.transform = `translate(${r.x - px}px,${r.y - py}px)`; box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
    }, update() {},
  };
}
// The light of a lighthouse far off to the right. It swings from answer to answer. One soft picture, made once and then only moved.
function beam(host) {
  const box = el('tkBeam'), cv = document.createElement('canvas'), T = TALK_LOOKS.beam.ray; box.append(cv); host.append(box); let was = false;
  {
    const W = cv.width = 768, H = cv.height = 192, g = cv.getContext('2d'), I = g.createImageData(W, H), D = I.data, soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, rnd = seeded('ray'), grain = Array.from({ length: 40 }, () => [rnd() * 2 - 1, .03 + rnd() * .1, (rnd() - .6) * .1]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x / W, v = (y / H * 2 - 1) / (1 - X * (1 - T.end)), a = Math.abs(v), core = 1 - soft(T.core, T.core + .16, a), halo = (1 - soft(T.core, 1, a)) * .22, long = soft(0, T.tip, X); let streak = 0; for (const [m, w, k] of grain) streak += k * Math.exp(-(((v - m) / w) ** 2));
      const i = (y * W + x) * 4, light = Math.min(1, Math.max(core * (.9 + streak), halo) * long); D[i] = 255; D[i + 1] = 240 - 14 * (1 - core); D[i + 2] = 202 - 52 * (1 - core); D[i + 3] = light * 255 + (rnd() - .5) * 2;
    }
    g.putImageData(I, 0, 0);
  }
  return {
    to(r, shut) {
      box.classList.toggle('on', !!r); if (!r) { was = false; return; }
      const u = unit(), far = innerWidth + 4200 * u, from = r.home, y = r.y + r.h / 2, x0 = r.x - 210 * u, L = innerWidth + 60 * u - x0, a = Math.atan2(y - from, far - r.x - r.w / 2), tall = (r.h + 20 * u) / T.core / T.fit;
      if (!was) box.classList.add('now'); was = true; box.classList.toggle('shut', shut);
      box.style.width = L + 'px'; box.style.transform = `translate(${x0}px,${y}px) rotate(${-a}rad) scaleY(${tall / (200 * u)}) translate(0,-50%)`; box.style.height = 200 * u + 'px'; box.style.transformOrigin = `${r.x + r.w / 2 - x0}px 0`;
      if (box.classList.contains('now')) { void box.offsetWidth; box.classList.remove('now'); }
    }, update() {},
  };
}
export const createLight = (kind, host) => ({ sun, brush, beam })[kind](host);

// Dark ink washed over the picture by hand: full where the words stand, wide wet strokes along its edge. Painted small and soft, so it melts.
export function ink(cv, w, h, seed = 'foot') {
  const k = 1 / 3, W = cv.width = Math.ceil(w * k), H = cv.height = Math.ceil(h * k), wet = document.createElement('canvas'), out = cv.getContext('2d'), rnd = seeded(seed), C = TALK_LOOKS.brush.ink, foot = seed === 'foot'; cv.style.width = w + 'px'; cv.style.height = h + 'px'; wet.width = W; wet.height = H; const g = wet.getContext('2d');
  const base = foot ? g.createLinearGradient(0, H * .2, 0, H) : g.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [t, a] of foot ? [[0, 0], [.22, .34], [.42, .8], [.6, .93], [1, .96]] : [[0, .9], [.45, .84], [.72, .5], [1, 0]]) base.addColorStop(t, C[1] + Math.round(a * 255).toString(16).padStart(2, '0'));
  g.save(); g.fillStyle = base; if (foot) g.fillRect(0, 0, W, H); else { g.translate(W * .74, H * .5); g.scale(W * .62, H * .49); g.fillRect(-9, -9, 18, 18); } g.restore();
  const lay = (x0, y0, x1, y1, fat, a) => stroke(g, rnd, [x0, y0], [x1, y1], fat, C[Math.floor(rnd() * 3)], a, (rnd() - .5) * fat * .7);
  if (foot) for (let i = 0; i < 26; i++) { const d = rnd(), x = W * (rnd() * 1.1 - .25); lay(x, H * (.26 + d * .24), x + W * (.3 + rnd() * .4), H * (.24 + d * .24 + rnd() * .05), H * (.05 + rnd() * .09), .1 + d * .3); }
  else for (let i = 0; i < 30; i++) { const d = rnd() * 2 - 1, e = Math.sqrt(1 - d * d * .9), y = H * (.5 + d * .36); lay(W * (.74 - e * (.42 + rnd() * .14)), y, W * (.8 + rnd() * .3), y + H * (rnd() - .5) * .05, H * (.05 + rnd() * .08), .12 + rnd() * .26); }
  out.filter = `blur(${(H * .012).toFixed(1)}px)`; out.drawImage(wet, -W * .04, foot ? 0 : -H * .04, W * 1.08, H * 1.08); out.filter = 'none';          // once for all of it: one blur for every stroke would take half a second
}
