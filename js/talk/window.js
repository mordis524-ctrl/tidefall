// TALKING TO SOMEONE, without a box (switch `newTalk`, the owner, Dec 31). Big clean words near the bottom, a soft dark behind them, the name in gold, Nolan's answers on the right.
// A whole line is there at once. A recorded line plays alone; a line without a recording makes one soft sound (js/talk/soft.js). Nobody mumbles.
// The same `createTalk` as js/quests/talk.js, its top says what open(), show() and the rest take. `side` and `others` are not used here: the answers are always on the right.
// Versions and numbers: js/data/talkLook.js. What lights up an answer: light.js. Layout and type: css/talk.css.
import { TALK_LOOKS, TALK_NOW as NOW } from '../data/talkLook.js';
import { badge } from '../quests/talk.js';
import { recorded } from '../quests/recorded.js';
import { mouse } from '../ui/stillSigns.js';
import { padIcon } from '../ui/padIcons.js';
import { windowUnit as unit } from '../ui/size.js';
import { lantern } from './lantern.js';
import { createLight, ink } from './light.js';
import { soft } from './soft.js';

if (typeof document !== 'undefined' && !document.querySelector('link[href*="css/talk.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/talk.css', import.meta.url).href; document.head.append(l); }
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const again = (e, cls) => { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };
// what he holds right now: the controller (js/controls/padRun.js says so), the keyboard or the mouse
let last = 'keys', mx = 0, my = 0, moved = false; const hand = () => document.documentElement.classList.contains('padOn') ? 'pad' : last;
if (typeof addEventListener !== 'undefined') {
  addEventListener('keydown', e => { if (e.isTrusted) last = 'keys'; }, true); addEventListener('pointerdown', e => { if (e.isTrusted && e.pointerType === 'mouse') last = 'mouse'; }, true);
  // the browser also says `move` when only the page under a resting mouse has changed: that isn't him
  addEventListener('pointermove', e => { if (!e.isTrusted || e.pointerType !== 'mouse') return; moved = e.clientX !== mx || e.clientY !== my; if (Math.hypot(e.clientX - mx, e.clientY - my) > 3) last = 'mouse'; mx = e.clientX; my = e.clientY; }, { capture: true, passive: true });
}
const SIGNS = {
  pad: { go: () => padIcon('south'), back: () => padIcon('east'), sound: () => padIcon('north') },
  keys: { go: () => '<kbd>Space</kbd>', back: () => '<kbd>Esc</kbd>', sound: () => '<kbd>V</kbd>' },
  mouse: { go: () => mouse(0), back: () => '<kbd>Esc</kbd>', sound: () => '<kbd>V</kbd>' },
};

