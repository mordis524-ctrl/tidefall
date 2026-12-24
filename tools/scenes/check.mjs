// Every story scene, without a browser:   node tools/scenes/check.mjs
// 1. nothing leads nowhere, everybody exists, never four lines in a row   2. it plays to its end with every answer, and skipped too
// 3. the camera never stands inside somebody and sees who it should
import fs from 'fs';
import { createRun, faults } from '../../js/scenes/run.js';
import { framing } from '../../js/scenes/camera.js';
// the moves by name, read from the file (it needs three.js, this check doesn't)
const moves = new Set([...fs.readFileSync(new URL('../../js/scenes/gestures.js', import.meta.url), 'utf8').split('export const MOVES={')[1].split('\n};')[0].matchAll(/^  (\w+):\{/gm)].map(m => m[1]));
const dir = new URL('../../js/data/scenes/', import.meta.url); let bad = 0, n = 0; const no = t => { bad++; console.log('  ' + t); };
function play(scene, first, skip) {
  let over = false, lines = 0, time = 0; const run = createRun(scene, { begin(b, k) { if (k === 'say') { lines++; if (b.choices) return null; } let t = 0; const j = { done: () => (t += 1) > 3, cut() { t = 9; } }; return ['world', 'sfx'].includes(k) ? null : j; }, pick() {} }, () => { over = true; });
  run.start(); while (!over && time++ < 5000) { if (run.asking) run.answer(first); else if (skip) run.skip(); else run.update(.1); } return { over, lines };
}
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) for (const s of (await import(new URL(f, dir))).SCENES || []) {
  n++; for (const x of faults(s, null, moves)) no(x);
  const most = Math.max(1, ...s.beats.map(b => b.choices?.length || 0));
  for (let a = 0; a < most; a++) for (const skip of [false, true]) { if (s.beats.some(b => b.choices && !b.choices[a])) continue; if (!play(s, a, skip).over) no(`${s.id}: never ends with answer ${a + 1}${skip ? ', skipped' : ''}`); }
}
const P = { a: { x: 0, z: 0, y: 2, eyes: 1.5, yaw: 0 }, b: { x: 1.4, z: 1, y: 2.2, eyes: 1.6, yaw: 3 } }, far = (p, q) => Math.hypot(p[0] - q.x, p[2] - q.z);
for (const size of ['close', 'mid', 'wide', 'over', 'two']) for (const side of [1, -1]) { const c = framing({ on: 'a', with: ['over', 'two'].includes(size) ? 'b' : undefined, size, side }, id => P[id]); if (far(c.from, P.a) < .8 || far(c.from, P.b) < .35) no(`${size}: the camera stands inside somebody`); if (c.from.some(isNaN)) no(size + ': no place'); }
const wall = framing({ on: 'a', size: 'mid' }, id => P[id], p => p[0] < 0); if (wall.from[0] >= 0) no('a wall does not send the camera to the other side');
if (!faults({ id: 'x', beats: [{ say: 'a', text: '1' }, { say: 'a', text: '2' }, { say: 'a', text: '3' }, { say: 'a', text: '4' }] }).length) no('four lines in a row are not noticed');
console.log(bad ? bad + ' faults' : `Scenes OK: ${n}`); process.exit(bad ? 1 : 0);
