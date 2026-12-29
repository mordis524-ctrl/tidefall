// CONTROLLER, words and pictures on the screen: every line that names a key says the button instead while a controller is in use, and gets its
// own words back afterward. What changes where: SWAPS in js/data/controller.js. Also the controller's part of Settings.
import { HELP, SWAPS, WORDS } from '../data/controller.js';
import { SCHEMES } from '../data/controls.js';
import { STILL } from '../ui/stillSigns.js';
import { glyph, padIcon, withGlyphs } from '../ui/padIcons.js';

const $ = id => document.getElementById(id), was = new Map();   // node -> { had, now }: what stood there, what we wrote

function put(node, now, key) { was.set(node, { had: node[key], now, key }); node[key] = now; }
export function applyWords() {
  for (const s of SWAPS) for (const n of document.querySelectorAll(s.on)) {
    if (s.icon) { if (!n.querySelector('.pad-ic')) { const had = n.textContent; n.innerHTML = padIcon(s.icon); was.set(n, { had, now: n.innerHTML, key: 'innerHTML', plain: true }); } continue; }
    const to = withGlyphs(s.to);
    if (s.whole) { if (n.textContent !== to) put(n, to, 'innerHTML'); continue; }
    if (!s.find) { if (n.textContent !== to) put(n, to, 'textContent'); continue; }
    const walk = document.createTreeWalker(n, 4);
    for (let t; (t = walk.nextNode());) if (s.find.test(t.data)) put(t, t.data.replace(s.find, to), 'data');
  }
}
export function restoreWords() {
  for (const [n, r] of was) if (n.isConnected && (r.plain ? n.querySelector('.pad-ic') : n[r.key] === r.now || r.key === 'innerHTML')) { if (r.plain) n.textContent = r.had; else n[r.key] = r.had; }
  was.clear();
}

// The Controls list in Settings. A row that only some heroes have comes with the same row of the keyboard's list (js/data/controls.js).
export function padHelp({ coop = false } = {}) {
  const there = name => Object.values(SCHEMES).some(s => s.help.some(h => h[0] === name));
  return HELP.filter(([, , when]) => !when || (when === 'coop' ? coop : when === 'alone' ? !coop : there(when))).map(([what, keys]) => [what, withGlyphs(keys)]);
}

// Settings: rumble on or off, and the controller's list while the mouse is in use. Comes when a controller has been touched once.
export function padSettings({ rumble, setRumble, canRumble, inUse, help, signs, setSigns }) {
  const list = $('keyList'); if (!list) return; let box = $('padBox');
  if (!box) {
    box = document.createElement('div'); box.id = 'padBox'; const name = document.createElement('div'), row = document.createElement('div'), b = document.createElement('button');
    name.className = 'lbl'; name.textContent = WORDS.settings.title; row.className = 'row'; b.type = 'button'; b.id = 'padRumble'; b.className = 'alt'; b.addEventListener('click', () => { setRumble(!rumble()); padSettings({ rumble, setRumble, canRumble, inUse, help, signs, setSigns }); });
    const more = document.createElement('div'); more.className = 'keys'; more.id = 'padList'; row.append(b); box.append(name, row, more); list.after(box);
    // which signs: by the controller's own name, or as he says (some programs make a PlayStation controller look like an Xbox one)
    const which = document.createElement('div'), what = document.createElement('div'); what.className = 'lbl'; what.textContent = WORDS.settings.signs; which.className = 'row'; which.id = 'padSigns';
    for (const [k, word] of Object.entries(WORDS.settings.kinds)) { const c = document.createElement('button'); c.type = 'button'; c.className = 'alt'; c.dataset.kind = k; c.textContent = word; c.addEventListener('click', () => setSigns(k)); which.append(c); } what.hidden = which.hidden = STILL;/* it has a row of its own */ box.append(what, which);
  }
  for (const c of $('padSigns').children) c.setAttribute('aria-pressed', c.dataset.kind === signs());
  const b = $('padRumble'), on = rumble(); b.textContent = on ? WORDS.settings.on : WORDS.settings.off; b.setAttribute('aria-pressed', on); b.parentNode.hidden = box.firstChild.hidden = !canRumble() && inUse();
  const more = $('padList'); more.hidden = inUse(); box.firstChild.textContent = canRumble() ? WORDS.settings.title : WORDS.settings.list; b.hidden = !canRumble();
  more.replaceChildren(...help().map(([what, keys]) => { const r = document.createElement('div'), a = document.createElement('span'), k = document.createElement('b'); a.textContent = what; k.textContent = keys; r.append(a, k); return r; }));
}
export { glyph };
