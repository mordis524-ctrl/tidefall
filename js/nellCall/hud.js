// NELL ON THE FIGHT SCREEN: her face in her own flame, which grows with his hits, and beside it her two powers with the sign of the button. Comes and goes with the rest of the fight screen (html.fsSkills, js/screens/fightScreen.js).
import { FLAMES, FLAME_PICTURE, RAMP_AT, SOULS } from '../data/soulBoard.js';
import { SAYS } from '../data/nellCall.js';
import { KEYS, PAD } from '../data/openCamera.js';
import { onPad, onScheme, padKeys } from '../controls/scheme.js';
import { keyWord, of, real } from '../openCamera/buttons.js';
import { mouseIcon } from '../screens/skillPad.js';
import { padIcon } from '../ui/padIcons.js';
import { readyRing } from '../ui/readyRing.js';

const NELL = SOULS.find(s => s.id === 'nell'), el = (tag, cls, inside = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = inside; return e; };
export const signOf = what => { const p = padKeys(), at = of(p ? PAD : KEYS, what); return !at ? '' : p ? padIcon(real(at)) : mouseIcon(at) || `<b>${keyWord(at)}</b>`; };
// the owner's flame ring (Look A) in her blue: gray becomes color, the picture beside it says where it is clear. row 0 = low flames, 1 = high ones
function rings(done) {
  const im = new Image(); im.onload = () => { const N = 256, c = document.createElement('canvas'); c.width = c.height = N * 2; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N * 2, N * 2); const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), R = FLAMES[NELL.color].ramp.map(rgb), out = [];
    for (const row of [0, 1]) { const A = g.getImageData(0, row * N, N, N), B = g.getImageData(N, row * N, N, N).data, D = A.data; for (let i = 0; i < D.length; i += 4) { const v = D[i] / 255; let k = 1; while (k < 7 && v > RAMP_AT[k]) k++; const t = Math.min(1, Math.max(0, (v - RAMP_AT[k - 1]) / (RAMP_AT[k] - RAMP_AT[k - 1]))); for (let j = 0; j < 3; j++) D[i + j] = R[k - 1][j] + (R[k][j] - R[k - 1][j]) * t; D[i + 3] = B[i]; } const o = document.createElement('canvas'); o.width = o.height = N; o.getContext('2d').putImageData(A, 0, 0); out.push(o); } done(out); }; im.src = FLAME_PICTURE;
}
export function createHud(O) {
  let lastNo = -1;          // which of her "not yet" lines came last
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/nellCall.css', import.meta.url).href; document.head.append(css);
  const box = el('section', 'ncBox', `<div class="ncFace"><i class="ncRing low"></i><i class="ncRing high"></i><img alt="" src="${NELL.face}"><u></u></div>`); box.setAttribute('aria-label', NELL.name); box.hidden = true; const face = box.firstChild;
  const power = (key, what) => { const b = el('div', 'ncPower ' + key, `<img alt="" src="assets/icons/${NELL[key].icon}.webp"><i class="ncRest"></i><em></em><small></small>`); b.what = what; box.append(b); return b; }, heal = power('ability', 'soulHeal'), ult = power('ultimate', 'soulUlt'), say = el('p', 'ncSay'); say.hidden = true; document.body.append(box, say);
  rings(two => { face.querySelector('.low').append(two[0]); face.querySelector('.high').append(two[1]); });
  const signs = () => { for (const b of [heal, ult]) { const s = b.querySelector('small'), h = signOf(b.what); if (s.innerHTML !== h) s.innerHTML = h; s.hidden = !h; } }; onPad(signs); onScheme(signs); addEventListener('tf-signs', signs); signs();
  // whatever is ready has the same bright outline: her two powers, and Nolan's own four on the right
  const rings4 = ['Q', 'W', 'E', 'R'].map(k => { const b = document.getElementById('a' + k); return { k, b, r: readyRing(b) }; }), healRing = readyRing(heal), ultRing = readyRing(ult);
  const set = (e, k, v) => { if (e.style.getPropertyValue(k) !== v) e.style.setProperty(k, v); }, flag = (e, c, on) => { if (e.classList.contains(c) !== !!on) e.classList.toggle(c, !!on); }, put = (e, t) => { if (e.textContent !== t) e.textContent = t; }; let talk = 0, no = 0;
  return {
    box, signs,
    // Nolan's: st.cd = seconds left. Nothing on a slot that is empty or still locked
    ready(st, kit) { for (const { k, b, r } of rings4) r.set(!!(kit[k]?.id || kit[k]?.name) && !b.classList.contains('asleep') && !(st.cd[k] > 0)); },
    // one short line of hers, over the row of her powers, never in the middle of the picture
    says(text) { put(say, `Nell: ${text}`); say.hidden = false; talk = 1.8; }, no(what) { no = .35; flag(what === 'ult' ? ult : heal, 'ncNo', true); let i; do i = Math.floor(Math.random() * SAYS.wait.length); while (i === lastNo); lastNo = i; this.says(SAYS.wait[i]); },
    step(dt, { on, v, rest, left, wet }) {
      if (box.hidden === on) box.hidden = !on; if (!on) return; const full = v >= 1; set(face, '--v', v.toFixed(2)); flag(face, 'full', full); ultRing.set(full); flag(ult, 'dim', !full); healRing.set(rest <= 0); flag(heal, 'dim', rest > 0); set(heal, '--r', (rest > 0 ? left : 0).toFixed(3)); set(ult, '--r', (1 - Math.min(1, v)).toFixed(3)); put(heal.querySelector('em'), rest > 0 ? String(Math.ceil(rest)) : ''); flag(ult, 'wet', wet);
      if (talk > 0 && (talk -= dt) <= 0) say.hidden = true; if (no > 0 && (no -= dt) <= 0) for (const b of [heal, ult]) flag(b, 'ncNo', false);
    },
  };
}
