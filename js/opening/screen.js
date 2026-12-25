// THE OPENING, everything flat on the screen: dark water, eyelids, a line without a box, a hint, the three small windows. Looks: css/opening.css
import { DYES, STARTING_DYES } from '../data/dyes.js';
import { HAIR_COLORS } from '../heroModel.js';
import { MODELS } from '../models.js';
import { CLASS_WORDS } from '../data/demo/classes.js';
import { CLASSES } from '../data/classes.js';
import { speak } from '../talk/mumble.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
export function createScreen() {
  const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/opening.css', import.meta.url).href; document.head.append(css);
  const root = el('div'); root.id = 'op'; document.body.append(root); document.body.classList.add('opening');
  const dark = el('div', 'opDark'), up = el('div', 'opLid up'), low = el('div', 'opLid low'), say = el('div', 'opSay'), hint = el('div', 'opHint'), foe = el('div', 'opFoe'), life = el('i'), tag = el('div', 'opTag'); say.setAttribute('role', 'status'); hint.setAttribute('role', 'status'); tag.hidden = true;
  // the way up is far away and bright; weed leans in from both sides
  const kelp = (seed, side) => { let d = ''; const r = n => { const x = Math.sin(seed * 12.99 + n * 78.23) * 43758.5; return x - Math.floor(x); };
    const ribbon = (x, y, h, lean, wave, w) => { const L = [], R = []; for (let k = 0; k <= 16; k++) { const u = k / 16, X = x + lean * u * u + wave * Math.sin(u * 5.2 + x) * u, Y = y - h * u, q = w * Math.sin(Math.min(1, u * 1.15 + .12) * Math.PI) ** .7 * (1 - u * .35) + (u < .93 ? 2.2 : 0); L.push(`${(X - q).toFixed(1)} ${Y.toFixed(1)}`); R.unshift(`${(X + q).toFixed(1)} ${Y.toFixed(1)}`); } d += `<path d="M${L.join('L')}L${R.join('L')}Z"/><path class="rib" d="M${L.map((p, k) => { const [a, y_] = p.split(' '), b = R[R.length - 1 - k].split(' ')[0]; return ((+a + +b) / 2).toFixed(1) + ' ' + y_; }).join('L')}"/>`; };
    for (let i = 0; i < 7; i++) { const x = 30 + i * 46 + 18 * r(i); ribbon(x, 1010, (330 + 560 * r(i + 20)) * (1 - i / 10), (r(i + 40) - .35) * 120, 16 + 20 * r(i + 60), 15 + 12 * r(i + 80)); }
    const s = el('span', 'opKelp ' + side); s.innerHTML = `<svg viewBox="0 0 360 1000" preserveAspectRatio="none"><defs><linearGradient id="kelp${seed}" gradientUnits="userSpaceOnUse" x1="0" y1="80" x2="0" y2="1000"><stop offset="0" stop-color="${/far/.test(side) ? '#1b7f97' : '#0f5570'}"/><stop offset=".55" stop-color="${/far/.test(side) ? '#0c3f5e' : '#072a42'}"/><stop offset="1" stop-color="#030f1d"/></linearGradient></defs><g fill="url(#kelp${seed})">${d}</g></svg>`; return s; };
  const bed = el('span', 'opBed'); bed.innerHTML = '<svg viewBox="0 0 1600 300" preserveAspectRatio="none"><defs><linearGradient id="opBed1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a6c86"/><stop offset=".4" stop-color="#0a3450"/><stop offset="1" stop-color="#030f1d"/></linearGradient><linearGradient id="opBed2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d4560"/><stop offset="1" stop-color="#030d19"/></linearGradient></defs><g fill="#0d3c58" opacity=".85"><path d="M600 176C640 120 742 104 846 118C900 126 936 146 952 178Z"/><path d="M640 150L634 70L642 68L652 146ZM700 130L690 36L700 33L714 128ZM764 120L758 22L769 20L778 120ZM828 122L830 44L840 44L842 124ZM888 136L896 74L904 76L902 142Z"/><path d="M572 96L586 90L620 186L604 190Z"/></g><path fill="url(#opBed1)" d="M0 214C120 188 200 206 300 186C392 168 470 190 560 172C640 158 700 176 790 166C880 158 960 182 1050 172C1170 160 1250 194 1360 176C1450 164 1530 184 1600 176V300H0Z"/><path fill="none" stroke="#5fd0d6" stroke-opacity=".28" stroke-width="2" d="M0 214C120 188 200 206 300 186C392 168 470 190 560 172C640 158 700 176 790 166C880 158 960 182 1050 172C1170 160 1250 194 1360 176C1450 164 1530 184 1600 176"/><path fill="none" stroke="#5fd0d6" stroke-opacity=".10" stroke-width="2" d="M180 226C300 210 360 226 470 210M620 204C720 190 800 210 930 196M1040 212C1150 198 1240 222 1380 204"/><path fill="url(#opBed2)" d="M0 262C240 214 420 250 620 226C700 214 720 196 760 198C808 200 820 226 900 232C1120 246 1330 206 1600 250V300H0Z"/></svg>';   // the bottom of the sea, far below the light
  dark.append(el('span', 'opSun'), el('span', 'opRays'), bed, kelp(3, 'left far'), kelp(8, 'right far'), kelp(1, 'left'), kelp(5, 'right'));
  for (let i = 0; i < 26; i++) { const b = el('i'), r = Math.random; b.style.cssText = `left:${r() * 100}%;--s:${4 + r() * 13}px;--d:${7 + r() * 9}s;--w:${-r() * 14}s;--x:${(r() - .5) * 90}px`; dark.append(b); }
  foe.append(el('b', '', 'Crab'), el('span')); foe.lastChild.append(life); root.append(up, low, dark, say, hint, tag, foe); let left = 0, card = null;
  const window_ = cls => { card?.remove(); card = el('section', 'opCard ' + cls); for (const t of ['pointerdown', 'mousedown', 'click', 'contextmenu']) card.addEventListener(t, e => e.stopPropagation()); root.append(card); return card; };
  const go = (text, f) => { const b = el('button', 'opGo', text); b.type = 'button'; b.onclick = f; return b; };
  const row = (box, title, list, now, pick) => { const s = el('div', 'opSw'); box.append(el('div', 'lbl', title), s);
    for (const [id, color, name] of list) { const b = el('button', id ? '' : 'own'); b.type = 'button'; b.title = name; b.setAttribute('aria-label', title + ': ' + name); if (color) b.style.background = color; b.classList.toggle('on', id === now); b.onclick = () => { for (const x of s.children) x.classList.toggle('on', x === b); pick(id); }; s.append(b); } };
  const labels = [];
  const api = {
    root, dark(on) { dark.classList.toggle('off', !on); document.body.classList.toggle('opDeep', on); if (!on) setTimeout(() => dark.remove(), 1800); }, noDark() { dark.remove(); for (const l of [up, low]) l.remove(); },
    eyes(how, seconds) { for (const l of [up, low]) { l.style.setProperty('--t', seconds + 's'); l.classList.toggle('half', how === 'half'); l.classList.toggle('open', how === 'open'); } },
    say(who, text, voice, low = false) { say.classList.toggle('low', low); say.replaceChildren(el('b', '', who), el('span', '', text)); say.classList.add('on'); left = 2 + text.length * .055; speak(text, voice, {}); },
    foe(k) { foe.classList.toggle('on', k != null); if (k != null) life.style.transform = `scaleX(${Math.max(0, k).toFixed(3)})`; },   // the crab's health
    quiet() { left = 0; say.classList.remove('on'); },
    hint(text) { if (text) hint.replaceChildren(...text.split(/\[(.+?)\]/).map((t, i) => i % 2 ? el('kbd', '', t) : t));/* [Space] = a drawn key */ hint.classList.toggle('on', !!text); },
    tag(text, at) { tag.hidden = !text; if (text) { tag.textContent = text; tag.style.transform = `translate(${at[0].toFixed(1)}px,${at[1].toFixed(1)}px) translate(-50%,-50%)`; } },
    // what stands above it is a Warrior's, a Rogue's ...: always there while he picks
    names(list) { while (labels.length < list.length) { const b = el('div', 'opKind'); labels.push(b); root.append(b); } labels.forEach((b, i) => { const n = list[i]; b.hidden = !n?.at; if (!n?.at) return; if (b.textContent !== n.text) b.textContent = n.text; b.classList.toggle('on', n.on); b.style.transform = `translate(${n.at[0].toFixed(1)}px,${n.at[1].toFixed(1)}px) translate(-50%,0)`; }); },
    name(done) { const c = window_('opName'), i = el('input'); i.maxLength = 16; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Your name'); const ok = () => { const n = i.value.trim(); if (!n) { i.focus(); i.placeholder = 'Say your name'; return; } api.close(); done(n); };
      for (const k of ['keydown', 'keyup', 'keypress']) i.addEventListener(k, e => { e.stopPropagation(); if (k === 'keydown' && e.key === 'Enter') ok(); }); c.append(el('h2', '', 'What’s your name?'), i, go('That’s my name', ok)); setTimeout(() => i.focus(), 60); },
    weapon(cls, take) { const c = window_('opWeapon'), W = CLASS_WORDS[cls]; c.append(el('h2', '', CLASSES[cls].name), el('small', '', W[0]), el('p', '', W[1]), go('Take it', take)); },
    look(model, draft, change, done) { const c = window_('opLook'), hair = HAIR_COLORS.map((h, i) => [h, h, h ? 'color ' + i : 'as it is']), M = MODELS[model]; c.append(el('h2', '', 'Your look'));
      row(c, 'Hair', hair, draft.hair, v => { draft.hair = v; change(); }); if (M?.hair2) row(c, M.hair2, hair, draft.hair2, v => { draft.hair2 = v; change(); });
      row(c, 'Clothes', STARTING_DYES.map(d => [d, d && DYES[d].hex, d ? DYES[d].name : 'as they are']), draft.main, v => { draft.main = v; change(); }); c.append(go('That’s me', done)); },
    close() { card?.remove(); card = null; }, get open() { return !!card; },
    fight(on) { document.body.classList.toggle('opFight', on); }, done() { document.body.classList.remove('opening', 'opFight'); },
    update(dt) { if (left > 0 && (left -= dt) <= 0) say.classList.remove('on'); },
  };
  return api;
}
