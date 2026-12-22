// TIDESTONE PICTURES: a cut gem drawn as SVG in the stone's own color, its drawn icon (js/ui/icons.js) in the middle and the rank as pips.
// Used by the Bag, the Stonecutter, the treasure cards and tooltips. No image files needed.
import { STONES, ROMAN, parseKey } from '../data/tidestones.js';
import { iconInner } from '../ui/icons.js';
import { NEW } from '../data/newLooks.js';

// NEW LOOKS: each rank has its own sculpted gem (ChatGPT, tools/atelier/tidestones.py): a setting picture and a grey crystal
// that is painted in the stone's own color here, once per stone and rank. Switch: `tidestones` in js/data/newLooks.js.
const ART = r => 'assets/models/blender/tidestone_' + r, SYMBOL = [0, .34, .37, .42, .42, .38], greys = {}, painted = {};
const greyOf = r => greys[r] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = ART(r) + '_crystal.png'; });
function crystal(id, rank) {
  return painted[id + rank] ??= greyOf(rank).then(img => {
    const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 192, 192);
    const d = g.getImageData(0, 0, 192, 192), a = d.data, v = parseInt(STONES[id].color.slice(1), 16), rgb = [v >> 16, v >> 8 & 255, v & 255];
    // deep shadows stay deep, the brightest facets catch warm white
    for (let i = 0; i < a.length; i += 4) { const t = a[i] / 255; for (let k = 0; k < 3; k++) a[i + k] = t < .7 ? rgb[k] * t / .7 : rgb[k] + (255 - rgb[k]) * (t - .7) / .3; }
    g.putImageData(d, 0, 0); return c.toDataURL();
  });
}
function sculpted(box, id, rank, dots) {
  const s = SYMBOL[rank] * 100, y = rank === 2 ? 43.5 : 50, img = src => { const i = document.createElement('img'); i.alt = ''; i.draggable = false; i.className = 'gemLayer'; if (src) i.src = src; return i; };
  const gem = img(); crystal(id, rank).then(u => { gem.src = u; }, () => {});
  box.classList.add('sculpted'); box.append(img(ART(rank) + '_setting.png'), gem);
  box.insertAdjacentHTML('beforeend', `<svg class="gemLayer" viewBox="0 0 100 100"><g transform="translate(${50 - s / 2} ${y - s / 2}) scale(${s / 24})">${iconInner(STONES[id].icon, { ink: '#fffbe9', halo: '#221438', haloA: 1, tint: .4 })}</g>${dots}</svg>`);
}

let n = 0;
// stone = 'ember:2' or { stone, rank }. Returns a <span class="itemArt stoneArt"> like picture() in js/itemArt.js.
export function stonePicture(stone, { pips = true } = {}) {
  const s = typeof stone === 'string' ? parseKey(stone) : { id: stone.stone || stone.id, rank: stone.rank };
  const box = document.createElement('span'); box.className = 'itemArt stoneArt'; box.setAttribute('aria-hidden', 'true');
  if (!s || !STONES[s.id]) return box;
  const d = STONES[s.id], c = d.color, id = 'sg' + (++n);
  const dots = pips ? Array.from({ length: s.rank }, (_, i) => {
    const x = 50 + (i - (s.rank - 1) / 2) * 11;
    return `<circle cx="${x}" cy="91" r="3.6" fill="#fff6d8" stroke="#3a2132" stroke-width="1.4"/>`;
  }).join('') : '';
  if (NEW.tidestones) { sculpted(box, s.id, s.rank, dots); box.title = d.name + ' ' + ROMAN[s.rank]; return box; }
  box.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <defs><radialGradient id="${id}" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/>
      <stop offset=".28" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.55)}"/></radialGradient>
      <filter id="${id}g"><feGaussianBlur stdDeviation="4"/></filter></defs>
    <ellipse cx="50" cy="50" rx="34" ry="36" fill="${c}" opacity=".45" filter="url(#${id}g)"/>
    <path d="M50 10 L80 30 L80 66 L50 86 L20 66 L20 30 Z" fill="url(#${id})" stroke="${shade(c, -.7)}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M50 10 L64 34 L50 47 L36 34 Z M20 30 L36 34 L50 47 L20 66 Z" fill="#fff" opacity=".18"/>
    <path d="M80 30 L64 34 L50 47 L80 66 Z M50 86 L50 47 L20 66 Z" fill="#000" opacity=".14"/>
    <g transform="translate(31 29) scale(1.58)">${iconInner(d.icon, { ink: '#fffbe9', halo: shade(c, -.75), haloA: .9, tint: .4 })}</g>${dots}</svg>`;
  box.title = d.name + ' ' + ROMAN[s.rank];
  return box;
}
// A gold coin pile picture for the treasure's gold card.
export function goldPicture() {
  const box = document.createElement('span'); box.className = 'itemArt stoneArt'; box.setAttribute('aria-hidden', 'true');
  const coin = (x, y) => `<g transform="translate(${x} ${y})"><ellipse rx="15" ry="6" cy="3" fill="#8a5a12"/><ellipse rx="15" ry="6" fill="#ffd45e" stroke="#a8701a" stroke-width="1.6"/><ellipse rx="9" ry="3.4" fill="none" stroke="#e9a93a" stroke-width="1.4"/></g>`;
  box.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%">${[[50, 76], [34, 70], [66, 70], [42, 62], [58, 62], [50, 54], [36, 50], [60, 46], [48, 40]].map(p => coin(...p)).join('')}</svg>`;
  return box;
}
function shade(hex, k) {
  const v = parseInt(hex.slice(1), 16), ch = [v >> 16, v >> 8 & 255, v & 255].map(x => Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k));
  return '#' + ch.map(x => x.toString(16).padStart(2, '0')).join('');
}
