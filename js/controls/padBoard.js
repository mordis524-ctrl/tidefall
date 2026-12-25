// CONTROLLER, the letter board: writing a name with nothing but a controller. Its buttons are walked through like any other window
// (js/controls/padMenu.js); on top of that the left button of the four erases, the upper one makes a space, start says done.
import { BOARD, WORDS } from '../data/controller.js';
import { glyph } from '../ui/padIcons.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let open = null;
export const board = {
  get on() { return !!open; },
  open(input, done) {
    this.close(); const W = WORDS.board, name = input.matches(BOARD.names), most = input.maxLength > 0 ? input.maxLength : 200, box = el('div'), panel = el('section'), title = el('h2', '', name ? W.name : input.getAttribute('aria-label') || input.placeholder || W.title), line = el('div', 'pbLine'), keys = el('div', 'pbKeys'), row = el('div', 'pbActs');
    box.id = 'padBoard'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); line.setAttribute('role', 'status'); let big = !input.value;
    const letters = [];
    const paint = () => { line.replaceChildren(el('span', '', input.value), el('i')); for (const b of letters) b.textContent = big ? b.dataset.k.toUpperCase() : b.dataset.k; shift.textContent = big ? W.small : W.big; };
    const say = v => { input.value = v.slice(0, most); input.dispatchEvent(new Event('input', { bubbles: true })); paint(); };
    const type = k => { if (input.value.length >= most) return; const up = big; if (big) big = false; if (k === ' ') big = true; say(input.value + (up ? k.toUpperCase() : k)); };
    const button = (text, cls, f) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', f); return b; };
    for (const r of [...(name ? [] : [BOARD.digits]), ...BOARD.rows]) for (const k of r) { if (k === ' ') { const b = button('', 'pbBlank', () => type(' ')); b.setAttribute('aria-label', W.space); b.append(el('u')); keys.append(b); continue; } const b = button(k, '', () => type(k)); b.dataset.k = k; letters.push(b); keys.append(b); }
    const act = (word, pic, f, cls = 'alt') => { const b = button('', cls, f); b.append(...(pic ? [el('em', '', glyph(pic))] : []), el('span', '', word)); return b; }, shift = button('', 'alt', () => { big = !big; paint(); });
    row.append(act(W.erase, 'west', () => this.erase()), shift);
    if (name) row.append(act(W.surprise, '', () => { let n; do n = BOARD.surprise[Math.floor(Math.random() * BOARD.surprise.length)]; while (n === input.value); big = false; say(n); }));
    const ok = act(W.done, 'start', () => this.done(), 'pbDone'); row.append(ok);
    for (const t of ['pointerdown', 'mousedown', 'click']) box.addEventListener(t, e => e.stopPropagation());
    panel.append(title, line, keys, row); box.append(panel); (input.closest('dialog[open]') || document.body).append(box);
    open = { box, input, done, erase: () => { if (input.value.length < 2) big = true; say(input.value.slice(0, -1)); }, space: () => type(' '), shift: () => { big = !big; paint(); } }; paint();
  },
  erase() { open?.erase(); }, space() { open?.space(); }, shift() { open?.shift(); },
  done() { const o = open; if (!o) return; this.close(); o.input.dispatchEvent(new Event('change', { bubbles: true })); o.done?.(o.input); },
  close() { open?.box.remove(); open = null; },
};
