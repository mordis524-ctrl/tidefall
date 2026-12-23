// NOBODY MISSES IT: nothing. You see nothing. A button rolls across the floor, the light blinks three times, and something is gone.
import { back, bump, mix, out3, sat, seg, smooth } from '../paint.js';
const TAU = Math.PI * 2;
export default K => {
  const C = K.F.colors, T = K.T, V = new T.Vector3();
  const button = new T.Group(); K.group.add(button); const disc = K.sculpt(s => { s.lathe(['#a86f26', '#f2c566'], [0, 0, 0], [[0, -.06], [.34, -.07], [.43, -.03], [.44, .03], [.4, .08], [.33, .07], [.29, .02], [0, .015]], [0, 0, 0], 1, 28); s.ring('#ffe29a', [0, .07, 0], .385, .035, [1.57, 0, 0], TAU, 32); s.cyl('#1c1028', [0, .02, 0], .085, .03); s.ball('#fff3c8', [-.24, .075, -.22], [.07, .02, .04], [0, .7, 0]); }); button.add(disc);
  const bag = new T.Group(); K.group.add(bag); const purse = K.sculpt(s => {
    s.tube(['#5b2347', '#a8467a'], [[0, .02, 0, .5, 1.25], [0, .3, 0, .47, 1.25], [0, .56, 0, .3, 1.35], [0, .7, 0, .22, 1.7]], 18, 12); s.ring('#f2c566', [0, .7, 0], .3, .04, [1.57, 0, 0]); for (const x of [-1, 1]) s.ball(['#e8a93a', '#ffe9a8'], [x * .06, .78, .02], .075); s.ring('#7a3a5e', [0, .82, .0], .3, .035, [0, 0, 0], Math.PI, 20);
    for (const [x, y, c] of [[-.3, .3, '#8fd6a0'], [.12, .18, '#f2c566'], [.34, .38, '#ff9d8a'], [-.08, .42, '#cfe8ff']]) { s.cyl(c, [x, y, .47 - Math.abs(x) * .22 - (y > .35 ? .06 : 0)], .085, .04, [1.45, x * .9, 0]); } }); bag.add(purse);
  const things = { weapon: K.sculpt(s => { s.slab(['#8fa6c4', '#f2f8ff'], [[-.09, 0], [-.1, -.8], [0, -1], [.09, -.8], [.09, 0]], .04); s.box(['#c98a34', '#ffe29a'], [0, .04, 0], [.44, .09, .12]); s.cyl('#5b2f3c', [0, .2, 0], .05, .28); s.ball('#ffd878', [0, .37, 0], .08); }), armor: K.sculpt(s => { s.lathe(['#7a3a2a', '#d98a4a'], [0, .1, 0], [[0, .12], [.3, .08], [.42, 0], [.42, -.05], [0, -.05]], [1.57, 0, 0], 1, 24); s.ball('#f2c566', [0, .1, .13], [.12, .12, .07]); s.ring('#f2c566', [0, .1, 0], .41, .035); }), trait: K.sculpt(s => { s.ring('#f2c566', [0, 0, 0], .24, .05, [1.57, 0, 0]); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; s.cone(['#e8a93a', '#fff0b8'], [Math.sin(q) * .24, .16, Math.cos(q) * .24], .07, .26); s.ball(i % 2 ? '+#ff7a9a' : '+#7affe0', [Math.sin(q) * .24, .31, Math.cos(q) * .24], .045); } }) }; things.nerve = things.trait;
  for (const k of ['weapon', 'armor', 'trait']) bag.add(things[k]); for (const o of [...bag.children]) o.visible = false;
  const pool = K.mark(2.9, `float w = tex(p * .07).r - .5, k = r / 1.75 + w * .12, f = 1. - smoothstep(.62, 1.04, k); return vec4((mainC * .1 + hot * .15) * f * (.7 + .5 * (1. - k)) + hot * band(k, .93, .06) * .05, 0.);`), bits = K.dots(90); let fx = {}, e = null, from = 1;
  // a lazy curve that ends in a circle, like buttons do
  const path = (k, out) => { const q = 1 - k; return out.set(from * (q * 8.5 + .95 * Math.cos(k * 5.2) * k + .25), 0, 1.15 + 2.3 * q * Math.sin(k * 3.2) + .3 * Math.sin(k * 5.2)); };
  return {
    start(c) { fx = {}; e = c.foes[0]; from = c.seed % 2 ? 1 : -1; c.stay = true; K.sfx('hush'); },
    update(t, dt, c) {
      const B = c.B, [b1, b2, b3] = B.blinks, D = .075, alive = c.sway.alive(e), back2 = B.blow + c.P.gone, shut = B.blinks.some(b => Math.abs(t - b) < D), y = e ? e.g.position : null, ex = y ? y.x - c.x : 0, ez = y ? y.z - c.z : 0, size = e?.def?.size || 1;
      if (!alive && !fx.over) { fx.over = t; } const done = fx.over !== undefined ? fx.over : back2 + .9; if (t > Math.max(done + .1, fx.over !== undefined ? 0 : 0)) { c.stay = false; if (t < c.f.seconds) c.t = c.f.seconds; }
      // rolling, wobbling, lying down
      const k = seg(t, B.roll, B.stop), kk = 1 - (1 - k) ** 1.35, spin = t - B.stop, wob = spin > 0 ? Math.exp(-spin * 3.4) : 1; path(kk, V); const x = V.x, z = V.z; path(Math.min(1, kk + .01), V); const way = Math.atan2(V.x - x, V.z - z);
      if (t < b3 + .02) { button.visible = t > B.roll; button.position.set(x, spin < 0 ? .46 : mix(.09, .46, wob * (spin < .75 ? 1 : 0) * .95), z); button.rotation.set(0, spin < 0 ? way : way + spin * 9 * (1 + spin * 1.5) * (spin < .75 ? 1 : 0), 0); disc.rotation.set(spin < 0 ? kk * 24 : 0, 0, spin < 0 ? Math.PI / 2 : Math.PI / 2 * Math.min(1, wob * 1.1) * (spin < .75 ? 1 : 0), 'ZXY'); disc.scale.setScalar(1.25); }
      else { // it hangs over whoever was robbed, for as long as the thing is gone
        const s = back(seg(t, b3 + .1, b3 + .45)) * (1 - seg(t, back2, back2 + .2)); button.visible = alive && s > .01; button.position.set(ex, 2.35 * size + (e?.lift || 0) + .5 + .07 * Math.sin(t * 2.6), ez); button.rotation.set(.65, t * 2.2, 0); disc.rotation.set(Math.PI / 2, 0, 0); disc.scale.setScalar(.62 * s + .001); }
      if (k > 0 && !fx.r) { fx.r = 1; K.sfx('roll'); } if (spin > 0 && !fx.t) { fx.t = 1; K.sfx('tink'); }
      // the bag that wasn't there
      const bx = ex - from * (1.15 + .45 * size), bz = ez + .75; bag.position.set(bx, 0, bz); purse.visible = t >= b1 && t < b3; purse.rotation.y = -.25 * from; const took = c.took || 'weapon', thing = things[took]; for (const q of ['weapon', 'armor', 'trait']) things[q].visible = t >= b2 && t < b3 && things[q] === thing;
      if (t >= b2) { const q = seg(t, b2 + D, b2 + D + .16); thing.position.set(.05, 1.05, 0); thing.rotation.set(0, .3, took === 'weapon' ? -.35 : -.2); thing.scale.setScalar(took === 'trait' || took === 'nerve' ? 1.25 : 1.35); purse.scale.set(1 + .1 * bump(q), 1 - .12 * bump(q), 1); } bag.scale.setScalar(1.4);
      B.blinks.forEach((b, i) => { if (t >= b - D && !fx['b' + i]) { fx['b' + i] = 1; K.sfx('blink'); if (i === 1) K.sfx('clasp'); } });
      const lamp = seg(t, 0, .35) * (1 - seg(t, b3 + .35, b3 + 1)); // the light follows the button, then waits by the feet
      const lx = t < B.stop ? x : mix(x, mix(ex, bx, .5), smooth(seg(t, B.stop + .15, b1 - .1))), lz = t < B.stop ? z : mix(z, ez + .25, smooth(seg(t, B.stop + .15, b1 - .1))), h = K.hero(), dark = shut ? mix(.9, .99, K.soft) : .74; pool.position.x = lx; pool.position.z = lz; pool.at(t, K.fade * lamp * (shut ? 1 - K.soft : 1));
      K.dusk(dark * lamp, shut && K.soft === 1 ? [] : [{ x: lx, z: lz, y: .15, r: t < B.stop ? 1.9 : 2.9, k: 1 }, { x: h.x, z: h.z, r: 1, k: .45 }]); if (t < b3 + .4) K.look(lx * .6, lz * .6, mix(1, 1.14, smooth(seg(t, .2, B.stop))), .55);
      if (t >= b3 + .28 && !fx.q && alive) { fx.q = 1; K.say('…?', { over: [ex, 2.5 * size + 1.1, ez], small: true, seconds: 1.1 }); }
      if (t >= B.line + .25 && !fx.l) { fx.l = 1; K.say(c.f.line, { over: [bx - from * 2.6, 1.9, bz + 1.1], voice: 'tansy', seconds: 2.5 }); }
      if (t >= back2 && alive && !fx.p) { fx.p = 1; K.sfx('polish'); for (let n = 0; n < 14; n++) { const q = n / 14 * TAU; bits.add({ at: [ex + Math.sin(q) * .7 * size, 1.2 + Math.cos(q) * .7, ez + .5], v: [Math.sin(q) * .9, Math.cos(q) * .9 + .4, 0], wait: n * .025, life: .7, size: [.15, .5], color: [1.4, 1.3, .9], shape: 'star', glow: .8, spin: 3 }); } K.say('Oh!', { over: [ex, 2.5 * size + .4, ez], small: true, seconds: .8 }); }
    },
  };
};
