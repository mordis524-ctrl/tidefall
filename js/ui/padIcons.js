// CONTROLLER SIGNS: exactly what stands on the button (the owner, Dec 28, 2026: "big, clear"). PlayStation: triangle, circle, X, square, L1, R1, L2, R2.
// Xbox: Y, B, A, X, LB, RB, LT, RT. The cross of arrows has one big arrow. Which of the two: by the controller's own name, or the player's choice in Settings.
//   padIcon('south')   an SVG in color, for the ability bar and the buttons' own spots (css/controller.css .pad-ic)
//   glyph('south')     one letter of a tiny font of ours, so a sign can stand inside any line of words, also in SVG text:
//                      "Press ? to dodge". The font (assets/fonts/padKeys.ttf) is made from the shapes below: node tools/pad/font.mjs
// Only flat colors in the SVGs, never a url(#paint): two of the same id on one page, the first one hidden, and all of them turn black. That was the bug of Dec 28.
import { SHOWN } from '../data/controller.js';
import { STILL, sign, sony } from './stillSigns.js';   // STILL WATER: the owner's PlayStation signs, for who holds such a controller

// ---------- the shapes, on a 24 x 24 grid ----------
// plate: c = circle [x, y, r], r = rounded box [x, y, w, h, radius], x = the cross of arrows. draw = lines of points, `w` thick, on the plate. arrow = filled triangles
const bow = (x, y, r, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
// our own plain letters, 10 high: [how wide, lines]
const LETTERS = {
  L: [5.2, [[[0, 0], [0, 10], [5.2, 10]]]], T: [6.6, [[[0, 0], [6.6, 0]], [[3.3, 0], [3.3, 10]]]], 1: [3, [[[0, 2.3], [3, 0], [3, 10]]]],
  R: [5.8, [[[0, 10], [0, 0], [2.8, 0], ...bow(2.8, 2.8, 2.8, -90, 90), [0, 5.6]], [[2.7, 5.6], [5.8, 10]]]],
  B: [5.8, [[[0, 0], [2.9, 0], ...bow(2.9, 2.45, 2.45, -90, 90), [0, 4.9]], [[2.9, 4.9], ...bow(3.1, 7.45, 2.55, -90, 90), [0, 10], [0, 0]]]],
  2: [5.6, [[...bow(2.8, 2.8, 2.8, -165, 35), [0, 10], [5.7, 10]]]], 3: [5.4, [[...bow(2.6, 2.5, 2.5, -150, 90)], [...bow(2.5, 7.3, 2.8, -90, 150)]]],
  S: [5.6, [[...bow(2.8, 2.5, 2.5, -30, -270), ...bow(2.8, 7.5, 2.5, -90, 150)]]],
  A: [7.6, [[[0, 10], [3.8, 0], [7.6, 10]], [[1.4, 6.9], [6.2, 6.9]]]], X: [7, [[[0, 0], [7, 10]], [[7, 0], [0, 10]]]], Y: [7.4, [[[0, 0], [3.7, 5.2], [7.4, 0]], [[3.7, 5.2], [3.7, 10]]]],
};
function write(text, high = 10, y = 12, w = 2.7) {          // in the middle of the plate
  const k = high / 10, gap = 3.9, all = [...text].map(c => LETTERS[c]), wide = all.reduce((n, l) => n + l[0] * k, 0) + gap * (all.length - 1); let x = 12 - wide / 2; const draw = [];
  for (const [far, lines] of all) { for (const l of lines) draw.push(l.map(([a, b]) => [x + a * k, y - high / 2 + b * k])); x += far * k + gap; } return { draw, w };
}
const round = { c: [12, 12, 12] }, bumper = t => ({ r: [-.8, 3.6, 25.6, 16.8, 7.6], ...write(t) }), trigger = t => ({ r: [.2, .4, 23.6, 23.2, 7.4], ...write(t) }), pill = { r: [-.4, 4.2, 24.8, 15.6, 7.8] };
const TIP = { up: [[12, -.9], [20, 9.6], [4, 9.6]], down: [[12, 24.9], [4, 14.4], [20, 14.4]], left: [[-.9, 12], [9.6, 4], [9.6, 20]], right: [[24.9, 12], [14.4, 20], [14.4, 4]] };
const small = { up: [[12, .8], [15.4, 5.6], [8.6, 5.6]], down: [[12, 23.2], [8.6, 18.4], [15.4, 18.4]], left: [[.8, 12], [5.6, 8.6], [5.6, 15.4]], right: [[23.2, 12], [18.4, 15.4], [18.4, 8.6]] };
const cross = k => ({ x: 1, arrow: k ? [TIP[k]] : Object.values(small) }), stick = t => ({ c: [12, 12, 12], ...write(t, 7.4, 12, 2.3), arrow: Object.values(small).map(t => t.map(([x, y]) => [12 + (x - 12) * .98, 12 + (y - 12) * .98])).map(t => t.map(([x, y], i) => i ? [x + (12 - x) * .02, y + (12 - y) * .02] : [x, y])) });
const three = [[[7.4, 8.5], [16.6, 8.5]], [[7.4, 12], [16.6, 12]], [[7.4, 15.5], [16.6, 15.5]]];
export const SHAPES = {
  south: { ...round, draw: [[[6.9, 6.9], [17.1, 17.1]], [[17.1, 6.9], [6.9, 17.1]]], w: 2.9 }, east: { ...round, draw: [[...bow(12, 12, 6.1, 0, 360, 40)]], w: 2.8 },
  west: { ...round, draw: [[[6.8, 7], [17.2, 7], [17.2, 17], [6.8, 17], [6.8, 7], [8, 7]]], w: 2.7 }, north: { ...round, draw: [[[12, 4.9], [18.6, 16], [5.4, 16], [12, 4.9], [12.6, 5.9]]], w: 2.7 },
  l1: bumper('L1'), r1: bumper('R1'), l2: trigger('L2'), r2: trigger('R2'),
  select: { ...pill, draw: [[[12, 6.9], [12, 10.4]], [[7, 8], [8.6, 10.9]], [[17, 8], [15.4, 10.9]], [[8.2, 15.4], [15.8, 15.4]]], w: 2 }, start: { ...pill, draw: three, w: 2 },
  l3: { ...round, ...write('L3', 9) }, r3: { ...round, ...write('R3', 9) }, up: cross('up'), down: cross('down'), left: cross('left'), right: cross('right'), stickL: stick('L'), stickR: stick('R'), dpad: cross(''),
};
// what an Xbox controller has written on it. Everything that isn't here looks the same on both
export const XBOX = {
  south: { ...round, ...write('A', 12) }, east: { ...round, ...write('B', 12, 12, 2.9) }, west: { ...round, ...write('X', 11.4, 12, 2.9) }, north: { ...round, ...write('Y', 12, 12.2, 2.9) },
  l1: bumper('LB'), r1: bumper('RB'), l2: trigger('LT'), r2: trigger('RT'), l3: { ...round, ...write('LS', 9) }, r3: { ...round, ...write('RS', 9) },
  select: { ...pill, draw: [[[8, 13.4], [8, 7.6], [14, 7.6]], [[11, 10.8], [16.6, 10.8], [16.6, 16.2], [11, 16.2], [11, 10.8], [12, 10.8]]], w: 1.8 },
};
export const NAMES = Object.keys(SHAPES);
export const LETTER_LIST = [...NAMES.map(n => [n, SHAPES[n]]), ...Object.keys(XBOX).map(n => ['xbox_' + n, XBOX[n]])];          // the font, one after the other. 32 have room

// ---------- which controller ----------
const CHOICE = 'tf_pad_signs', KINDS = ['auto', 'ps', 'xbox']; let choice = 'auto', found = 'ps'; const heard = [];
try { const w = localStorage.getItem(CHOICE); if (KINDS.includes(w)) choice = w; } catch { /* storage blocked */ }
// "DualSense Wireless Controller (… Vendor: 054c …)", "Xbox 360 Controller (XInput STANDARD GAMEPAD)". Nobody we know: PlayStation, the owner's own
export const kindOf = id => /xbox|xinput|045e/i.test(id || '') ? 'xbox' : 'ps';
export const brand = () => choice === 'auto' ? found : choice;          // with STILL WATER on, sony() comes first: his own sculpted signs
export const signChoice = () => choice, onBrand = fn => { heard.push(fn); };
const turned = was => { if (brand() !== was) for (const fn of heard) fn(brand()); };
export function sawPad(id) { const was = brand(); found = kindOf(id); turned(was); }
export function chooseSigns(next) { if (!KINDS.includes(next)) return; const was = brand(); choice = next; try { localStorage.setItem(CHOICE, next); } catch { /* this visit only */ } turned(was); }
const shape = name => brand() === 'xbox' && XBOX[name] || SHAPES[name];

// ---------- the sign as a picture ----------
const INK = '#07122e', RIM = '#ffffff', DARK = '#1b2856', PALE = '#f2f7ff', GOLD = '#ffd54f';
const COLOR = { ps: { north: '#4dedb8', east: '#ff8278', south: '#a3c8ff', west: '#ffa2e4' }, xbox: { north: '#ffd84a', east: '#ff8278', south: '#7fee7a', west: '#85c2ff' } };
const CROSS = 'M8.2 1.6a2 2 0 0 1 2-2h3.6a2 2 0 0 1 2 2v6.6h6.6a2 2 0 0 1 2 2v3.6a2 2 0 0 1-2 2h-6.6v6.6a2 2 0 0 1-2 2h-3.6a2 2 0 0 1-2-2v-6.6H1.6a2 2 0 0 1-2-2v-3.6a2 2 0 0 1 2-2h6.6z';
const n2 = v => +v.toFixed(2), path = (l, end = '') => 'M' + l.map(([x, y]) => `${n2(x)} ${n2(y)}`).join('L') + end;
export function padIcon(name, { cls = '' } = {}) {
  if (name.includes('+')) return name.split('+').map(n => padIcon(n, { cls: cls + ' pad-two' })).join('');          // OPENCAM: 'l2+north' = hold one, press the other
  const S = shape(name); if (!S) return ''; if (sony()) return sign(name, cls); const mine = COLOR[brand()][name], light = !!S.r, fill = light ? PALE : DARK, ink = light ? '#0a1740' : mine || RIM;
  const plate = (extra) => S.c ? `<circle cx="${S.c[0]}" cy="${S.c[1]}" r="${S.c[2] - .9}" ${extra}/>` : S.r ? `<rect x="${S.r[0]}" y="${S.r[1]}" width="${S.r[2]}" height="${S.r[3]}" rx="${S.r[4]}" ${extra}/>` : `<path d="${CROSS}" ${extra}/>`;
  return `<svg class="pad-ic ${cls}" data-pad="${name}" viewBox="-1.6 -1.6 27.2 27.2" aria-hidden="true">` + plate(`fill="${INK}" stroke="${INK}" stroke-width="${light ? 2.4 : 3.6}"`) + plate(light ? `fill="${fill}"` : `fill="${S.x ? '#33457f' : fill}" stroke="${S.x ? '#c9d6f5' : RIM}" stroke-width="${S.x ? 1.1 : 1.7}"`)
    + (S.arrow || []).map(t => `<path d="${path(t, 'Z')}" fill="${GOLD}" stroke="${INK}" stroke-width="${S.x && S.arrow.length < 2 ? 2.4 : 0}" stroke-linejoin="round" paint-order="stroke"/>`).join('')
    + (S.draw || []).map(l => `<path d="${path(l)}" fill="none" stroke="${ink}" stroke-width="${S.w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + '</svg>';
}

// ---------- the same as letters of our own font, in a corner of the alphabet nobody else uses ----------
export const FIRST = 0xE0A0, STILL_FIRST = FIRST + 32; const SPOT = Object.fromEntries(LETTER_LIST.map(([n], i) => [n, i]));
export const glyph = name => { if (name.includes('+')) return name.split('+').map(glyph).join('');/* OPENCAM */ if (sony() && SHAPES[name]) return String.fromCharCode(STILL_FIRST + NAMES.indexOf(name)); const i = brand() === 'xbox' && SPOT['xbox_' + name] || SPOT[name]; return i === undefined ? '' : String.fromCharCode(FIRST + i); };
export const isGlyph = /[\uE0A0-\uE0DF]/;
export const withGlyphs = text => text.replace(/\{(\w+)\}/g, (all, k) => glyph(k) || all);
export const shown = what => glyph(SHOWN[what] || what);
// The font is only fetched when a controller is there. It joins the game's own two families for these letters only, so every line of words has them.
let asked = null;
export function loadGlyphs() {
  const add = (file, range) => [['Nunito', '400'], ['Nunito', '700'], ['Fraunces', '700']].map(([family, weight]) => {
    const f = new FontFace(family, `url(${new URL('../../assets/fonts/' + file, import.meta.url).href})`, { weight, unicodeRange: range });
    document.fonts.add(f); return f.load();
  });          // ?2 = the signs of Dec 28: a browser that kept the old file asks again
  return asked ??= Promise.all([...add('padKeys.ttf?2', 'U+E0A0-E0BF'), ...(STILL ? add('padKeysStill.ttf', 'U+E0C0-E0DF') : [])]).catch(e => console.warn('controller signs in words:', e.message));
}
