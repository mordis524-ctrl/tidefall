// CONTROLLER PICTURES: our own small drawings, no brand's letters or signs. One idea for all of them: you see every place where your thumb or
// finger could go, and the right one is lit. Two ways to use them:
//   padIcon('south')   an SVG in color, for the ability bar and the buttons' own spots (css/controller.css .pad-ic)
//   glyph('south')     one letter of a tiny font of ours, so a picture can stand inside any line of words, also in SVG text:
//                      "Press ? to dodge". The font (assets/fonts/padKeys.ttf) is made from the shapes below: node tools/pad/font.mjs
import { SHOWN } from '../data/controller.js';
import { STILL, sign, sony } from './stillSigns.js';   // STILL WATER: the owner's PlayStation signs, for who holds such a controller

// Shapes on a 24 x 24 grid. c = circle [x, y, r], r = rounded box [x, y, w, h, radius], o = the same box as a line [.., thickness].
// lit = the one that is meant, dim = the others, body = the controller itself. hole = cut out of the lit one.
const face = i => { const at = [[12, 18.9], [18.9, 12], [5.1, 12], [12, 5.1]]; return at.map(([x, y], n) => n === i ? { lit: 1, c: [x, y, 5] } : { c: [x, y, 2.5] }); };
const pair = (n, L, R) => [n ? { r: L[1] } : { lit: 1, r: L[0] }, n ? { lit: 1, r: R[0] } : { r: R[1] }];
const bumper = n => pair(n, [[.6, 7.6, 12.4, 8.8, 4.2], [1.2, 10, 8.2, 4, 2]], [[11, 7.6, 12.4, 8.8, 4.2], [14.6, 10, 8.2, 4, 2]]);
const trigger = n => pair(n, [[2, 1.4, 9.2, 21.2, 4.4], [4, 7, 4.4, 10, 2.2]], [[12.8, 1.4, 9.2, 21.2, 4.4], [15.6, 7, 4.4, 10, 2.2]]);
const stick = (n, press) => [{ lit: 1, c: [n ? 16.6 : 7.4, 12, 7] }, { hole: 1, c: [n ? 16.6 : 7.4, 12, press ? 2.6 : 3.8] }, ...(press ? [] : [{ lit: 1, c: [n ? 16.6 : 7.4, 12, 1.7] }]), { c: [n ? 4.2 : 19.8, 12, 2.6] }];
const arms = { up: [8.4, .8, 7.2, 9.6, 2.4], down: [8.4, 13.6, 7.2, 9.6, 2.4], left: [.8, 8.4, 9.6, 7.2, 2.4], right: [13.6, 8.4, 9.6, 7.2, 2.4] };
const thin = { up: [10.2, 3.6, 3.6, 6.2, 1.8], down: [10.2, 14.2, 3.6, 6.2, 1.8], left: [3.6, 10.2, 6.2, 3.6, 1.8], right: [14.2, 10.2, 6.2, 3.6, 1.8] };
const cross = id => Object.keys(arms).map(k => k === id || !id ? { lit: 1, r: arms[k] } : { r: thin[k] });
const middle = n => [{ body: 1, o: [.8, 4.6, 22.4, 14.8, 6.6, 2] }, { lit: 1, r: [n ? 13 : 4.6, 9.4, 6.4, 5.2, 2.6] }, { c: [n ? 8 : 16, 12, 1.5] }];

export const SHAPES = {
  south: face(0), east: face(1), west: face(2), north: face(3), l1: bumper(0), r1: bumper(1), l2: trigger(0), r2: trigger(1),
  select: middle(0), start: middle(1), l3: stick(0, 1), r3: stick(1, 1), up: cross('up'), down: cross('down'), left: cross('left'), right: cross('right'),
  stickL: stick(0), stickR: stick(1), dpad: cross(''),
};
export const NAMES = Object.keys(SHAPES);
// Our colors: gold for the one that matters most, coral to get away, sea green and violet for the first two abilities
const LIT = { south: ['#ffe08a', '#f0a93c'], east: ['#ffb3a0', '#ec6a5e'], west: ['#a8fff2', '#25b3b0'], north: ['#e6c8ff', '#9a72e0'] }, PLAIN = ['#ffffff', '#a9d8ea'], INK = '#07122e';

