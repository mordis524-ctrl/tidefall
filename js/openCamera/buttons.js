// OPEN CAMERA, everybody's own buttons: which button of the controller and which key does what. Settings has a row for each; press it, then press the button
// you want, or hold L2 (`more`) and press it. Whoever had that button gets the old one, so nothing is ever lost. PAD and KEYS (js/data/openCamera.js) are changed in place; hands.js only reads them.
import { ACTIONS, BUTTONS_SAVED, KEEP_KEYS, KEYS, KEY_WORDS, PAD, SCHEME } from '../data/openCamera.js';
import { BUTTONS, SHOWN, SWAPS } from '../data/controller.js';
import { PAD_KEEP } from '../controls/pad.js';
import { lend, onPad, padKeys } from '../controls/scheme.js';
import { glyph, padIcon, withGlyphs } from '../ui/padIcons.js';
import { NEW } from '../data/newLooks.js';
import { KEPT, WORDS as SCREENS } from '../data/newScreens.js';          // SCREENS

const first = { pad: { ...PAD }, keys: { ...KEYS } }, SLOTS = { Q: 'Q', W: 'W', E: 'E', R: 'R', S: 'dodge', P: 'potion' };
const fill = (to, from) => { for (const k in to) delete to[k]; Object.assign(to, from); };
export const of = (map, what) => Object.keys(map).find(k => map[k] === what) || null;
// 'more+north' -> 'l2+north': the buttons one really sees
export const real = b => b && b.replace('more', of(PAD, 'more') || 'l2');
export const keyWord = code => !code ? '–' : KEY_WORDS[code] || code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ').replace(/(Left|Right)$/, '').replace(/([a-z])([A-Z])/g, '$1 $2');

