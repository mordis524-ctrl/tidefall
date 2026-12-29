// NEW SCREENS, what the player chooses: does the fight screen fade, how big are the words. One place keeps it (per machine), --ts on <html> tells the styles.
import { CHOICES, SAVED, START } from '../data/newScreens.js';
import { HOWS, STILL, choose as signs } from '../ui/stillSigns.js';   // STILL WATER

const root = document.documentElement, listeners = new Set();
export const chosen = { ...START };
try { const w = JSON.parse(localStorage.getItem(SAVED) || '{}'); if (w.fade === 0 || w.fade === 1) chosen.fade = w.fade; if (CHOICES.text.steps.includes(w.text)) chosen.text = w.text; if (STILL && HOWS.includes(w.signs)) signs(chosen.signs = w.signs, false); } catch { /* storage blocked */ }
export const onChoice = f => { listeners.add(f); };
const apply = () => root.style.setProperty('--ts', chosen.text);
export function choose(what, value) {
  chosen[what] = value; if (what === 'signs') signs(value); try { localStorage.setItem(SAVED, JSON.stringify(chosen)); } catch { /* this visit only */ }
  apply(); for (const f of listeners) f(what); dispatchEvent(new Event('resize'));          // whatever is measured in pixels measures again
}
apply();

// the two rows in Settings, at the very top, because the message of the first fade sends him there
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
export function screenRows() {
  const at = document.querySelector('#settings .panel > .lbl'); if (!at || document.getElementById('scSet')) return;
  const box = el('div'), paint = []; box.id = 'scSet';
  const row = (what, name, list) => { const cell = el('div'), r = el('div', 'row'); cell.append(el('div', 'lbl', name), r); r.setAttribute('role', 'group'); r.setAttribute('aria-label', name);
    for (const [value, word] of list) { const b = el('button', '', word); b.type = 'button'; b.dataset[what] = value; b.addEventListener('click', () => choose(what, value)); paint.push(() => b.setAttribute('aria-pressed', chosen[what] === value)); r.append(b); } box.append(cell); };
  row('fade', CHOICES.fade.name, CHOICES.fade.words.map((w, i) => [i, w]));
  row('text', CHOICES.text.name, CHOICES.text.steps.map(s => [s, Math.round(s * 100) + '%']));
  if (STILL) { chosen.signs ??= 'auto'; row('signs', CHOICES.signs.name, HOWS.map((h, i) => [h, CHOICES.signs.words[i]])); }
  at.before(box); const all = () => paint.forEach(f => f()); onChoice(all); all();
}
