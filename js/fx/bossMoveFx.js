// WATER THAT SHOOTS OUT OF THE FLOOR where a boss's shape has hit (js/boss/dance.js). Two draws, however many places: the jets and their drops.
//   points = [[x, z, k], ...] seen from the middle; k (0 to 1) = how late this one comes, so a line runs outward and a circle opens up
import * as T from 'three';
import { batch, countOf, frac, pulse, sat, tint } from './bossFx.js';
let jet = null;
function jetShape() {   // a leaning flame of water: dark foot, bright body, white tip
  if (jet) return jet.clone(); jet = new T.LatheGeometry([[.5, 0], [.62, .1], [.4, .36], [.46, .58], [.24, .84], [0, 1]].map(([x, y]) => new T.Vector2(x, y)), 9);
  const p = jet.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y < .5 ? y * 1.1 : .55 + (y - .5) * .9; c.push(k, k, k); } jet.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return jet.clone();
}
function waterJets({ group, s }) {
  const pts = s.points || [[0, 0, 0], [1, 0, .5], [-1, 0, 1]], n = countOf(pts.length), geo = jetShape(), col = geo.attributes.color, foot = tint(s.shadow), body = tint(s.color, s.glow), tip = tint(s.foam, s.glow), c = new T.Color();
  for (let i = 0; i < col.count; i++) { const k = col.getX(i); c.copy(foot).lerp(body, Math.min(1, k * 1.9)).lerp(tip, sat((k - .55) / .45)); col.setXYZ(i, c.r, c.g, c.b); }
  const jets = batch(group, geo, 0xffffff, n, { vertexColors: true, opacity: .94 }, 3), drops = batch(group, new T.OctahedronGeometry(), tint(s.foam, s.glow), n * 2, {}, 3);
  return k => {
    const age = i => sat((k - pts[i][2] * s.run) / (1 - s.run));
    jets(k > .8 ? (1 - k) * 5 : 1, (o, i) => { const a = age(i), up = a <= 0 ? 0 : Math.min(1, a * 7) * (1 - sat((a - .3) / .7) ** 1.6), w = s.wide * (.75 + .5 * frac(i * .618)); o.position.set(pts[i][0], .04, pts[i][1]); o.rotation.set(.2 * Math.sin(i * 2.1), i * 1.7, .2 * Math.cos(i * 1.3)); o.scale.set(w * (.6 + .5 * a), Math.max(.001, s.height * (.7 + .6 * frac(i * .37)) * up), w * (.6 + .5 * a)); });
    drops(k > .8 ? (1 - k) * 5 : 1, (o, j) => { const i = j >> 1, a = age(i), d = .25 + .7 * a, q = j * 2.4; o.position.set(pts[i][0] + Math.sin(q) * d, .1 + s.height * 1.25 * pulse(a) * (.6 + .4 * frac(j * .53)), pts[i][1] + Math.cos(q) * d); o.rotation.set(j + k * 6, q, 0); o.scale.setScalar(a <= 0 || a >= 1 ? .0001 : .1 * (1 - a * .6)); });
  };
}
export const bossMoveFx = { waterJets };
