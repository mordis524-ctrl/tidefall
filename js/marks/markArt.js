// DANGER MARKS, the drawing: our own "tide seal", painted once in code. Colors: SEAL in js/data/bossMarks.js. No three.js here.
//   boss    a round medallion of sea glass with a curling wave in it and three wave tips on top
//   elite   a small kite of pearl
//   fair = whole and smooth · risky = thorns grow out of its sides · crushing = broken in two along a crack, a chip is gone, and a boss
//   grows horns · ready = whole again, the crack filled with gold, small rays around it
// The outline tells all four apart, without any color, at 24 pixels (boss-marks-test.html shows it).
//   sealCanvas(kind, state, px, { part, mono })   one seal on its own canvas. part: 'left' | 'right' | 'whole' | 'seam' | 'rays' (the healing moment)
//   sealSheet(cell)                               all of them on one canvas, 4 x 2 (CELL[kind][state] = which one): the game's one picture
import { SEAL } from '../data/bossMarks.js';

export const STATES = ['fair', 'risky', 'crushing', 'ready'];
export const CELL = { boss: { fair: 0, risky: 1, crushing: 2, ready: 3 }, elite: { fair: 4, risky: 5, crushing: 6, ready: 7 } };
const INK = .085;                              // outline, in units (the picture is 2 units wide)
const SMALL = .8;                              // the whole seal inside its rays, and in the healing moment
const CY = .17, R = .55;                       // the medallion: middle and radius
const make = px => { const c = document.createElement('canvas'); c.width = c.height = px; return c; };
const path = d => new Path2D(d);

// ---------- shapes (units: -1 to 1, y down) ----------
const DISC = `M${-R} ${CY} a${R} ${R} 0 1 0 ${2 * R} 0 a${R} ${R} 0 1 0 ${-2 * R} 0 Z`;
// three wave tips: the middle one stands, the outer ones curl away from it
const TIP = 'M-.23 -.2 C-.25 -.5 -.12 -.8 .15 -.88 C.08 -.74 .11 -.64 .2 -.6 C.27 -.48 .27 -.32 .22 -.2 Z';
const SIDE = 'M.14 -.22 C.2 -.46 .36 -.66 .66 -.66 C.56 -.57 .55 -.48 .61 -.4 C.62 -.22 .58 -.06 .5 .04 Z';
const HORN = 'M.12 -.24 C.42 -.3 .6 -.52 .52 -.98 C.84 -.72 .94 -.28 .56 .08 Z';
const THORNS = ['M.36 -.3 C.6 -.28 .82 -.36 1.02 -.58 C1 -.26 .82 .02 .56 .1 Z', 'M.52 .1 C.72 .2 .88 .22 1.04 .16 C.9 .44 .66 .58 .36 .56 Z'];
const flip = d => { let i = 0; return d.replace(/-?\d*\.?\d+/g, n => i++ % 2 ? n : String(-n)); };   // mirrored left and right (only for M, L, C with plain pairs)
const KITE = 'M0 -.92 C.14 -.55 .34 -.24 .6 -.06 C.34 .2 .14 .56 0 .94 C-.14 .56 -.34 .2 -.6 -.06 C-.34 -.24 -.14 -.55 0 -.92 Z';
const BARBS = ['M.26 -.4 C.5 -.4 .74 -.54 .92 -.84 C.96 -.46 .8 -.1 .46 .04 Z', 'M.44 .06 C.6 .1 .78 .06 .92 -.08 C.88 .26 .6 .5 .24 .5 Z'];
// far too strong: horns on the small one too. Without them it was a pink splinter from behind the hero
const HORNLET = 'M.14 -.34 C.42 -.38 .62 -.56 .6 -.98 C.94 -.72 .96 -.2 .5 .06 Z';
const CRACK = { boss: [[.05, -1.1], [.09, -.46], [-.1, -.2], [.13, .06], [-.09, .32], [.08, .54], [-.02, 1.1]], elite: [[.12, -1.1], [.16, -.5], [-.13, -.2], [.16, .1], [-.12, .4], [.02, 1.1]] };
const WAVE = 'M-.44 .43 C-.36 .1 -.22 -.17 .06 -.18 C.3 -.18 .44 .02 .36 .2 C.29 .35 .07 .33 .07 .17 C.07 .08 .15 .04 .21 .08 C.13 -.03 -.03 .03 -.05 .2 C-.07 .37 .06 .48 .3 .47 C.14 .62 -.24 .64 -.44 .43 Z';

const lineTo = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); };
// everything left (or right) of the crack
function half(g, kind, side) { const c = CRACK[kind], x = side === 'left' ? -1.6 : 1.6; lineTo(g, [...c, [x, 1.6], [x, -1.6]]); g.closePath(); g.clip(); }