export function createTalk({ root = document.body } = {}) {
  const V = TALK_LOOKS[NOW.look], box = el('section'), dark = el('div', 'tkDark'), night = el('div', 'tkNight'), behind = el('div', 'tkLight'), name = el('div', 'tkName'), line = el('p', 'tkLine'), list = el('div', 'tkAnswers'), signs = el('div', 'tkSigns'), heard = el('span', 'tkHeard');
  box.id = 'qTalk'; box.className = 'newTalk look-' + NOW.look; box.hidden = true; box.setAttribute('aria-label', 'Conversation'); heard.setAttribute('aria-live', 'polite'); name.setAttribute('aria-hidden', 'true'); line.setAttribute('aria-hidden', 'true');
  const test = NOW.testing ? el('div', 'tkTry') : null, pools = V.ink ? [document.createElement('canvas'), document.createElement('canvas')] : null; if (pools) { dark.append(pools[0]); night.append(pools[1]); }
  box.append(dark, night, behind, name, line, list, signs, heard); if (test) box.append(test); root.append(box); const light = createLight(V.light, behind);
  let o = null, scene = null, at = 0, pages = [], page = 0, person = null, voice = null, turn = 0, out = 0, later = null, asking = 0, since = 0, talks = 0, on = -1, held = '', nameX = null, look = 0, poolKey = '';

  // ---- one line ----
  // No more than three rows at a time. What is longer goes on with the next press, cut after a sentence where there is one. Not one word changes.
  function cut(text) {
    const rows = t => { line.textContent = t; return Math.round(line.offsetHeight / parseFloat(getComputedStyle(line).lineHeight)); }, all = []; let rest = text;
    while (rest && rows(rest) > NOW.lines) {
      const ends = [...rest.matchAll(/\s+/g)].map(m => m.index); let lo = 0, hi = ends.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; rows(rest.slice(0, ends[m])) <= NOW.lines ? lo = m : hi = m - 1; }
      if (!ends.length) break; const fits = ends.slice(0, lo + 1), stop = fits.filter(i => i > ends[lo] * .45 && /[.!?…]["”’)]?$/.test(rest.slice(0, i))).at(-1) ?? ends[lo]; all.push(rest.slice(0, stop)); rest = rest.slice(stop).trimStart(); if (!stop) break;
    }
    all.push(rest); return all;
  }
  const write = () => { line.textContent = pages[page]; again(line, 'in'); since = 0; };
  function say() {
    const l = scene.lines[at]; if (!l) return o?.onOver?.();
    person = o.who(l.who ?? null) || {}; const called = l.who ? person.name || '' : '', fresh = name.textContent !== called; box.classList.toggle('story', !l.who); name.textContent = called; name.hidden = !called; if (fresh) { again(name, 'in'); nameX = null; }
    heard.textContent = (called ? called + ': ' : '') + l.text; clear(); talks = Math.min(6, l.text.length * .05);          // so long his hands and face talk along when nobody is recorded
    pages = cut(l.text); page = 0; write(); stand(); o.onLine?.(l.who ?? null, l);
    voice?.stop(); voice = null; const mine = ++turn, file = recorded.find(o.land, scene.id, l.n, l.sound && (/[/:]/.test(l.sound) ? new URL(l.sound, document.baseURI).href : l.sound)), alone = () => { soft.play(); if (lastLine() && page === pages.length - 1) asking = NOW.ask; };
    if (!file) return alone();
    voice = { stop() {} };                                                 // until the file is here
    file.then(f => {
      if (mine !== turn || !o) return; if (!f) { voice = null; return alone(); }
      // a line of more than three rows turns its page when the voice gets there
      let n = 0; const upto = pages.map(p => n += p.length + 1);
      voice = recorded.play(f, l.text, { onLetters(k) { if (mine === turn && page < pages.length - 1 && k > upto[page]) { page++; write(); } }, onDone() { if (mine !== turn) return; voice = null; if (lastLine()) answers(); } });
    });
  }
  const lastLine = () => at >= scene.lines.length - 1 && scene.choices.length > 0;
  function next() {
    if (!o || out || list.children.length || since < NOW.soon) return;
    if (page < pages.length - 1) { page++; write(); voice?.stop(); voice = null; turn++; if (lastLine() && page === pages.length - 1) asking = NOW.ask; return; }
    if (lastLine()) { voice?.stop(); voice = null; turn++; return answers(); }
    if (at < scene.lines.length - 1) { at++; say(); } else { voice?.stop(); voice = null; turn++; o.onOver?.(); }
  }

  // ---- the answers ----
  function clear() { asking = 0; on = -1; list.replaceChildren(); list.className = 'tkAnswers'; box.classList.remove('asks'); light.to(null); held = ''; }
  function answers() {
    asking = 0; if (list.children.length) return; since = 0; box.classList.add('asks'); held = '';
    scene.choices.slice(0, 9).forEach((c, n) => {
      const b = el('button', 'tkAnswer' + (c.open ? '' : ' shut')), words = el('span', 'tkWords'), mark = badge(c.ask); b.type = 'button'; b.style.setProperty('--n', n);
      if (c.open && c.ask) words.append(el('em', 'tkTag', c.ask.tag)); words.append(c.text); if (!c.open) { words.append(el('small', 'tkWhy', c.why)); b.setAttribute('aria-disabled', 'true'); }
      if (c.counts && c.open) words.append(lantern()); if (mark) b.append(mark); b.append(words); 
      b.onclick = () => pick(n); b.onfocus = () => choose(n); b.onpointerenter = e => { if (e.pointerType !== 'mouse') choose(n); }; b.onpointermove = () => { if (moved && on !== n) choose(n); }; list.append(b);
    });
    place(true); choose(0);
  }
  const rect = b => { const L = list.offsetLeft, T = list.offsetTop; return { x: L + b.offsetLeft, y: T + b.offsetTop, w: b.offsetWidth, h: b.offsetHeight, home: T + list.offsetHeight * .5 }; };
  function choose(n) { if (out || !list.children[n]) return; on = n; [...list.children].forEach((b, i) => b.classList.toggle('on', i === n)); light.to(rect(list.children[n]), !scene.choices[n].open); }
  function pick(n) {
    const b = list.children[n], c = scene.choices[n]; if (!o || !c || !b || out || since < NOW.guard) return; choose(n);
    if (!c.open) { again(b, 'no'); return; }
    soft.play(); list.classList.add('picked'); b.classList.add('mine'); out = c.counts ? NOW.counts : NOW.picked; const f = o.onChoose, i = c.i; later = () => f?.(i, c);
  }

  // ---- where things stand ----
  const inside = p => p && p[0] > 0 && p[1] > 0 && p[0] < innerWidth && p[1] < innerHeight;
  const faces = () => [...new Set(['hero', ...scene.lines.map(l => l.who).filter(Boolean)])].map(id => o.who(id)?.spot?.()).filter(inside);
  // The answers stand on the right, over the words. A face in their way: they step aside, never over it.
  function place(first) {
    if (!list.children.length) return; const u = unit(), W = innerWidth, H = innerHeight, r = 105 * u, heads = faces(), floor = Math.min(name.hidden ? line.offsetTop : name.offsetTop, line.offsetTop) - 34 * u;
    const fit = (x, w, low) => { list.style.width = w + 'px'; const h = list.offsetHeight, y = Math.max(40 * u, low ? floor - h : Math.min(floor - h, H * .47 - h / 2)); return { x, y, w, h, hits: heads.filter(f => f[0] > x - r && f[0] < x + w + r && f[1] > y - r && f[1] < y + h + r).length }; };
    const right = W - 96 * u, wide = Math.min(W * .45, 690 * u), edge = Math.max(0, ...heads.map(f => f[0])) + r + 12 * u; let best = null;
    for (const [w, low] of [[wide, false], [wide, true], [Math.max(430 * u, Math.min(wide, right - edge)), false], [Math.max(430 * u, Math.min(wide, right - edge)), true]]) { const f = fit(right - w, w, low); if (!best || f.hits < best.hits) best = f; if (!best.hits) break; }
    const k = [best.x, best.y, best.w].map(Math.round).join(); list.style.width = best.w + 'px'; if (k === held) return; held = k; list.style.left = best.x + 'px'; list.style.top = best.y + 'px'; if (!first && on >= 0) light.to(rect(list.children[on]), !scene.choices[on].open);
  }
  // The brush version writes the name under whoever speaks; the other two keep one place (css/talk.css).
  function stand(dt = 0) {
    name.style.top = line.offsetTop - name.offsetHeight + 'px'; if (V.name !== 'speaker' || name.hidden) return;
    const u = unit(), s = person?.spot?.(), from = line.offsetLeft, to = from + line.offsetWidth * .62 - name.offsetWidth, want = inside(s) ? Math.max(from, Math.min(to, s[0] - name.offsetWidth / 2)) : from;
    nameX = nameX === null || !dt ? want : Math.abs(want - nameX) < 3 * u ? nameX : nameX + (want - nameX) * (1 - Math.exp(-dt * 4)); name.style.left = nameX + 'px';
  }
  function pool() { if (!pools) return; const k = innerWidth + 'x' + innerHeight; if (k === poolKey) return; poolKey = k; ink(pools[0], innerWidth, innerHeight * .58, 'foot'); ink(pools[1], innerWidth * .66, innerHeight, 'night'); }
  pool();                                                                 // painted while the place still loads, never in the middle of the game
  let signKey = '';
  function tell() {
    const h = hand(), asks = list.children.length > 0, k = [h, asks, !!o.onLeave, soft.id, h === 'pad' && padIcon('south')].join(); if (k === signKey) return; signKey = k; const S = SIGNS[h], row = (s, t) => `<span>${s}${t}</span>`;
    signs.innerHTML = row(S.go(), asks ? 'Choose' : 'Go on') + (o.onLeave ? row(S.back(), 'Leave') : ''); if (test) test.innerHTML = `${S.sound()}<span>Sound ${soft.place} of ${soft.count}: ${soft.name}</span>`;
  }

  // ---- hands ----
  for (const e of ['pointerdown', 'mousedown']) box.addEventListener(e, x => x.stopPropagation());
  box.addEventListener('click', e => { e.stopPropagation(); if (test?.contains(e.target)) soft.next(); else if (!e.target.closest('.tkAnswer')) next(); }); box.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); });
  const go = by => { const n = list.children.length; if (!n) return; const to = ((on < 0 ? by > 0 ? -1 : 0 : on) + by + n) % n; list.children[to].focus({ preventScroll: true }); choose(to); };
  const keys = e => {
    if (!o || e.ctrlKey || e.metaKey || e.altKey) return; e.stopImmediatePropagation(); const n = /^(Digit|Numpad)([1-9])$/.exec(e.code)?.[2]; if (/^F\d/.test(e.code)) return; e.preventDefault();
    if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.code === 'Tab' && !e.shiftKey) return go(1); if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Tab') return go(-1); if (e.repeat) return;
    if (e.code === 'Escape') { if (o.onLeave && !out) o.onLeave(); return; } if (test && e.code === 'KeyV') return soft.next();
    if (n) return list.children.length ? pick(n - 1) : next(); if (['Space', 'Enter', 'NumpadEnter', 'KeyX'].includes(e.code)) list.children.length ? pick(on) : next();
  };
  const resize = () => { if (!o) return; pool(); const asks = list.children.length, l = scene.lines[at]; if (l) { const p = page; pages = cut(l.text); page = Math.min(p, pages.length - 1); line.textContent = pages[page]; stand(); } held = ''; if (asks) place(); };
  addEventListener('keydown', keys, true); addEventListener('resize', resize); document.fonts?.addEventListener?.('loadingdone', resize);

  const api = {
    get on() { return !!o; },
    get state() { return o ? { scene: scene.id, line: at, n: scene.lines[at]?.n ?? at, speaking: !!voice || since < talks, answers: [...list.children].map(b => b.querySelector('.tkWords').textContent), side: 'right' } : null; },
    open(opts) { o = opts; later = null; out = 0; signKey = ''; box.hidden = false; pool(); document.documentElement.classList.add('qTalking'); requestAnimationFrame(() => box.classList.add('on')); api.show(opts.scene); },
    show(s) { scene = s; at = 0; out = 0; later = null; say(); if (s.id && o) recorded.prepare(o.land, [s.id]).then(() => o && recorded.prepare(o.land, o.ahead?.(s.id) || [])); },
    close() { if (!o) return; o = null; turn++; voice?.stop(); voice = null; out = 0; asking = 0; box.classList.remove('on'); document.documentElement.classList.remove('qTalking'); setTimeout(() => { if (!o) { box.hidden = true; clear(); name.textContent = ''; } }, 260); },
    next, pick, dispose() { api.close(); removeEventListener('keydown', keys, true); removeEventListener('resize', resize); document.fonts?.removeEventListener?.('loadingdone', resize); box.remove(); },
    open_: () => scene?.choices.map((c, i) => c.open ? i : -1).filter(i => i >= 0) || [],     // for checks: which answers can be picked
    get voiced() { return !!voice?.skip; },                                                   // a recording is being heard right now
    faces,
    update(dt) {
      if (!o) return; since += dt; if (out > 0 && (out -= dt) <= 0) { out = 0; const f = later; later = null; f?.(); if (!o) return; }
      if (asking > 0 && (asking -= dt) <= 0) answers(); light.update(dt); stand(dt); if ((look -= dt) < 0) { look = .2; tell(); place(); }
    },
  };
  return api;
}
