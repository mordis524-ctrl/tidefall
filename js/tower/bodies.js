// WHO LIVES IN THE TOWER, made in code. BODIES[name]() -> { root, pose(state, k, moving 0..1, clock, extra) }: looks only, all of them our own.
//   state  what he's doing ('idle', 'wind', ...), k = how far he is with it (0..1). Every pose is a set of target angles; `glide` moves there softly.
import * as T from 'three';
import { made, spin, roll } from './props.js';

const BRASS = '#e0a530', INK = '#2a1d3a';
export function parts(root) { const all = {}; return { all, add(name, x, y, z, draw, parent = root, ink = .016) { const g = new T.Group(); g.position.set(x, y, z); if (draw) g.add(made(draw, ink)); parent.add(g); return all[name] = g; } }; }
// targets {part: [rx, ry, rz, dx, dy, dz]}; what isn't named goes home. rate = how quick
export function glider(all) { const home = {}; for (const k in all) home[k] = all[k].position.clone(); return (to, rate, dt) => { const q = 1 - Math.exp(-dt * rate); for (const k in all) { const [a = 0, b = 0, c = 0, x = 0, y = 0, z = 0] = to[k] || [], o = all[k], h = home[k]; o.rotation.x += (a - o.rotation.x) * q; o.rotation.y += (b - o.rotation.y) * q; o.rotation.z += (c - o.rotation.z) * q; o.position.x += (h.x + x - o.position.x) * q; o.position.y += (h.y + y - o.position.y) * q; o.position.z += (h.z + z - o.position.z) * q; } }; }
const eyes = (put, x, y, z, r, look = '#1c1230') => { for (const s of [-1, 1]) { put('ball', '#fffaf0', [s * x, y, z], [r, r * 1.12, r * .6]); put('ball', look, [s * x * .96, y - r * .05, z + r * .42], [r * .5, r * .62, r * .3]); put('ball', '+#ffffff', [s * x * .96 + r * .18, y + r * .25, z + r * .66], r * .15); } };