export function createButtons(O, changed) {
  const { G } = O, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const drawer = BUTTONS_SAVED + (NEW.newScreens ? 's' : '') + (NEW.soulDemo ? 'souls3' : '')/* SOULDEMO */;          // SCREENS: a drawer of its own, so the old layout is untouched when the switch is off again
  try { const w = JSON.parse(localStorage.getItem(drawer) || '{}'); for (const [name, map] of [['pad', PAD], ['keys', KEYS]]) if (w[name] && Object.values(w[name]).includes('light')) fill(map, w[name]); } catch { /* storage blocked, or not ours */ }
  if (NEW.nellCall) for (const [map, want] of [[PAD, first.pad], [KEYS, first.keys]]) for (const what of ['soulUlt', 'soulHeal']) if (!of(map, what)) { const k = of(want, what); if (k && !map[k]) map[k] = what; }          // NELLCALL: a layout saved before she came doesn't know her buttons
  const save = () => { try { localStorage.setItem(drawer, JSON.stringify({ pad: PAD, keys: KEYS })); } catch { /* this visit only */ } };
  const nameOf = ([id, word]) => 'QWER'.includes(id) ? (id === 'R' ? 'Ultimate' : 'Ability ' + ('QWE'.indexOf(id) + 1)) + (G.kit[id]?.name ? `: ${G.kit[id].name}` : '') : word;

  // ---------- the names of the buttons, wherever the game shows them ----------
  const old = SWAPS.splice(0, 6), mine = Object.entries(SLOTS).map(([k, what]) => ({ on: `#a${k} small`, slot: k, what, icon: SHOWN[k] })); SWAPS.unshift(...mine);
  const door = SWAPS.findIndex(s => s.on === '#doorAsk i'), doorWas = SWAPS[door];
  function names() {
    for (const m of mine) { m.icon = real(of(PAD, m.what)) || 'south'; for (const n of document.querySelectorAll(m.on)) if (n.querySelector('.pad-ic')) n.innerHTML = padIcon(m.icon); }
    if (door >= 0) SWAPS[door] = { ...doorWas, to: `{${of(PAD, 'use') || 'south'}}` };
    for (const [k, what] of Object.entries(SLOTS)) if (k !== 'P') SCHEME.labels[k] = keyWord(of(KEYS, what)); SCHEME.help.splice(0, 99, ['Run', 'W A S D'], ['Look around', 'Mouse'], ...ACTIONS.filter(a => of(KEYS, a[0])).map(a => [nameOf(a), keyWord(of(KEYS, a[0]))]), ['Next enemy while locked on', 'Move the mouse quickly'], ['Closer or farther', 'Mouse wheel'], ['Bag and gear', 'I'], ['Map', 'Tab or M'], ['Pause, free the mouse', 'Esc']);
    const p = padKeys(); if (p) dress(p); if (G.open) lend(SCHEME); changed?.();
  }
  function dress(p) { for (const [k, what] of Object.entries(SLOTS)) { const b = real(of(PAD, what)); if (b) p.labels[k] = glyph(b); }
    p.help = () => [['Run, or walk with a small push', '{stickL}'], ['Look around', '{stickR}'], ...ACTIONS.filter(a => of(PAD, a[0])).map(a => [a[0] === 'use' && !of(PAD, 'jump') ? 'Talk, pick up, open. Else: jump' : nameOf(a), glyph(real(of(PAD, a[0])))]), ['Dash', 'push {stickL} twice'], ['Next enemy while locked on', '{stickR} flick'], ...[['Bag and gear', 'bag'], ['Map', 'map']].filter(([, w]) => of(PAD, w)).map(([a, w]) => [a, `{${of(PAD, w)}}`]), ['Pause', '{start}']].map(([a, b]) => [a, withGlyphs(b)]); }
  onPad(on => { if (on && G.open) names(); });          // names() also tells the list in Settings, which otherwise keeps the old game's buttons

  // ---------- Settings ----------
  const box = el('div'); box.id = 'ocMap'; const head = el('div', 'lbl', 'Your buttons'), tip = el('p', 'ocTip', 'Choose a button here, then press the one you want.'), grid = el('div', 'ocMapRows'), again = el('button', '', 'Back to the normal buttons'); again.type = 'button'; box.append(head, tip, grid, again);
  const cells = []; let asking = null;
  for (const a of ACTIONS) { const word = el('span', 'ocWhat'); grid.append(word); for (const kind of ['pad', 'keys']) { const b = el('button'); b.type = 'button'; b.addEventListener('click', () => ask(kind, a[0], b)); if (kind === 'keys' && a[2] === 'pad') { grid.append(el('span')); continue; } grid.append(b); cells.push({ a, kind, b, word }); } }
  const two2 = el('p', 'ocTip'); tip.after(two2);          // the sign of the button one holds, wherever he put it
  function paint() { const m = real(of(PAD, 'more')); two2.hidden = !m; if (m) two2.innerHTML = `Abilities can also sit on two buttons: hold ${padIcon(m)} and press the second one.`; for (const { a, kind, b, word } of cells) { word.textContent = a[0] === 'use' && !of(PAD, 'jump') ? 'Interact (and jump, on a controller)' : nameOf(a); const at = of(kind === 'pad' ? PAD : KEYS, a[0]); if (kind === 'pad') { b.innerHTML = at ? padIcon(real(at)) : '–'; b.setAttribute('aria-label', `${word.textContent}, controller: ${real(at) || 'none'}`); } else { b.textContent = keyWord(at); b.setAttribute('aria-label', `${word.textContent}, keyboard: ${keyWord(at)}`); } b.classList.toggle('ocAsk', asking?.b === b); if (asking?.b === b) b.textContent = 'Press…'; } }
  const two = what => 'QWER'.includes(what) || what === 'potion' || what === 'dodge';          // what may sit on two buttons
  function give(kind, what, code) {
    const map = kind === 'pad' ? PAD : KEYS, was = of(map, what), other = map[code]; if (was === code) return; if (was) delete map[was];
    if (what === 'more' && map['more+' + code]) { map['more+' + was] = map['more+' + code]; delete map['more+' + code]; }          // the button that is held can't also be the second one
    map[code] = what; if (other && other !== what && was) map[was.startsWith('more+') && !two(other) ? Object.keys(BUTTONS).find(b => !map[b]) || was : was] = other; save(); names();
  }
  function done(text) { if (!asking) return; clearTimeout(asking.timer); asking.off.abort(); PAD_KEEP.grab = null; asking = null; tip.textContent = text || 'Choose a button here, then press the one you want.'; paint(); }
  function ask(kind, what, b) {
    done(); const off = new AbortController(), stop = e => { e.preventDefault(); e.stopImmediatePropagation(); }, on = (t, f) => addEventListener(t, f, { capture: true, signal: off.signal }); let free = false;
    asking = { b, off, timer: setTimeout(() => done('Nothing was pressed, so nothing changed.'), 8000) }; tip.textContent = kind === 'pad' ? 'Now press a button on the controller.' : 'Now press a key or a mouse button. Esc: leave it.'; paint();
    if (kind === 'pad') PAD_KEEP.grab = s => { if (!free) { free = !Object.values(s.down).some(Boolean); return; }
      if (what !== 'more' && s.any && PAD[s.any] === 'more') { const m = s.any; if (!Object.keys(s.hit).some(b => b !== m && s.hit[b])) { tip.textContent = 'Hold it, and press the second button.'; return; } }
      const m = of(PAD, 'more'), pressed = Object.keys(s.hit).find(b => s.hit[b] && !(what !== 'more' && b === m)), both = what !== 'more' && m && s.down[m]; if (!pressed) return; if (pressed === 'start') return done('That one always opens the pause. Nothing changed.'); if (NEW.newScreens && KEPT.pad.includes(pressed)) return done(SCREENS.kept); if (both && !two(what)) return done('Only abilities, the potion and the dash can sit on two buttons. Nothing changed.'); give('pad', what, (both ? 'more+' : '') + pressed); done('Done. ' + (!both && (pressed === 'up' || pressed === 'down') ? 'The Bag or the journal may have moved.' : '')); };
    on('keydown', e => { stop(e); if (e.code === 'Escape') return done('Nothing changed.'); if (kind === 'pad') return; if (NEW.newScreens && KEPT.keys.includes(e.code)) return done(SCREENS.kept); if (KEEP_KEYS.test(e.code)) return void (tip.textContent = `${keyWord(e.code)} is needed for something else. Press another one.`); give('keys', what, e.code); done('Done.'); });
    if (kind === 'keys') setTimeout(() => { if (off.signal.aborted) return; on('pointerdown', e => { stop(e); give('keys', what, 'Mouse' + e.button); const eat = x => { stop(x); }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 400); done('Done.'); }); }, 60);
  }
  again.addEventListener('click', () => { done(); fill(PAD, first.pad); fill(KEYS, first.keys); save(); names(); paint(); tip.textContent = 'Everything is where it was at the start.'; });
  const redraw = () => { names(); paint(); }; addEventListener('tf-signs', redraw);          // STILL WATER
  names(); paint();
  return { box, paint, names, give, asking: () => !!asking, reset: () => again.click(), stop() { done(); removeEventListener('tf-signs', redraw); box.remove(); SWAPS.splice(0, 6, ...old); if (door >= 0) SWAPS[door] = doorWas; } };
}
