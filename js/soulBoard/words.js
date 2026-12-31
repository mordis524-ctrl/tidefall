// THE SOUL BOARD, its words: names on the water, the soul one looks at, the two who come along, the buttons. Only the page, no rules. Look: css/soulBoard.css.
import { FLAMES, FLAME_PICTURE, RAMP_AT, SPOTS } from '../data/soulBoard.js';
import { costOf, countOf, fusionOf, partnersOf, picksOf, worthOf } from './rules.js';
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const KIND = ['Passive', 'Ability', 'Ultimate'], KEYS = { south: 'Enter', east: 'Esc', north: 'Tab', l2: 'Q', r2: 'E' };

// Everything the player reads here that isn't about one soul
const SAY = {
  boatOn: 'You’re on your boat. You can take memories out for free.', boatOff: 'You can only take memories out on your boat.', boatNone: 'You can only take memories out once you have a boat.',
  note: 'Memories stay in', noteOff: 'Once you put a memory in, you can only take it out again on your boat. It’s free there.', noteNone: 'Once you put a memory in, you can only take it out again when you have a boat. It’s free there.', yes: 'Got it', no: 'Back',
  empty: 'No souls yet', emptyText: 'When a soul joins you, it shows up here.', many: n => n === 1 ? 'a memory' : n + ' memories',
};
export function createWords({ host, souls, base = '', act, sign: other }) {
  const root = el('div', 'sbWords'), names = el('div', 'sbNames'), side = el('section', 'sbSide'), top = el('div', 'sbTop'), pair = el('div', 'sbPair'), keys = el('div', 'sbKeys'), say = el('div', 'sbSay'), none = el('div', 'sbEmpty', `<b>${SAY.empty}</b><span>${SAY.emptyText}</span>`), note = el('div', 'sbNote'); note.setAttribute('role', 'dialog'); const halo = el('div', 'sbHalo'); root.append(none, halo, names, el('div', 'sbShade'), side, top, pair, keys, say, note); host.append(root); say.setAttribute('role', 'status');
  const by = new Map(souls.map(s => [s.id, s])), tags = new Map(), rings = {}; let pad = false, last = '', held = -1;
  for (const s of souls) { const t = el('div', 'sbName', `<b></b><span class="sbPips"><i></i><i></i><i></i></span><em></em>`); t.firstChild.textContent = s.name; t.style.setProperty('--c', FLAMES[s.color].ramp[5]); t.hidden = true; names.append(t); tags.set(s.id, t); }
  const sign = (b, title = '') => pad ? other?.(b) || `<img class="sbSign${/^[lr]2$/.test(b) ? ' wide' : ''}" src="${base}assets/ui/still/${b}.webp" alt="${title || b}">` : `<kbd>${KEYS[b]}</kbd>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // The flame with a face in it, once more for the page: the same grey picture, colored here.
  const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = base + u; });
  const N = 256, ready = load(FLAME_PICTURE).then(im => { const c = document.createElement('canvas'); c.width = c.height = N * 2; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N * 2, N * 2); const A = g.getImageData(0, 0, N, N).data, B = g.getImageData(N, 0, N, N).data;
    for (const [name, f] of [...Object.entries(FLAMES), ['none', { ramp: Array(8).fill('#33505a') }]]) { const r = f.ramp.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), k = document.createElement('canvas'); k.width = k.height = N; const q = k.getContext('2d'), d = q.createImageData(N, N); for (let i = 0; i < N * N * 4; i += 4) { const v = A[i] / 255; let j = 1; while (j < 7 && v > RAMP_AT[j]) j++; const m = (v - RAMP_AT[j - 1]) / (RAMP_AT[j] - RAMP_AT[j - 1]); for (let x = 0; x < 3; x++) d.data[i + x] = r[j - 1][x] + (r[j][x] - r[j - 1][x]) * m; d.data[i + 3] = B[i] * (name === 'none' ? .45 : 1); } q.putImageData(d, 0, 0); rings[name] = k; } });
  const faces = new Map(), face = s => faces.get(s.id) || faces.set(s.id, load(s.face)).get(s.id);
  async function badge(box, s) { const cv = el('canvas'); cv.width = cv.height = N; box.prepend(cv); await ready; const g = cv.getContext('2d'); g.drawImage(rings[s ? s.color : 'none'], 0, 0); if (!s) return; const im = await face(s), R = N * .25, x = N / 2, y = N * .592, w = R * 2.12; g.globalCompositeOperation = 'destination-over'; g.save(); g.beginPath(); g.arc(x, y, R * 1.02, 0, 7); g.clip(); g.drawImage(im, x - w / 2, y - w / 2 - N * .012, w, w); g.fillStyle = '#06141d'; g.fillRect(0, 0, N, N); g.restore(); }

  const drops = (n, full) => `<span class="sbDrops">${`<i class="${full ? 'on' : ''}"></i>`.repeat(n)}</span>`;
  const button = (b, w, fn, off) => `<button data-b="${b}" data-f="${fn}"${off ? ' class="off"' : ''} tabindex="-1">${sign(b)}<span>${w}</span></button>`;
  // One of the two upgrades of the spot he looks at. `at` = which one is in (0 = none)
  const option = (o, i, k, at, row) => `<button class="sbPick${row === i * 2 + k ? ' me' : ''}${at === k + 1 ? ' full' : at ? ' other' : ''}" data-r="${i * 2 + k}" tabindex="-1"><span class="sbDrop"><i></i><u></u></span><span class="sbText"><b>${esc(o.name)}</b><span>${esc(o.text)}</span></span></button>`;
  function spotHtml(st, s, i, row) {
    const at = picksOf(st, s.id)[i], P = s[SPOTS[i]], open = row >> 1 === i, cost = costOf(st, s, i), far = !at && st.memories < cost;
    if (!open) return `<button class="sbSpot shut${at ? ' full' : ''}${far ? ' far' : ''}" data-r="${i * 2 + Math.max(0, at - 1)}" tabindex="-1"><span class="sbDrop"><i></i><u></u></span><span class="sbText"><small>${KIND[i]}</small><b>${esc(P.name)}</b>${at ? `<em>${esc(s.spots[i][at - 1].name)}</em>` : `<em>${drops(cost)}</em>`}</span></button>`;
    return `<div class="sbSpot open${far ? ' far' : ''}"><div class="sbText"><small>${KIND[i]}</small><b>${esc(P.name)}</b><span>${esc(P.text)}</span></div><div class="sbOr">${at ? 'You picked one:' : `Pick one: ${drops(cost)}`}</div>${s.spots[i].map((o, k) => option(o, i, k, at, row)).join('')}</div>`;
  }
  // Long words or big letters: everything in the panel gets a little smaller until it ends above the hands
  function fit() { const end = root.clientHeight - parseFloat(getComputedStyle(pair).getPropertyValue('--room') || 0) * root.clientHeight / 100; for (const k of [1, .94, .88, .82, .76, .7, .64, .58, .52]) { side.style.setProperty('--fit', k); if (side.offsetTop + side.offsetHeight <= end) return; } }
  function draw(st, { id, mode, row, single, boat, asking }) {
    const s = by.get(id), sel = mode === 'close' && !!s, i = row >> 1; root.dataset.mode = s ? mode : 'empty'; root.classList.toggle('many', st.joined.length > 14);
    for (const [k, t] of tags) { t.hidden = !st.joined.includes(k); t.classList.toggle('me', k === id); t.classList.toggle('held', st.left === k || st.right === k); const n = countOf(st, k); [...t.children[1].children].forEach((e, i) => e.classList.toggle('on', i < n)); const hand = st.left === k ? 'left' : st.right === k ? 'right' : '', w = st.joined.length > 14 && k !== id ? hand && hand[0].toUpperCase() + hand.slice(1)/* many souls: no room for a word under everybody */ : FLAMES[by.get(k).color].role + (hand && ', ' + hand); if (t.children[2].textContent !== w) t.children[2].textContent = w; }
    const key = JSON.stringify([st, id, mode, row, pad, boat, asking]); if (key === last) return; const was = last ? JSON.parse(last) : []; last = key;
    const at = s ? picksOf(st, id)[i] : 0, here = at === (row & 1) + 1, cost = s ? costOf(st, s, i) : 0, can = !at && st.memories >= cost, stuck = at && !boat.on;
    if (s) { halo.style.setProperty('--c', FLAMES[s.color].ramp[5]); }
    if (sel) {
      const mates = partnersOf(souls, id).filter(k => st.joined.includes(k)); side.classList.remove('in'); if (was[1] !== id || was[2] !== mode) { void side.offsetWidth; side.classList.add('in'); }          // it slides in once, not again with every step up or down side.style.setProperty('--c', FLAMES[s.color].ramp[5]); side.style.setProperty('--g', FLAMES[s.color].glow);
      side.innerHTML = `<h2>${esc(s.name)}</h2><p class="who"><b>${FLAMES[s.color].role}</b>${esc(s.who)}</p>` + SPOTS.map((_, i) => spotHtml(st, s, i, row)).join('') + (at ? `<p class="sbBoat${stuck ? ' me' : ''}">${boat.on ? SAY.boatOn : boat.has ? SAY.boatOff : SAY.boatNone}</p>` : '')
        + mates.map(k => { const F = fusionOf(souls, id, k); return `<div class="sbFuse" data-k="${k}"><span><small>With ${esc(by.get(k).name)}</small><b>${esc(F.name)}</b></span></div>`; }).slice(0, 1).join('');
      for (const b of side.querySelectorAll('.sbPick')) { const r = +b.dataset.r; b.onpointerenter = () => act.row(r); b.onpointerdown = e => { if (e.button) return; act.row(r); act.press(true); }; b.onpointerup = b.onpointerleave = () => act.press(false); }
      for (const b of side.querySelectorAll('.sbSpot.shut')) b.onclick = () => act.row(+b.dataset.r);
      for (const d of side.querySelectorAll('.sbFuse')) badge(d, by.get(d.dataset.k)); fit(); held = -1;
    }
    note.classList.toggle('on', !!asking); if (asking) { note.style.setProperty('--c', FLAMES[s.color].ramp[5]); note.innerHTML = `<b>${SAY.note}</b><p>${boat.has ? SAY.noteOff : SAY.noteNone}</p><div>${button('south', SAY.yes, 'yes')}${button('east', SAY.no, 'no')}</div>`; for (const b of note.querySelectorAll('button')) b.onclick = () => act[b.dataset.f](); }
    top.innerHTML = `<span class="sbDrops"><i class="on"></i></span><b>${st.memories}</b><span>${st.memories === 1 ? 'memory' : 'memories'}</span>`;
    const F = fusionOf(souls, st.left, st.right), P = JSON.stringify([st.left, st.right, pad, st.joined.length > 1]); if (pair.dataset.k !== P) { pair.dataset.k = P; pair.innerHTML = '';
      for (const sd of ['left', 'right']) { const q = by.get(st[sd]), b = el('button', 'sbHand ' + sd + (q ? '' : ' none'), `<span>${sign(sd === 'left' ? 'l2' : 'r2')}<b>${q ? esc(q.name) : sd === 'left' ? 'Left' : 'Right'}</b></span>`); b.tabIndex = -1; b.onclick = () => act.take(sd); badge(b, q); pair.append(b); }
      if (F) { const b = el('div', 'sbBond', `<small>Fused ultimate</small><b>${esc(F.name)}</b>`); b.style.setProperty('--a', FLAMES[by.get(st.left).color].ramp[5]); b.style.setProperty('--b', FLAMES[by.get(st.right).color].ramp[5]); pair.append(b); } }
    const hold = !at ? [can ? `Hold: put in ${SAY.many(cost)}` : `Needs ${SAY.many(cost)}`, !can] : boat.on ? [here ? `Hold: take out ${SAY.many(worthOf(st, s, i))}` : 'Hold: switch to this one', false] : null;
    keys.innerHTML = !s ? button('east', 'Back', 'back') : sel ? (hold ? button('south', hold[0], 'press', hold[1]) : '') + (single ? '' : button('east', 'All souls', 'back')) : button('south', 'Look closer', 'open') + button('east', 'Back', 'back') + (st.joined.length > 14 ? button('north', 'Zoom', 'zoom') : '');
    for (const b of keys.children) { const w = b.dataset.f; if (w === 'press') { b.onpointerdown = () => act.press(true); b.onpointerup = b.onpointerleave = () => act.press(false); } else b.onclick = () => act[w](); }
  }
  return {
    root, tags, draw, ready: Promise.all([ready, ...['nell'].map(k => by.get(k) && face(by.get(k)))]), get pad() { return pad; }, set pad(v) { if (v !== pad) { pad = v; root.classList.toggle('pad', v); } },
    fresh() { last = ''; pair.dataset.k = ''; },
    count(n) { const b = top.querySelector('b'); if (b) b.textContent = n; },
    hold(k) { if (k === held) return; held = k; const b = side.querySelector('.sbPick.me'); b?.style.setProperty('--hold', k); b?.classList.toggle('pull', k > 0); },
    // where the memory leaves from: the counter
    counter() { const r = top.querySelector('i')?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth * .9, y: 60 }; },
    landed(row) { const b = side.querySelector(`.sbPick[data-r="${row}"]`); b?.classList.add('lit'); },
    // it can't be done, and this is why: the line that says so moves
    no(why) { const e = why === 'boat' ? side.querySelector('.sbBoat') : keys.querySelector('.off'); if (!e) return; e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); },
    joined(s) { say.innerHTML = `<b>${esc(s.name)}</b><span>is with you now</span>`; say.style.setProperty('--c', FLAMES[s.color].ramp[5]); say.classList.remove('on'); void say.offsetWidth; say.classList.add('on'); },
    frame(view, { mode, id, hide }) { const k = Math.min(1.25, Math.max(.80, (view.place(id ?? souls[0].id, 1, .5)?.x - view.place(id ?? souls[0].id, 1, -.5)?.x) / 150 || 1)); names.style.setProperty('--k', k.toFixed(3)); names.classList.toggle('off', !!hide);
      for (const [q, t] of tags) { if (t.hidden) continue; const o = view.list.get(q), p = view.ringOf(q), a = (o.lit < .9 ? 0 : 1) * (mode === 'close' ? 0 : 1); t.style.opacity = a; t.style.transform = `translate(${p.x.toFixed(1)}px,${(p.y + p.r * 1.33).toFixed(1)}px) translate(-50%,0) scale(${(q === id ? 1.42 : 1)})`; }
      const c = id && mode !== 'close' && view.list.get(id)?.lit > .9 ? view.ringOf(id) : null; halo.style.opacity = c ? 1 : 0; if (c) { halo.style.width = halo.style.height = (c.r * 2.86).toFixed(1) + 'px'; halo.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) translate(-50%,-50%)`; } },
    // what the ring can click besides the souls (js/soulBoard/padRing.js)
    places(asking) {
      if (asking) return [...note.querySelectorAll('button')].map(b => ({ key: 'n:' + b.dataset.f, el: b, at: b.firstElementChild })); const l = [];
      if (root.dataset.mode === 'close') for (const b of side.querySelectorAll('button[data-r]')) l.push({ key: 'r:' + b.dataset.r, el: b, at: b.querySelector('.sbDrop') });
      if (root.dataset.mode !== 'empty') for (const b of pair.querySelectorAll('.sbHand')) l.push({ key: 'h:' + (b.classList.contains('left') ? 'left' : 'right'), el: b, at: b.querySelector('canvas') });
      for (const b of keys.children) if (b.dataset.f !== 'press' && b.dataset.f !== 'open') l.push({ key: 'k:' + b.dataset.f, el: b, at: b.firstElementChild }); return l;
    },
    // the ring is on something else than the upgrade or soul that is lit: that one is lit now, and the X at the bottom says what it does
    over(key, row) {
      const other = key && key[0] !== 's' && !(key[0] === 'r' && +key.slice(2) >> 1 === row >> 1), e = other ? this.places(key[0] === 'n').find(p => p.key === key)?.el : null;
      const was = root.querySelector('.at'); if (was !== e) { was?.classList.remove('at'); e?.classList.add('at'); } root.classList.toggle('away', !!e && key[0] !== 'n');
      const b = keys.querySelector('[data-b=south]'), t = b?.lastElementChild; if (!t || key?.[0] === 'n') return; t.dataset.o ??= t.textContent; const say = e ? key[0] === 'r' ? 'Open this one' : 'Choose' : t.dataset.o; if (t.textContent !== say) t.textContent = say;
    },
    dispose() { root.remove(); },
  };
}
