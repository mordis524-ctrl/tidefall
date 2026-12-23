// PET BATTLES: what stands on the picture. Name plates that float by the pets, big glass buttons for one thumb, the lanterns, the thought
// bubble, and what the handler says. No rules here: js/battles/battle.js tells it what to show and gets back what was chosen.
import { FIGHTERS, PERSONALITIES, PERSONALITY_OF, RULES } from '../data/petBattles.js';
import { MOODS, moodSvg, signSvg } from './signs.js';
import { preview } from './rules.js';
import { hush, speak } from '../talk/mumble.js';
import { VOICES } from '../data/voices.js';

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const MARKS = { warm: ['Warmed up', 'The next hit is much bigger'], soft: ['Feels bad', 'The next hit is only half'], cross: ['Annoyed', 'Can only hit back'], drowsy: ['Yawning', 'Gets more tired every round'], guard: ['Under the cap', 'The next hit does very little'] };
const FACE = { pip: '#ff9a5a', bud: '#6cc46a', kip: '#ff8fa8', zip: '#ffcf4a' };
export function createScreen({ sfx = () => {}, calm = false }) {
  if (!document.querySelector('link[href*="petBattle.css"]')) { const l = el('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/petBattle.css', import.meta.url).href; document.head.append(l); }
  const box = el('section'); box.id = 'petBattle'; box.setAttribute('aria-label', 'Pet battle'); box.tabIndex = -1; document.body.append(box);
  const plates = [0, 1].map(s => { const p = el('div', 'pbPlate ' + (s ? 'theirs' : 'mine')); p.innerHTML = '<b></b><i class="pbNight"><u></u><em></em></i><span class="pbLeft"></span><div class="pbMarks"></div>'; box.append(p); return p; });
  const lamps = el('div', 'pbLamps', '<span>Applause</span><i></i>'), row = lamps.querySelector('i'); for (let i = 0; i < 10; i++) row.append(el('b')); const place = el('p', 'pbPlace'), thought = el('div', 'pbThought'), says = el('div', 'pbSay', '<b></b><p></p>'), word = el('div', 'pbWord'), desk = el('div', 'pbDesk'), stop = el('button', 'pbStop', 'Stop'), live = el('div', 'pbLive'); live.setAttribute('aria-live', 'polite'); stop.type = 'button';
  box.append(lamps, place, thought, word, says, desk, stop, live); for (const t of ['pointerdown', 'mousedown', 'mouseup', 'click', 'touchstart', 'wheel', 'contextmenu']) box.addEventListener(t, e => e.stopPropagation(), { passive: true });
  let spots = {}, pick = null, sayT = 0, onTap = null, hint = null; const floats = []; box.addEventListener('click', e => { if (!e.target.closest('button')) onTap?.(); });
  const press = (b, fn) => { b.type = 'button'; b.addEventListener('pointerenter', () => { if (!b.disabled) sfx('hover'); }); b.onclick = () => { if (!b.disabled) { sfx('pick'); fn(); } }; return b; };
  const keys = e => { if (!box.isConnected) return; if (e.key === 'Tab' || ((e.key === 'Enter' || e.key === ' ') && document.activeElement?.closest?.('#petBattle button'))) { e.stopPropagation(); return; } e.stopPropagation(); if (/^[1-9]$/.test(e.key)) desk.querySelector(`[data-key="${e.key}"]:not(:disabled)`)?.click(); else if (e.key === 'Escape') { e.preventDefault(); stop.click(); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onTap?.(); } }; addEventListener('keydown', keys, true);
  const portrait = (p, src) => `<span class="pbFace" style="--c:${FACE[p.id]}"><img src="${src}" alt="">${signSvg(PERSONALITY_OF[p.id], 22)}</span>`;
  // ---- the plates ----
  function plate(s, pet, left, marks = []) {
    const p = plates[s], k = Math.max(0, left / pet.max), P = PERSONALITIES[PERSONALITY_OF[pet.id]]; p.style.setProperty('--p', P.color); p.querySelector('b').innerHTML = signSvg(PERSONALITY_OF[pet.id], 30) + `<span>${pet.name}</span>`; p.style.setProperty('--k', k); p.classList.toggle('low', k < .34); p.querySelector('.pbLeft').textContent = left > 0 ? Math.round(left) : 'napping'; p.querySelector('.pbNight').setAttribute('aria-label', `${pet.name}: ${Math.round(left)} of ${pet.max} left before the nap`); const t = marks.join(); if (p.dataset.m !== t) { p.dataset.m = t; p.querySelector('.pbMarks').innerHTML = marks.map(m => `<span class="${m}" title="${MARKS[m][1]}">${MARKS[m][0]}</span>`).join(''); }
  }
  // ---- choosing ----
  /** state -> a promise with the choice. faces = the pictures of my three pets */
  function choose(b, { faces }) {
    desk.replaceChildren(); box.classList.add('choosing'); const S = b.sides[0], me = S.pets[S.front], P = PERSONALITY_OF[me.id], done = c => { if (!pick) return; const f = pick; pick = null; box.classList.remove('choosing'); desk.classList.add('gone'); hush(); f(c); };
    desk.className = 'pbDesk in'; desk.style.setProperty('--p', PERSONALITIES[P].color); const moves = el('div', 'pbMoves'), side = el('div', 'pbSide'); if (b.star === 0) { const g = press(el('button', 'pbGrand'), () => done({ kind: 'grand' })); g.dataset.key = '5'; g.innerHTML = `<b>${FIGHTERS[me.id].grand.name}</b><small>${FIGHTERS[me.id].grand.says}</small>`; desk.append(g); }
    FIGHTERS[me.id].moves.forEach((m, i) => { const v = preview(b, 0, { kind: 'move', i }), c = press(el('button', 'pbMove ' + v.strong + (v.again ? ' again' : '')), () => done({ kind: 'move', i })); c.dataset.key = i + 1; c.disabled = v.off; c.style.setProperty('--n', i);
      c.innerHTML = `${signSvg(P, 26)}<b>${m.name}</b><small>${v.off ? 'Too annoyed for that right now.' : m.says}</small>` + (m.power ? `<span class="pbTires" title="How tired it makes them">${m.sneaky ? v.tires + ' or ' + Math.round(v.tires * m.power / m.sneaky) : v.tires}</span>` : '') + (v.strong === 'strong' ? '<em>Strong!</em>' : v.again ? '<em class="dull">They just saw that</em>' : v.strong === 'weak' && m.job !== 'prank' ? '<em class="dull">Not much, here</em>' : ''); moves.append(c); });
    S.pets.forEach((p, to) => { if (to === S.front) return; const c = press(el('button', 'pbPal' + (p.nap ? ' nap' : '')), () => done({ kind: 'swap', to })); c.dataset.key = to === (S.front === 0 ? 1 : 0) ? '6' : '7'; c.disabled = p.nap || !!me.cross; c.innerHTML = `${portrait(p, faces[to])}<b>${p.name}</b><i style="--k:${1 - p.tired / p.max}"></i>`; c.title = p.nap ? p.name + ' is asleep' : `Send in ${p.name} (${PERSONALITIES[PERSONALITY_OF[p.id]].name})`; side.append(c); });
    const n = press(el('button', 'pbSnack'), () => done({ kind: 'snack' })); n.dataset.key = '8'; n.disabled = !S.snacks || !me.tired || !!me.cross; n.innerHTML = `<span class="pbFace" style="--c:#ffb0b8">${moodSvg('snack', 40)}</span><b>Snack</b><u>${S.snacks}</u>`; n.title = `Wakes ${me.name} up by ${RULES.snack}`; side.append(n); desk.append(moves, side); return new Promise(ok => { pick = ok; });
  }
  /** three faces: who goes first, or who comes next */
  function send(b, { faces, title, open }) {
    desk.replaceChildren(); desk.className = 'pbDesk in who'; box.classList.add('choosing'); desk.append(el('h2', '', title)); const r = el('div', 'pbWho'); desk.append(r);
    return new Promise(ok => { b.sides[0].pets.forEach((p, to) => { if (p.nap || !open && to === b.sides[0].front) return; const you = b.sides[1].pets[b.sides[1].front], m = you.nap ? 'even' : matchOf(p.id, you.id), c = press(el('button', m), () => { box.classList.remove('choosing'); desk.classList.add('gone'); ok(to); }); c.dataset.key = to + 1; const Q = PERSONALITIES[PERSONALITY_OF[p.id]]; c.style.setProperty('--p', Q.color); c.innerHTML = `${portrait(p, faces[to])}<b>${p.name}</b><small>${Q.name}</small><i style="--k:${1 - p.tired / p.max}"></i>` + (m === 'strong' ? '<em>Strong!</em>' : m === 'weak' ? '<em class="dull">Gets on its nerves</em>' : ''); r.append(c); }); });
  }
  const matchOf = (a, c) => { const p = PERSONALITY_OF[a], q = PERSONALITY_OF[c]; return PERSONALITIES[p].beats === q ? 'strong' : PERSONALITIES[q].beats === p ? 'weak' : 'even'; };
  function ask(title, text, buttons) { desk.replaceChildren(); desk.className = 'pbDesk in ask'; box.classList.add('choosing'); desk.append(el('h2', '', title)); if (text) desk.append(el('p', '', text)); const r = el('div', 'pbRow'); desk.append(r); return new Promise(ok => buttons.forEach(([t, v, soft], i) => { const c = press(el('button', soft ? 'soft' : '', t), () => { box.classList.remove('choosing'); desk.classList.add('gone'); ok(v); }); c.dataset.key = i + 1; r.append(c); })); }
  // ---- what people say, and the words on the picture ----
  function say(who, text, voice) { says.querySelector('b').textContent = who; const p = says.querySelector('p'); p.textContent = ''; says.classList.remove('on'); void says.offsetWidth; says.classList.add('on'); live.textContent = who + ': ' + text; VOICES['pet:' + who] = voice; sayT = 2.4 + text.length * .052; const ghost = el('span', 'pbRest', ''), out = el('span'); p.append(out, ghost); ghost.textContent = text; speak(text, 'pet:' + who, { onLetters(n) { out.textContent = text.slice(0, n); ghost.textContent = text.slice(n); }, onDone() { out.textContent = text; ghost.textContent = ''; } }); }
  function shout(text, small = '', cls = '') { word.className = 'pbWord'; void word.offsetWidth; word.className = 'pbWord on ' + cls; word.innerHTML = `<b>${text}</b>` + (small ? `<small>${small}</small>` : ''); live.textContent = text + ' ' + small; }
  function float(spot, text, cls = '') { const f = el('span', 'pbFloat ' + cls, text); f.style.left = spot[0] + 'px'; f.style.top = spot[1] + 'px'; box.append(f); setTimeout(() => f.remove(), 1500); }
  function think(m) { if (!m) { thought.classList.remove('on'); return; } thought.innerHTML = moodSvg(m, 54) + `<span>${MOODS[m][0]}</span>`; thought.classList.add('on'); }
  function lanterns(k, whose) { [...row.children].forEach((b, i) => b.classList.toggle('on', k * 10 - i >= .98)); lamps.classList.toggle('full', whose !== undefined && whose >= 0); lamps.setAttribute('aria-label', `Applause: ${Math.round(k * 100)} of 100`); lamps.querySelector('span').textContent = whose === 0 ? 'All lit: yours' : whose === 1 ? 'All lit: theirs' : 'Applause'; }
  /** every drawn frame: things that hang on pets follow them */
  function frame(dt, where) {
    const W = innerWidth, H = innerHeight, tall = W / H < .9, clamp = (v, a, b) => Math.max(a, Math.min(b, v)); for (const s of [0, 1]) { const q = where.plates[s], p = plates[s]; p.classList.toggle('off', !q); if (q) { const w = p.offsetWidth, h = p.offsetHeight; p.style.transform = `translate(${clamp(q[0] - w / 2, 12, W - w - 26)}px,${clamp(q[1] - h, tall ? 96 : 12, H - 90)}px)`; } }
    if (where.thought) { const w = thought.offsetWidth, h = thought.offsetHeight; thought.style.transform = `translate(${clamp(where.thought[0], 10, W - w - 10)}px,${clamp(where.thought[1] - h, tall ? 90 : 10, H - h)}px)`; } else thought.classList.remove('on');
    if (sayT > 0 && (sayT -= dt) <= 0) says.classList.remove('on'); 
  }
  return { box, plate, choose, send, ask, say, shout, float, think, lanterns, frame, stop, place(t) { place.textContent = t; place.classList.remove('on'); void place.offsetWidth; if (t) place.classList.add('on'); }, set onTap(f) { onTap = f; }, busy(on) { box.classList.toggle('playing', on); }, quiet() { hush(); says.classList.remove('on'); },
    close() { removeEventListener('keydown', keys, true); hush(); box.remove(); } };
}
