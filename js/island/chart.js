// START ISLAND: its picture on the map and the minimap, drawn once from the same numbers as the ground.
import { PLAN, PAINT } from '../data/startIsland.js';
import { look, sandy } from './shape.js';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function chart([l, t, r, b], size) {
  const s = size / Math.max(r - l, b - t), W = Math.ceil((r - l) * s), H = Math.ceil((b - t) * s), el = document.createElement('canvas'); el.width = W; el.height = H; const g = el.getContext('2d'), im = g.createImageData(W, H), P = PAINT;
  const sand = rgb(P.sand.mid), sun = rgb(P.sand.sun), low = rgb('#2f9d70'), high = rgb('#8fd46f'), path = rgb(P.path.sun), rock = rgb('#8d78bd'), shoal = rgb('#53cfc1'), foam = rgb('#e8fff6');
  for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k += 4) {
    const x = l + i / s, z = t + j / s, c = look('coast', x, z), n = .5 + .25 * Math.sin(x * .9 + z * .5) + .25 * Math.sin(z * 1.1 - x * .6); if (c < -3) continue;
    let q = c < 0 ? shoal : mix(rock, mix(sand, sun, n), sandy(x, z)), a = c < 0 ? 200 * sm(-3, -.3, c) : 255; if (c > -.5 && c < .3) { q = mix(q, foam, .8); a = Math.max(a, 230); }
    const grass = sm(-.1, .15, look('lawn', x, z)); q = mix(q, mix(low, high, n), grass); if (c > 0) q = mix(q, path, sm(.1, -.1, look('path', x, z)) * grass * .95); const kn = look('knoll', x, z); if (kn > -.8 && kn < .1) q = mix(q, rock, .85);
    im.data.set([...q, a], k);
  }
  g.putImageData(im, 0, 0); g.scale(s, s); g.translate(-l, -t); g.lineJoin = 'round';
  const box = (x, z, w, d, fill, edge) => { g.fillStyle = fill; g.strokeStyle = edge; g.lineWidth = .35; g.beginPath(); g.roundRect(x - w / 2, z - d / 2, w, d, .5); g.fill(); g.stroke(); }, dot = (x, z, q, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, z, q, 0, 7); g.fill(); };
  for (const { at: [x, z], size: [w, d] } of Object.values(PLAN.plots)) box(x, z, w, d, '#f2d6bd', '#9a86b8');
  dot(...PLAN.wish.at, PLAN.wish.r, '#a48cc2'); dot(...PLAN.wish.at, PLAN.wish.r - .6, '#93603f'); const D = PLAN.dock; box(D.x, (D.z0 + D.z1) / 2, 2.6, D.z1 - D.z0, '#c98148', '#7a4338');
  dot(...PLAN.plaza.at, PLAN.plaza.r, '#fbe6cb'); dot(...PLAN.plaza.at, PLAN.plaza.r - .6, '#2fa9b4'); dot(...PLAN.plaza.at, 1.1, '#ffcf6a');
  dot(12.6, -18.6, 2.9, '#5a4a86'); dot(12.6, -18.6, 2.4, '#fff4e4'); dot(12.6, -18.6, 1.6, '#e85a4c'); dot(12.6, -18.6, .8, '#ffd36e');
  for (const [x, z] of [[-20.2, 5], [21, 5.6], [-21.6, -8.8], [-8, -18.8]]) { dot(x + .4, z + .8, 2.7, '#1b5a5a88'); dot(x, z, 2.6, '#d83f86'); dot(x - .4, z - .6, 1.8, '#ff9ccc'); }
  return el;
}