export const BODIES = {
  // MR. BRISTLE: a brush with manners. Stiff golden bristles all around, a doorman's cap, polished boots, a broom that is taller than he is
  bristle() {
    const root = new T.Group(), P = parts(root), body = P.add('body', 0, .44, 0, (put, line) => {
      put('ball', '#b8782e', [0, 0, 0], [.27, .31, .24]);
      for (let j = 0; j < 6; j++) { const y = -.24 + j * .09, r = Math.sqrt(Math.max(.02, 1 - (y / .33) ** 2)); spin(13 + (j % 2), (a, i) => { const f = Math.cos(a); if (f > .55 && j > 2) return; const x = Math.sin(a) * .25 * r, z = f * .22 * r; put('cone', ['#e8b45a', '#d89a3e', '#f4cc7c'][(i + j) % 3], [x * 1.18, y + .02, z * 1.18], [.034, .17, .034], [Math.cos(a) * 1.25, 0, -Math.sin(a) * 1.25]); }, j * .24); }
      put('ball', '#f6cfa0', [0, .09, .14], [.17, .14, .11]); });
    const head = P.add('head', 0, .1, .02, (put, line) => { eyes(put, .068, .03, .225, .046); put('ball', '#e8947a', [0, -.02, .26], [.034, .03, .034]); for (const s of [-1, 1]) { put('ball', '#fff2dc', [s * .06, -.055, .24], [.07, .032, .035], [0, 0, -s * .35]); put('ball', '#fff2dc', [s * .125, -.075, .215], [.04, .02, .024], [0, 0, s * .4]); line('#7a4a1c', [[s * .035, .1, .25], [s * .11, .105, .225]], .014); } }, body);
    P.add('cap', 0, .3, -.01, (put, line) => { put('rod', '#2f6f92', [0, .0, 0], [.2, .09, .19]); put('rod', '#3d86ac', [0, .075, -.005], [.235, .06, .22]); put('rod', BRASS, [0, -.03, 0], [.205, .025, .195]); put('half', INK, [0, -.055, .15], [.15, .03, .12], [.28, 0, 0]); put('ball', BRASS, [0, .02, .19], [.04, .04, .02]); }, body, .012);
    for (const s of [-1, 1]) { P.add(s < 0 ? 'legR' : 'legL', s * .11, .2, 0, (put, line) => { line('#7a4a1c', [[0, 0, 0], [0, -.13, 0]], .035); put('ball', INK, [0, -.15, .04], [.07, .05, .11]); put('ball', '#8a80b8', [-.015, -.125, .09], [.02, .01, .025]); });
      P.add(s < 0 ? 'armR' : 'armL', s * .25, .02, .04, (put, line) => { line('#d89a3e', [[0, 0, 0], [s * .1, -.09, .06], [s * .08, -.12, .17]], .032); put('ball', '#fff6e4', [s * .08, -.12, .2], .052); }, body); }
    const broom = P.add('broom', -.08, -.12, .2, (put, line) => { line('#a8713f', [[0, -.28, 0], [0, .95, 0]], .02); put('box', '#8a4a34', [0, -.32, 0], [.36, .08, .1]); put('box', BRASS, [0, -.27, 0], [.12, .06, .11]); for (let i = 0; i < 11; i++) put('cone', i % 2 ? '#f0cc7c' : '#d8a448', [-.165 + i * .033, -.43, .012 * ((i % 3) - 1)], [.022, .19, .04], [Math.PI, 0, 0]); }, P.all.armR);
    const glide = glider(P.all); let last = 0;
    return { root, broom, pose(state, k, v, t) {
      const dt = Math.min(.1, Math.max(.001, t - last)); last = t; const s = Math.sin(t * 11) * v, b = Math.sin(t * 2.1), W = { legR: [s * .9], legL: [-s * .9], body: [0, 0, s * .09, 0, Math.abs(s) * .03 + b * .008], armL: [b * .06], armR: [-.05 + b * .04], cap: [0, 0, 0], head: [0, Math.sin(t * .8) * .1] };
      if (state === 'nod') Object.assign(W, { body: [.16 + .16 * Math.sin(t * 9)], armR: [0, 0, 0] });
      if (state === 'count') W.head = [.32, 0, 0];
      if (state === 'broomWind') Object.assign(W, { body: [0, 1.15 * k, 0, 0, .02], armR: [-1.1 * k, .5 * k, -.6 * k], armL: [-1, 0, .5], broom: [-.9 * k, 0, .3 * k] });
      if (state === 'broom') Object.assign(W, { body: [.1, 1.2 - k * 3.4, 0], armR: [-1.5, 0, -.2], broom: [-1.5, 0, 0], armL: [-1.2] });
      if (state === 'shakeWind') Object.assign(W, { body: [-.35 * k, 0, 0, 0, .05 * k], armR: [-2.6 * k], armL: [-2.6 * k], broom: [.4] });
      if (state === 'shake') Object.assign(W, { body: [.4, 0, Math.sin(t * 40) * .05], armR: [-1.1 + Math.sin(t * 38) * .6], armL: [-1.1 + Math.sin(t * 38) * .6], broom: [.4] });
      if (state === 'bumpWind') Object.assign(W, { body: [.75 * k, 0, Math.sin(t * 34) * .04 * k, 0, -.05 * k, -.14 * k], legR: [Math.sin(t * 26) * .8 * k], legL: [-Math.sin(t * 26) * .8 * k], armR: [1.1 * k], armL: [1.1 * k], head: [-.4 * k] });
      if (state === 'bump') Object.assign(W, { body: [1.05, 0, 0, 0, -.04], legR: [Math.sin(t * 40)], legL: [-Math.sin(t * 40)], armR: [1.4], armL: [1.4], head: [-.5] });
      if (state === 'sit' || state === 'dizzy') Object.assign(W, { body: [-.1, 0, state === 'dizzy' ? Math.sin(t * 5) * .16 : 0, 0, -.2], legR: [-1.35, .25, 0, 0, -.12, .05], legL: [-1.35, -.25, 0, 0, -.12, .05], armR: [.1, 0, -.4], broom: [1.2, 0, 0, 0, -.1], cap: state === 'dizzy' ? [.1, 0, .5, .05, .02] : [0, 0, Math.max(0, .4 - k * .4)] });
      if (state === 'flat') Object.assign(W, { body: [Math.PI / 2, 0, 0, 0, -.3, 0], legR: [1.2, 0, 0, 0, -.12, -.3], legL: [1.2, 0, 0, 0, -.12, -.3], armR: [-2.7, 0, -.6], armL: [-2.7, 0, .6], cap: [0, 0, 0, .5, -.1, .25], broom: [.3, 0, .8] });
      glide(W, /Wind|flat|sit/.test(state) ? 14 : 22, dt); body.scale.y += ((state === 'flat' ? 1.35 : 1) - body.scale.y) * Math.min(1, dt * 8); body.scale.z += ((state === 'flat' ? .4 : 1) - body.scale.z) * Math.min(1, dt * 8);
    } };
  },
};
