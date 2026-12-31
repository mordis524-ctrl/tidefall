// THE SOUL BOARD, its words: names on the water, the soul one looks at, the two who come along, the buttons. Only the page, no rules. Look: css/soulBoard.css.
import { FLAMES, FLAME_PICTURE, RAMP_AT, SPOTS } from '../data/soulBoard.js'; import { createTree, isLast, isPower, parentOf, spotOf, thing } from './tree.js'; import { isPicture, urlOf } from './symbols.js';
import { costOf, countOf, fusionOf, lastOf, laterCost, laterWorth, partnersOf, worthOf } from './rules.js';
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const KEYS = { south: 'Enter', east: 'Esc', north: 'Tab', l2: 'Q', r2: 'E' };

// Everything the player reads here that isn't about one soul
const SAY = {
  note: 'Memories stay in', noteOff: 'Once you put a memory in, you can only take it out again on your boat. It’s free there.', noteNone: 'Once you put a memory in, you can only take it out again when you have a boat. It’s free there.', yes: 'Got it', no: 'Back',
  empty: 'No souls yet', emptyText: 'When a soul joins you, it shows up here.', many: n => n === 1 ? 'a memory' : n + ' memories',
};
export function createWords({ host, souls, base = '', act, sign: other }) {
  const root = el('div', 'sbWords'), names = el('div', 'sbNames'), side = el('section', 'sbSide'), top = el('div', 'sbTop'), pair = el('div', 'sbPair'), keys = el('div', 'sbKeys'), say = el('div', 'sbSay'), none = el('div', 'sbEmpty', `<b>${SAY.empty}</b><span>${SAY.emptyText}</span>`), note = el('div', 'sbNote'); note.setAttribute('role', 'dialog'); const halo = el('div', 'sbHalo'); root.append(none, halo, names, el('div', 'sbShade'), side, top, pair, keys, say, note); host.append(root); say.setAttribute('role', 'status');
  const by = new Map(souls.map(s => [s.id, s])), tags = new Map(), rings = {}; let pad = false, last = '';
  for (const s of souls) { const t = el('div', 'sbName', `<b></b><span class="sbPips"><i></i><i></i><i></i></span><em></em>`); t.firstChild.textContent = s.name; t.style.setProperty('--c', FLAMES[s.color].ramp[5]); t.hidden = true; names.append(t); tags.set(s.id, t); }
  const sign = (b, title = '') => pad ? other?.(b) || `<img class="sbSign${/^[lr]2$/.test(b) ? ' wide' : ''}" src="${base}assets/ui/still/${b}.webp" alt="${title || b}">` : `<kbd>${KEYS[b]}</kbd>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // The flame with a face in it, once more for the page: the same grey picture, colored here.
  const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = base + u; });
  const N = 256, ready = load(FLAME_PICTURE).then(im => { const c = document.createElement('canvas'); c.width = c.height = N * 2; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N * 2, N * 2); const A = g.getImageData(0, 0, N, N).data, B = g.getImageData(N, 0, N, N).data;
    for (const [name, f] of [...Object.entries(FLAMES), ['none', { ramp: Array(8).fill('#33505a') }]]) { const r = f.ramp.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), k = document.createElement('canvas'); k.width = k.height = N; const q = k.getContext('2d'), d = q.createImageData(N, N); for (let i = 0; i < N * N * 4; i += 4) { const v = A[i] / 255; let j = 1; while (j < 7 && v > RAMP_AT[j]) j++; const m = (v - RAMP_AT[j - 1]) / (RAMP_AT[j] - RAMP_AT[j - 1]); for (let x = 0; x < 3; x++) d.data[i + x] = r[j - 1][x] + (r[j][x] - r[j - 1][x]) * m; d.data[i + 3] = B[i] * (name === 'none' ? .45 : 1); } q.putImageData(d, 0, 0); rings[name] = k; } });
  const faces = new Map(), face = s => faces.get(s.id) || faces.set(s.id, load(s.face)).get(s.id);
  async function badge(box, s) { const cv = el('canvas'); cv.width = cv.height = N; box.prepend(cv); await ready; const g = cv.getContext('2d'); g.drawImage(rings[s ? s.color : 'none'], 0, 0); if (!s) return; const im = await face(s), R = N * .25, x = N / 2, y = N * .592, w = R * 2.12; g.globalCompositeOperation = 'destination-over'; g.save(); g.beginPath(); g.arc(x, y, R * 1.02, 0, 7); g.clip(); g.drawImage(im, x - w / 2, y - w / 2 - N * .012, w, w); g.fillStyle = '#06141d'; g.fillRect(0, 0, N, N); g.restore(); }

  const tree = createTree({ side, act, base, badge }), pictures = souls.flatMap(s => [...SPOTS.map(k => s[k]), ...s.spots.flat(), ...s.spots.flat().flatMap(o => o.next || [])]).map(o => o.icon).filter(isPicture);          // the symbols that are pictures: ready before the board opens
  const button = (b, w, fn, off) => `<button data-b="${b}" data-f="${fn}"${off ? ' class="off"' : ''} tabindex="-1">${sign(b)}<span>${w}</span></button>`;
  const fit = () => tree.fit(root.clientHeight - parseFloat(getComputedStyle(pair).getPropertyValue('--room') || 0) * root.clientHeight / 100);
  function draw(st, { id, mode, row, single, boat, asking }) {
    const s = by.get(id), sel = mode === 'close' && !!s, i = spotOf(row), power = isPower(row); root.dataset.mode = s ? mode : 'empty'; root.classList.toggle('many', st.joined.length > 14);
    for (const [k, t] of tags) { t.hidden = !st.joined.includes(k); t.classList.toggle('me', k === id); t.classList.toggle('held', st.left === k || st.right === k); const n = countOf(st, k), far = lastOf(st, k).filter(Boolean).length; [...t.children[1].children].forEach((e, i) => { e.classList.toggle('on', i < n); e.classList.toggle('two', i < far); }); const hand = st.left === k ? 'left' : st.right === k ? 'right' : '', w = st.joined.length > 14 && k !== id ? hand && hand[0].toUpperCase() + hand.slice(1)/* many souls: no room for a word under everybody */ : FLAMES[by.get(k).color].role + (hand && ', ' + hand); if (t.children[2].textContent !== w) t.children[2].textContent = w; }
    const key = JSON.stringify([st, id, mode, row, pad, boat, asking]); if (key === last) return; const was = last ? JSON.parse(last) : []; last = key;
    const end = isLast(row), cost = !s ? 0 : end ? laterCost(st, s) : costOf(st, s, i), can = st.memories >= cost;
    if (s) { halo.style.setProperty('--c', FLAMES[s.color].ramp[5]); }
    if (sel) {
      const mates = partnersOf(souls, id).filter(k => st.joined.includes(k)), fresh = was[1] !== id || was[2] !== mode || !was.length; side.style.setProperty('--c', FLAMES[s.color].ramp[5]); side.style.setProperty('--g', FLAMES[s.color].glow); side.style.setProperty('--d', FLAMES[s.color].ramp[0]);
      tree.draw(st, s, { row, boat, mates, souls, fresh }); if (fresh) { side.classList.remove('in'); void side.offsetWidth; side.classList.add('in'); fit(); }          // it grows in once, not again with every step
    }
    note.classList.toggle('on', !!asking); if (asking) { note.style.setProperty('--c', FLAMES[s.color].ramp[5]); note.innerHTML = `<b>${SAY.note}</b><p>${boat.has ? SAY.noteOff : SAY.noteNone}</p><div>${button('south', SAY.yes, 'yes')}${button('east', SAY.no, 'no')}</div>`; for (const b of note.querySelectorAll('button')) b.onclick = () => act[b.dataset.f](); }
    top.innerHTML = `<span class="sbDrops"><i class="on"></i></span><b>${st.memories}</b><span>${st.memories === 1 ? 'memory' : 'memories'}</span>`;
    const F = fusionOf(souls, st.left, st.right), P = JSON.stringify([st.left, st.right, pad, st.joined.length > 1]); if (pair.dataset.k !== P) { pair.dataset.k = P; pair.innerHTML = '';
      for (const sd of ['left', 'right']) { const q = by.get(st[sd]), b = el('button', 'sbHand ' + sd + (q ? '' : ' none'), `<span>${sign(sd === 'left' ? 'l2' : 'r2')}<b>${q ? esc(q.name) : sd === 'left' ? 'Left' : 'Right'}</b></span>`); b.tabIndex = -1; b.onclick = () => act.take(sd); badge(b, q); pair.append(b); }
      if (F) { const b = el('div', 'sbBond', `<small>Fused ultimate</small><b>${esc(F.name)}</b>`); b.style.setProperty('--a', FLAMES[by.get(st.left).color].ramp[5]); b.style.setProperty('--b', FLAMES[by.get(st.right).color].ramp[5]); pair.append(b); } }
    const is = sel ? tree.stand(row) : '', hold = power ? ['See its upgrades', false] : is === 'locked' ? [`Get ${esc(thing(s, parentOf(row)).name)} first`, true] : is === 'free' ? [can ? `Hold: put in ${SAY.many(cost)}` : `Needs ${SAY.many(cost)}`, !can] : boat.on ? [is === 'mine' ? `Hold: take out ${SAY.many((end ? laterWorth : worthOf)(st, s, i))}` : 'Hold: switch to this one', false] : null;
    keys.innerHTML = !s ? button('east', 'Back', 'back') : sel ? (hold ? button('south', hold[0], 'press', hold[1]) : '') + (single ? '' : button('east', 'All souls', 'back')) : button('south', 'Look closer', 'open') + button('east', 'Back', 'back') + (st.joined.length > 14 ? button('north', 'Zoom', 'zoom') : '');
    for (const b of keys.children) { const w = b.dataset.f; if (w === 'press') { b.onpointerdown = () => act.press(true); b.onpointerup = b.onpointerleave = () => act.press(false); } else b.onclick = () => act[w](); }
  }
  return {
    root, tags, draw, ready: Promise.all([ready, ...[...new Set(pictures)].map(n => load(urlOf(n))), ...['nell'].map(k => by.get(k) && face(by.get(k)))]), get pad() { return pad; }, set pad(v) { if (v !== pad) { pad = v; root.classList.toggle('pad', v); } },
    fresh() { last = ''; pair.dataset.k = ''; tree.forget(); },
    count(n) { const b = top.querySelector('b'); if (b) b.textContent = n; },
    hold: k => tree.hold(k),
    // where the memory leaves from: the counter
    counter() { const r = top.querySelector('i')?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth * .9, y: 60 }; },
    landed: row => tree.landed(row),
    // it can't be done, and this is why: the line that says so moves
    no(why) { const e = tree.no(why); if (!e) return; e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); },
    joined(s) { say.innerHTML = `<b>${esc(s.name)}</b><span>is with you now</span>`; say.style.setProperty('--c', FLAMES[s.color].ramp[5]); say.classList.remove('on'); void say.offsetWidth; say.classList.add('on'); },
    frame(view, { mode, id, hide }) { const k = Math.min(1.25, Math.max(.80, (view.place(id ?? souls[0].id, 1, .5)?.x - view.place(id ?? souls[0].id, 1, -.5)?.x) / 150 || 1)); names.style.setProperty('--k', k.toFixed(3)); names.classList.toggle('off', !!hide);
      for (const [q, t] of tags) { if (t.hidden) continue; const o = view.list.get(q), p = view.ringOf(q), a = (o.lit < .9 ? 0 : 1) * (mode === 'close' ? 0 : 1); t.style.opacity = a; t.style.transform = `translate(${p.x.toFixed(1)}px,${(p.y + p.r * 1.33).toFixed(1)}px) translate(-50%,0) scale(${(q === id ? 1.42 : 1)})`; }
      const c = id && mode !== 'close' && view.list.get(id)?.lit > .9 ? view.ringOf(id) : null; halo.style.opacity = c ? 1 : 0; if (c) { halo.style.width = halo.style.height = (c.r * 2.86).toFixed(1) + 'px'; halo.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) translate(-50%,-50%)`; } },
    // what the ring can click besides the souls (js/soulBoard/padRing.js). Up close there is no ring: there he steps from circle to circle
    places() {
      const l = []; if (root.dataset.mode === 'close') return l;
      if (root.dataset.mode !== 'empty') for (const b of pair.querySelectorAll('.sbHand')) l.push({ key: 'h:' + (b.classList.contains('left') ? 'left' : 'right'), el: b, at: b.querySelector('canvas') });
      for (const b of keys.children) if (b.dataset.f !== 'open') l.push({ key: 'k:' + b.dataset.f, el: b, at: b.firstElementChild }); return l;
    },
    // the ring is on something else than a soul: that one is lit now, and the X at the bottom says what it does
    over(key) {
      const e = key && key[0] !== 's' ? this.places().find(p => p.key === key)?.el : null, was = root.querySelector('.at'); if (was !== e) { was?.classList.remove('at'); e?.classList.add('at'); }
      const t = root.dataset.mode === 'close' ? null : keys.querySelector('[data-b=south]')?.lastElementChild; if (!t) return; t.dataset.o ??= t.textContent; const say = e ? 'Choose' : t.dataset.o; if (t.textContent !== say) t.textContent = say;
    },
    dispose() { root.remove(); },
  };
}
