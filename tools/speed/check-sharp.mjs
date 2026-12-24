// Plays evenings with js/graphics/autoSharp.js: node tools/speed/check-sharp.mjs
import { createAutoSharp } from '../../js/graphics/autoSharp.js'; import { SHARP } from '../../js/data/sharpness.js';
let bad = 0; const ok = (n, y, m = '') => { if (!y) bad++; console.log((y ? 'ok    ' : 'WRONG ') + n, m); };
let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
// a computer: code = ms of game work, dots = ms the card needs at full sharpness (both can change over time), hz = its screen
function evening(sec, { code = 4, dots, hz = 60, free = () => true, hic = 0 }) { const s = createAutoSharp(); let t = 0, changes = 0, sum = 0, n = 0, late = 0; const log = [[0, 0]], at = [];
  while (t < sec) { const d = (typeof dots === 'function' ? dots(t) : dots) * SHARP.steps[s.step] ** 2, c = typeof code === 'function' ? code(t) : code, work = Math.max(c, d) * (.93 + rnd() * .14), v = 1000 / hz; let ms = Math.ceil(work / v - .02) * v; if (hz > 60) ms = Math.max(v, work); if (rnd() < hic) ms = 250;
    t += ms / 1000; sum += ms; n++; if (ms > 20) late++; const f = free(t), was = s.step; if (s.frame(ms, t, f)) { changes++; log.push([+t.toFixed(0), s.step]); if (!f) at.push(t); } }
  return { changes, fps: Math.round(1000 * n / sum), late: late / n, step: s.step, log, at }; }
let e = evening(300, { dots: 10 }); ok('a fast computer is left alone', e.changes === 0, e.fps + ' FPS');
e = evening(300, { dots: 8, hz: 144 }); ok('a fast one with a fast screen too', e.changes === 0, e.fps + ' FPS');
e = evening(300, { dots: 24 }); ok('a slow card gets softer and reaches 60', e.fps > 55 && e.step > 0 && e.changes <= 8, JSON.stringify(e.log) + ' ' + e.fps);
e = evening(300, { dots: 60 }); ok('a very slow card goes far down and stays there', e.step >= 2 && e.fps >= 26 && e.changes <= 9, JSON.stringify(e.log) + ' ' + e.fps);
e = evening(400, { dots: t => t > 60 && t < 120 ? 26 : 9 }); ok('a big fight: softer, and sharp again after it', e.step === 0 && e.log.some(l => l[1] > 0), JSON.stringify(e.log));
e = evening(600, { dots: 8, code: 28 }); ok('the game code is slow: dots are given back', e.step === 0 && e.changes <= 24, JSON.stringify(e.log));
e = evening(300, { dots: 10, hz: 30 }); ok('a screen that only shows 30 stays sharp', e.step === 0, JSON.stringify(e.log));
e = evening(300, { dots: 10, hic: .01 }); ok('hiccups alone change nothing', e.changes === 0);
e = evening(200, { dots: 30, free: t => t > 40 }); ok('never while a boss enters', e.at.length === 0 && e.log[1][0] >= 40, JSON.stringify(e.log));
e = evening(900, { dots: 17.6, hz: 60 }); ok('right on the edge: no pumping', e.changes <= 16, e.changes + ' changes in 15 minutes ' + JSON.stringify(e.log));
console.log(bad ? bad + ' wrong' : 'all good');
