// DANGER MARKS, the drawing: our own "tide seal", painted once in code. Colors: SEAL in js/data/bossMarks.js. No three.js here.
//   boss    a plain solid skull (the owner, Dec 28: the red one with horns and a crack couldn't be read). Only its color changes: white = a fair fight,
//           orange = risky, red = far too strong. No horns, no crack, no thorns, please don't add any
//   elite   a small kite of pearl: white, orange, red, the same shape · ready = the old crack filled with gold, small rays around it
//   sealCanvas(kind, state, px, { part, mono })   one seal on its own canvas. part: 'whole' | 'rays' (the moment somebody is no longer too strong)
//   sealSheet(cell)                               all of them on one canvas, 4 x 2 (CELL[kind][state] = which one): the game's one picture
import { SEAL } from '../data/bossMarks.js';

export const STATES = ['fair', 'risky', 'crushing', 'ready'];
export const CELL = { boss: { fair: 0, risky: 1, crushing: 2, ready: 3 }, elite: { fair: 4, risky: 5, crushing: 6, ready: 7 } };
const INK = .085, INK_BOSS = .1;                              // outline, in units (the picture is 2 units wide)
const SMALL = .8;                              // the whole seal inside its rays, and in the healing moment
const CY = .17, R = .55;                       // the medallion: middle and radius
const make = px => { const c = document.createElement('canvas'); c.width = c.height = px; return c; };
const path = d => new Path2D(d);

// ---------- shapes (units: -1 to 1, y down) ----------
// the skull: a wide round head, cheeks that come in, a short jaw with two gaps for the teeth. Eyes and nose are holes, painted in ink
const SKULL = 'M0 -.9 C.52 -.9 .86 -.56 .86 -.1 C.86 .18 .74 .38 .54 .48 L.5 .84 C.49 .9 .45 .93 .39 .93 L-.39 .93 C-.45 .93 -.49 .9 -.5 .84 L-.54 .48 C-.74 .38 -.86 .18 -.86 -.1 C-.86 -.56 -.52 -.9 0 -.9 Z';
const HOLES = ['M-.68 -.02 C-.68 -.26 -.52 -.36 -.36 -.34 C-.18 -.32 -.1 -.18 -.12 .02 C-.14 .2 -.26 .28 -.42 .27 C-.58 .26 -.68 .16 -.68 -.02 Z', 'M.68 -.02 C.68 -.26 .52 -.36 .36 -.34 C.18 -.32 .1 -.18 .12 .02 C.14 .2 .26 .28 .42 .27 C.58 .26 .68 .16 .68 -.02 Z', 'M0 .22 L.12 .46 L-.12 .46 Z', 'M-.21 .66 L-.13 .66 L-.13 1 L-.21 1 Z', 'M.13 .66 L.21 .66 L.21 1 L.13 1 Z'];
const KITE = 'M0 -.92 C.14 -.55 .34 -.24 .6 -.06 C.34 .2 .14 .56 0 .94 C-.14 .56 -.34 .2 -.6 -.06 C-.34 -.24 -.14 -.55 0 -.92 Z';
const CRACK = [[.12, -1.1], [.16, -.5], [-.13, -.2], [.16, .1], [-.12, .4], [.02, 1.1]];

const lineTo = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); };
// ---------- paint, without the outline ----------
function shapes(kind) { return kind === 'boss' ? [SKULL] : [KITE]; }
function body(g, kind, state) {
  const C = SEAL[state], G = g.createLinearGradient(-.35, -.8, .3, .9); G.addColorStop(0, C.light); G.addColorStop(.42, C.body); G.addColorStop(1, C.dark);
  if (kind === 'boss') { g.fillStyle = C.body; g.fill(path(SKULL)); g.fillStyle = SEAL.ink; for (const d of HOLES) g.fill(path(d)); return; }          // one flat color, so it reads at 20 pixels
  const all = shapes(kind); g.fillStyle = G; for (const d of all) g.fill(path(d));
  // facets: a lit left side, a deep right one, and a round pearl in the middle
  g.save(); g.clip(path(KITE)); g.fillStyle = C.dark; g.globalAlpha = .55; lineTo(g, [[0, -.95], [.7, -.06], [0, .95], [.1, -.06]]); g.fill(); g.globalAlpha = state === 'crushing' ? .3 : .8; g.fillStyle = C.light; lineTo(g, [[0, -.95], [-.7, -.06], [-.13, -.06]]); g.fill(); g.restore();
  g.fillStyle = C.wave; g.beginPath(); g.arc(0, -.04, .25, 0, 7); g.fill(); const P = g.createRadialGradient(-.06, -.11, .01, 0, -.04, .2); P.addColorStop(0, '#ffffff'); P.addColorStop(.5, C.light); P.addColorStop(1, C.body); g.fillStyle = P; g.beginPath(); g.arc(0, -.04, .17, 0, 7); g.fill();
}
function seam(g) {
  g.save(); g.clip(path(KITE)); g.lineJoin = 'miter'; g.strokeStyle = SEAL.ready.wave; g.lineWidth = .24; lineTo(g, CRACK); g.stroke(); g.strokeStyle = SEAL.ready.seam; g.lineWidth = .13; lineTo(g, CRACK); g.stroke(); g.restore();
}
// short rays that stand clear of the seal, so the outline reads as a small sun. None where the crown is.
function rays(g) {
  g.fillStyle = SEAL.ready.body; for (let i = 2; i < 9; i++) { const long = i % 2 ? .0 : .07;
    g.save(); g.translate(0, .06); g.rotate(i * Math.PI / 5); g.beginPath(); g.moveTo(-.085, -.7); g.quadraticCurveTo(-.05, -.86, 0, -.93 - long); g.quadraticCurveTo(.05, -.86, .085, -.7); g.quadraticCurveTo(0, -.66, -.085, -.7); g.fill(); g.restore(); }
}

// One seal's paint. part: see the top. A boss one is ready for is a fair fight now: the white skull.
function paint(g, kind, state, part) {
  if (part === 'rays') { rays(g); return; }
  if (kind === 'boss') { g.save(); g.translate(0, -.02); if (part) g.scale(SMALL, SMALL); body(g, kind, state === 'ready' ? 'fair' : state); g.restore(); return; }
  if (state === 'ready') { g.save(); g.translate(0, -.03); g.scale(SMALL, SMALL); body(g, kind, 'ready'); seam(g); g.restore(); rays(g); return; }
  body(g, kind, state);
}

export function sealCanvas(kind, state, px, { part = '', mono = null, ink = kind === 'boss' ? INK_BOSS : INK } = {}) {
  const out = make(px), g = out.getContext('2d'), layer = make(px), l = layer.getContext('2d'), k = px / 2 / (1 + ink * 1.15);
  l.setTransform(k, 0, 0, k, px / 2, px / 2); paint(l, kind, state, part);
  // the outline: the same shape in ink, pushed out to all sides
  const dark = make(px), d = dark.getContext('2d'); d.drawImage(layer, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = mono || SEAL.ink; d.fillRect(0, 0, px, px);
  for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14; g.drawImage(dark, Math.cos(a) * ink * k, Math.sin(a) * ink * k); }
  g.drawImage(mono ? dark : layer, 0, 0); return out;
}
export function sealSheet(cell = 256) {
  const c = document.createElement('canvas'); c.width = cell * 4; c.height = cell * 2; const g = c.getContext('2d');
  for (const kind in CELL) for (const state in CELL[kind]) { const i = CELL[kind][state]; g.drawImage(sealCanvas(kind, state, cell), (i % 4) * cell, Math.floor(i / 4) * cell); }
  return c;
}