// ---------- paint, without the outline ----------
function shapes(kind, state) {
  const both = list => list.flatMap(d => [d, flip(d)]);
  if (kind === 'elite') return state === 'risky' ? [KITE, ...both(BARBS)] : state === 'crushing' ? [KITE, ...both([HORNLET])] : [KITE];
  return state === 'crushing' ? [DISC, ...both([HORN])] : [DISC, TIP, ...both([SIDE]), ...(state === 'risky' ? both(THORNS) : [])];
}
function body(g, kind, state) {
  const C = SEAL[state], G = g.createLinearGradient(-.35, -.8, .3, .9); G.addColorStop(0, C.light); G.addColorStop(.42, C.body); G.addColorStop(1, C.dark);
  const all = shapes(kind, state); g.fillStyle = G; for (const d of all) g.fill(path(d));
  if (kind === 'boss') {
    // the crown and thorns get a dark foot, so they grow out from behind the medallion
    g.save(); g.lineWidth = .11; g.strokeStyle = C.dark; g.globalAlpha = .85; const rim = new Path2D(); rim.rect(-2, -2, 4, 4); rim.addPath(path(DISC)); g.clip(rim, 'evenodd'); g.stroke(path(DISC)); g.restore();
    // a rim of glass around a slightly deeper field
    const F = g.createRadialGradient(-.16, CY - .2, .04, 0, CY, R); F.addColorStop(0, C.light); F.addColorStop(.6, C.body); F.addColorStop(1, C.dark);
    g.fillStyle = G; g.fill(path(DISC)); g.fillStyle = F; g.beginPath(); g.arc(0, CY, R * .8, 0, 7); g.fill();
    g.strokeStyle = C.dark; g.lineWidth = .035; g.stroke(); g.strokeStyle = C.light; g.lineWidth = .045; g.beginPath(); g.arc(0, CY, R * .92, 3.3, 5.2); g.stroke();
    g.save(); g.translate(0, CY - .2); g.fillStyle = C.wave; g.fill(path(WAVE)); g.restore();
  } else {
    // facets: a lit left side, a deep right one, and a round pearl in the middle
    g.save(); g.clip(path(KITE)); g.fillStyle = C.dark; g.globalAlpha = .55; lineTo(g, [[0, -.95], [.7, -.06], [0, .95], [.1, -.06]]); g.fill(); g.globalAlpha = state === 'crushing' ? .3 : .8; g.fillStyle = C.light; lineTo(g, [[0, -.95], [-.7, -.06], [-.13, -.06]]); g.fill(); g.restore();
    g.fillStyle = C.wave; g.beginPath(); g.arc(0, -.04, .25, 0, 7); g.fill(); const P = g.createRadialGradient(-.06, -.11, .01, 0, -.04, .2); P.addColorStop(0, '#ffffff'); P.addColorStop(.5, C.light); P.addColorStop(1, C.body); g.fillStyle = P; g.beginPath(); g.arc(0, -.04, .17, 0, 7); g.fill();
  }
}
function seam(g, kind, state = 'ready') {
  const pts = CRACK[kind]; g.save(); const inside = new Path2D(); for (const d of shapes(kind, state)) inside.addPath(path(d)); g.clip(inside);
  g.lineJoin = 'miter'; g.strokeStyle = SEAL.ready.wave; g.lineWidth = kind === 'boss' ? .2 : .24; lineTo(g, pts); g.stroke(); g.strokeStyle = SEAL.ready.seam; g.lineWidth = kind === 'boss' ? .115 : .13; lineTo(g, pts); g.stroke(); g.restore();
}
// short rays that stand clear of the seal, so the outline reads as a small sun. None where the crown is.
function rays(g) {
  g.fillStyle = SEAL.ready.body; for (let i = 2; i < 9; i++) { const long = i % 2 ? .0 : .07;
    g.save(); g.translate(0, .06); g.rotate(i * Math.PI / 5); g.beginPath(); g.moveTo(-.085, -.7); g.quadraticCurveTo(-.05, -.86, 0, -.93 - long); g.quadraticCurveTo(.05, -.86, .085, -.7); g.quadraticCurveTo(0, -.66, -.085, -.7); g.fill(); g.restore(); }
}

// One seal's paint. part: see the top.
function paint(g, kind, state, part) {
  if (part === 'rays') { rays(g); return; }
  if (part === 'seam' || state === 'ready') { g.save(); if (!part) g.translate(0, -.03); g.scale(SMALL, SMALL); if (part !== 'seam') body(g, kind, 'ready'); seam(g, kind, part === 'seam' ? 'crushing' : 'ready'); g.restore(); if (!part) rays(g); return; }
  if (state !== 'crushing') { body(g, kind, state); return; }
  const boss = kind === 'boss';
  for (const side of ['left', 'right']) {
    if (part && part !== side) continue;
    const s = side === 'left' ? -1 : 1; g.save();
    if (!part) { g.translate(s * (boss ? .19 : .17), s * (boss ? .05 : .09)); g.rotate(s * (boss ? .13 : .06)); g.scale(.88, .88); } else g.scale(SMALL, SMALL);
    half(g, kind, side);
    if (s > 0 && !part) { const hole = new Path2D(); hole.rect(-2, -2, 4, 4); hole.addPath(path(boss ? 'M.24 .44 L.2 .9 L.8 .9 L.8 .3 L.4 .36 Z' : 'M.34 .02 L.2 .3 L.5 .5 L.9 .2 L.62 -.14 Z')); g.clip(hole, 'evenodd'); }   // the chip that is gone
    body(g, kind, 'crushing');
    // a pale edge inside the ink: to eyes that don't see red he would be a dark shape on a dark floor
    g.strokeStyle = SEAL.crushing.light; g.lineWidth = .085; g.globalAlpha = .8; for (const d of shapes(kind, 'crushing')) { g.save(); g.clip(path(d)); g.stroke(path(d)); g.restore(); }
    g.restore();
  }
}

export function sealCanvas(kind, state, px, { part = '', mono = null, ink = INK } = {}) {
  const out = make(px), g = out.getContext('2d'), layer = make(px), l = layer.getContext('2d'), k = px / 2 / (1 + ink * 1.15);
  l.setTransform(k, 0, 0, k, px / 2, px / 2); paint(l, kind, state, part);
  if (part === 'seam') { g.drawImage(layer, 0, 0); return out; }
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