const draw = (s, fill, grow = 0) => s.c ? `<circle cx="${s.c[0]}" cy="${s.c[1]}" r="${s.c[2] + grow}" fill="${fill}"/>`
  : s.r ? `<rect x="${s.r[0] - grow}" y="${s.r[1] - grow}" width="${s.r[2] + grow * 2}" height="${s.r[3] + grow * 2}" rx="${s.r[4] + grow}" fill="${fill}"/>`
  : `<rect x="${s.o[0] + s.o[5] / 2}" y="${s.o[1] + s.o[5] / 2}" width="${s.o[2] - s.o[5]}" height="${s.o[3] - s.o[5]}" rx="${s.o[4] - s.o[5] / 2}" fill="${grow ? INK : '#12305a'}" stroke="${fill}" stroke-width="${s.o[5] + grow * 2}"/>`;
export function padIcon(name, { cls = '' } = {}) {
  if (name.includes('+')) return name.split('+').map(n => padIcon(n, { cls: cls + ' pad-two' })).join('');          // OPENCAM: 'l2+north' = hold one, press the other
  const S = SHAPES[name]; if (!S) return ''; if (sony()) return sign(name, cls); const [a, b] = LIT[name] || PLAIN, id = 'pad-' + name;
  return `<svg class="pad-ic ${cls}" viewBox="-1.6 -1.6 27.2 27.2" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`
    + S.filter(s => !s.hole).map(s => draw(s, INK, 1.5)).join('') + S.map(s => draw(s, s.hole ? INK : s.lit ? `url(#${id})` : s.body ? '#8fc6d8' : '#6f9fb8')).join('')
    + S.filter(s => s.lit && (s.r || s.c?.[2] === 5)).map(s => { const [x, y, w] = s.c ? [s.c[0], s.c[1] - 2.3, 4.6] : [s.r[0] + s.r[2] / 2, s.r[1] + 2, s.r[2] * .46]; return `<rect x="${x - w / 2}" y="${y - .75}" width="${w}" height="1.5" rx=".75" fill="#fff" opacity=".75"/>`; }).join('') + '</svg>';
}

// The same as letters of our own font, in a corner of the alphabet nobody else uses
export const FIRST = 0xE0A0, STILL_FIRST = FIRST + 32;
export const glyph = name => { if (name.includes('+')) return name.split('+').map(glyph).join('');/* OPENCAM */ const i = NAMES.indexOf(name); return i < 0 ? '' : String.fromCharCode((sony() ? STILL_FIRST : FIRST) + i); };
export const isGlyph = /[\uE0A0-\uE0DF]/;
export const withGlyphs = text => text.replace(/\{(\w+)\}/g, (all, k) => glyph(k) || all);
export const shown = what => glyph(SHOWN[what] || what);
// The font is only fetched when a controller is there. It joins the game's own two families for these letters only, so every line of words has them.
let asked = null;
export function loadGlyphs() {
  const add = (file, range) => [['Nunito', '400'], ['Nunito', '700'], ['Fraunces', '700']].map(([family, weight]) => {
    const f = new FontFace(family, `url(${new URL('../../assets/fonts/' + file, import.meta.url).href})`, { weight, unicodeRange: range });
    document.fonts.add(f); return f.load();
  });
  return asked ??= Promise.all([...add('padKeys.ttf', 'U+E0A0-E0BF'), ...(STILL ? add('padKeysStill.ttf', 'U+E0C0-E0DF') : [])]).catch(e => console.warn('controller pictures in words:', e.message));
}
