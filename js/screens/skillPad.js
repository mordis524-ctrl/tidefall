// NEW SCREENS, the skill buttons in the corner: the game's own six buttons (#aQ .. #aP, js/game/hud.js), only put somewhere else, so clocks, padlocks and the light of a
// new ability work as always. Controller: the shape of a PlayStation pad, with L2 held the second two come forward. Keyboard: one row. Where each stands follows whatever
// the player put on which button, and however many abilities there are: a hero with two shows two. Places: js/data/newScreens.js.
import { KEYS, PAD } from '../data/openCamera.js';
import { KEY_ROW as R, PAD_AT, PAD_MORE as M, PAD_ROW, WORDS } from '../data/newScreens.js';
import { of, real } from '../openCamera/buttons.js';
import { padKeys } from '../controls/scheme.js';
import { padIcon } from '../ui/padIcons.js';
import { STILL, mouse as stillMouse } from '../ui/stillSigns.js';   // STILL WATER
import { icon } from '../ui/icons.js';

const $ = id => document.getElementById(id), WHAT = { Q: 'Q', W: 'W', E: 'E', R: 'R', S: 'dodge', P: 'potion' };
const MOUSE = n => `<svg class="scMouse" viewBox="0 0 24 30" aria-hidden="true"><rect x="2" y="2" width="20" height="26" rx="10" fill="#12305a" stroke="#07122e" stroke-width="3.4"/><rect x="2" y="2" width="20" height="26" rx="10" fill="none" stroke="#fff" stroke-width="1.7"/><path d="${n === 1 ? 'M10 5h4v8h-4z' : n === 2 ? 'M13 3.2a9 9 0 0 1 7.6 9.3H13z' : 'M11 3.2a9 9 0 0 0-7.6 9.3H11z'}" fill="#ffe08a"/></svg>`;
export const mouseIcon = code => /^Mouse[012]$/.test(code) ? (STILL ? stillMouse : MOUSE)(+code.at(-1)) : '';

export function createSkillPad(O) {
  const { G } = O, box = $('abil'), home = [...box.children], extra = {}, made = (id, pic, cls = '') => { const b = document.createElement('div'); b.id = id; b.className = 'ab scMore ' + cls; b.innerHTML = `<small></small>${pic}`; box.append(b); return b; };
  extra.light = made('scAttack', `<i class="scPic">${icon('sword')}</i>`); extra.use = made('scJump', `<i class="scPic">${icon('up')}</i>`); const sign = made('scSign', '', 'scSign');
  let key = '', held = false; const spots = {};
  function put(b, x, y, size, small = false) { b.hidden = false; b.style.setProperty('--x', x); b.style.setProperty('--y', y); b.style.setProperty('--d', size); b.classList.toggle('scSmall', small); }
  const label = (b, html) => { const s = b.querySelector('small'); if (s && s.innerHTML !== html) s.innerHTML = html; };
  function place() {
    const pad = !!padKeys(); held = pad && O.hands.holding; box.classList.toggle('scPad', pad); box.classList.toggle('scHeld', held);
    const there = k => k === 'P' || k === 'S' || !!G.kit[k]?.id || !!G.kit[k]?.name;
    if (!pad) {
      extra.light.hidden = extra.use.hidden = sign.hidden = true; let x = R.from; const list = ['P', 'S', 'R', 'E', 'W', 'Q'].filter(k => there(k) && of(KEYS, WHAT[k]));
      for (const k of Object.keys(WHAT)) { const b = $('a' + k); if (!list.includes(k)) { b.hidden = true; continue; } }
      for (const k of list) { const b = $('a' + k), size = k === 'R' ? R.ult : 'PS'.includes(k) ? R.small : R.size, code = of(KEYS, WHAT[k]); put(b, x, R.y + (size - R.size) / 2, size); if (mouseIcon(code)) label(b, mouseIcon(code)); x += R.step; }
      return;
    }
    let n = 0, m = 0; const more = of(PAD, 'more'), on = (b, code, what) => {          // code = 'north' or 'more+north'
      if (!code) { b.hidden = true; return; } const second = code.startsWith('more+'), at = code.replace('more+', ''), spot = PAD_AT[at], twin = Object.keys(PAD).some(c => c === (second ? at : 'more+' + at));
      label(b, padIcon(at)); b.classList.toggle('scSecond', second);
      if (second ? !held : held && twin) { const [x, y] = M.at[m++ % 2]; return put(b, x + (m > 2 ? M.size * 1.3 : 0), y, M.size, true); }          // the pair that isn't meant right now waits, small
      if (spot) return put(b, ...spot); put(b, PAD_ROW.from + PAD_ROW.step * n++, PAD_ROW.y, PAD_ROW.size);
    };
    for (const k of Object.keys(WHAT)) if (there(k)) on($('a' + k), of(PAD, WHAT[k]), k); else $('a' + k).hidden = true;
    on(extra.light, of(PAD, 'light')); on(extra.use, of(PAD, 'jump') || of(PAD, 'use'));
    sign.hidden = !more || !Object.keys(PAD).some(c => c.startsWith('more+')); if (!sign.hidden) { put(sign, ...M.sign, 60); label(sign, padIcon(more)); }
  }
  return {
    // called in every picture: only a comparison unless something changed
    step() { const pad = !!padKeys(), now = `${pad}${pad && O.hands.holding}${G.hero?.cls}${['Q', 'W', 'E', 'R'].map(k => G.kit[k]?.name || '')}`; if (now !== key) { key = now; place(); } },
    refresh() { key = ''; }, get held() { return held; },
    stop() { for (const b of Object.values(extra)) b.remove(); sign.remove(); for (const b of home) { b.hidden = false; b.classList.remove('scSmall', 'scSecond'); for (const v of ['--x', '--y', '--d']) b.style.removeProperty(v); } box.classList.remove('scPad', 'scHeld'); },
  };
}
