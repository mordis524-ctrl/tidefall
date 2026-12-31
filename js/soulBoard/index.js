// THE SOUL BOARD. js/soulBoard/: rules.js (what is allowed, no page), scene.js (what is drawn), shaders.js, moments.js (joining, a memory), sounds.js, words.js (names, buttons), this file (what the player does).
//   const board = await openSoulBoard({ host, souls, state, base, sound, readPad, onChange, onClose });   board.frame(dt)   board.join(id)   board.close()
//   state = js/soulBoard/rules.js `freshBoard()`. It changes only through the rules, and onChange(state, what) tells the game to save.
//   boat = () => ({ on, has })   on: he stands on his own boat, the only place where memories come out again. has: he has one at all
//   sleep(), wake(state)   the Bag keeps one board for the whole game: asleep it draws nothing and hears no key.   sign = b => html   other pictures for the buttons
import { canFill, canGrow, countOf, cutBack, fill, fusionOf, grow, join, lastOf, partnersOf, picksOf, swap, swapLast, take, takeOut } from './rules.js';
import { createScene, FLOAT } from './scene.js'; import { createMoments } from './moments.js'; import { createWords } from './words.js'; import { noteOf } from './sounds.js';
import { createPadRing } from './padRing.js'; import { FIRST, isLast, isPower, LAST, parentOf, spotOf, walk } from './tree.js'; import { createRepeat, way } from '../controls/pad.js';
const MANY = 14;           // more souls than this: with the controller the picture is closer and the water moves along
const HOLD = .62;          // seconds a memory is held before it goes in

export async function openSoulBoard({ host, souls, state, base = '', sound, readPad = () => null, rumble = () => {}, boat = () => ({ on: false, has: false }), sign, high = false, onChange = () => {}, onClose = () => {} }) {
  const root = document.createElement('div'); root.className = 'sb'; const canvas = document.createElement('canvas'); root.append(canvas); host.append(root);
  let id = state.left || state.joined[0] || null, mode = 'web', row = FIRST/* the circle he is on: 0 to 5 = the upgrades, 6 to 8 = the powers, 9 to 20 = the third row (js/soulBoard/tree.js) */, press = 0, holding = false, used = false, zoom = 0, gone = false, asking = false/* the note before his first memory */;
  const soul = () => souls.find(s => s.id === id), spot = () => spotOf(row), pick = () => (isLast(row) ? row - LAST & 1 : row & 1) + 1, from = () => (parentOf(row) & 1) + 1/* the upgrade a circle of the third row hangs on */;
  const single = () => state.joined.length < 2, note = k => noteOf(souls.findIndex(s => s.id === k)), nr = k => note(k), at = k => { const p = view.place(k); return { n: nr(k), pan: Math.max(-.7, Math.min(.7, (p.x / root.clientWidth - .5) * 1.3)) }; };
  const view = await createScene({ canvas, souls, base, high }); const act = { row: i => { if (busy() || asking) return; if (i !== row) { row = i; holding = false; sound.play('spot', { n: nr(id) + (isPower(i) ? spotOf(i) * 2 : isLast(i) ? parentOf(i) + 2 : i) }); draw(); } }, press: v => { if (v && isPower(row)) return into(); holding = v; if (!v) used = false; }, yes: () => answer(true), no: () => answer(false), take: takeIt, back, open, zoom: () => { zoom = zoom ? 0 : 1; view.centre(id); tell(); toRing(); } };
  const words = createWords({ host: root, souls, base, act, sign }), moments = createMoments({ view, sound, words, rumble: (a, b, ms) => rumble({ strong: a, weak: b, ms }), note }); await words.ready;
  const ring = createPadRing({ root, view, places: () => words.places(), souls: () => mode === 'web' && !asking, found: k => { if (busy() || asking || !k) return; if (k[0] === 's') choose(k.slice(2), true); } }), cross = createRepeat(); let clock = 0;
  // the ring is only there with all the souls, and goes to the one he is on
  function toRing() { ring.go(mode === 'web' && id ? 's:' + id : null); }
  // X or a click on a power: down into its branch
  function into() { act.row(walk(row, 'down', state, soul())); }
  const closer = () => { zoom = words.pad && state.joined.length > MANY ? 1 : 0; };
  const busy = () => moments.busy, tell = () => view.look({ id, close: mode === 'close', zoom }), draw = () => words.draw(state, { id, mode, row, single: single(), boat: boat(), asking });
  let wide = 0, tall = 0; const size = () => { const w = wide = root.clientWidth, h = tall = root.clientHeight; if (!w || !h) return; view.size(w, h, devicePixelRatio || 1); root.style.setProperty('--u', Math.min(w / 1920, h / 1080) + 'px'); }; size();
  if (single()) mode = 'close'; view.show(state); view.centre(id); tell(); view.snap(); draw();
  function answer(yes) { if (!asking) return; asking = holding = used = false; if (yes) { state.told = true; onChange(state, 'told'); } sound.play(yes ? 'spot' : 'back', { n: nr(id) }); draw(); toRing(); }

  function choose(k, byRing = false) { if (!k || k === id || busy() || asking) return; id = k; holding = false; sound.play('move', at(k)); const o = view.list.get(k); o.hot = Math.max(o.hot, .35); view.ring(o.x, o.z, .5); row = FIRST; if (!byRing) { view.centre(id); toRing(); } tell(); draw(); }
  function open() { if (busy() || !id || mode === 'close') return; mode = 'close'; row = FIRST; sound.play('open', at(id)); view.ring(view.list.get(id).x, view.list.get(id).z, .9); tell(); draw(); toRing(); }
  function back() { if (asking) return answer(false); if (busy()) return; if (mode === 'close' && !single()) { mode = 'web'; sound.play('back', at(id)); view.centre(id); tell(); draw(); toRing(); } else onClose(); }
  function takeIt(side) { if (busy() || asking || !id) return; const what = take(state, id, side); if (!what) return; const o = view.list.get(id), other = side === 'left' ? state.right : state.left, fused = other && fusionOf(souls, id, other); if (what === 'up') { o.hot = fused ? 1.6 : 1.1; view.ring(o.x, o.z, 1.3); if (fused) { const p = view.list.get(other); p.hot = 1.4; view.ring(p.x, p.z, 1.3); } rumble({ strong: .3, weak: .4, ms: 120 }); } sound.play(what === 'up' ? 'take' : 'down', { n: nr(id), m: other ? nr(other) : null, fused: !!fused }); view.show(state); draw(); onChange(state, 'take'); }
  // What holding the button would do right now: 'fill', 'out', 'swap', or why not: 'missing' (too few memories, or its upgrade isn't in yet), 'boat' (only on his boat)
  function would() {
    if (isLast(row)) { const why = canGrow(state, soul(), spot(), from()); return why === 'full' ? !boat().on ? 'boat' : lastOf(state, id)[spot()] === pick() ? 'out' : 'swap' : why === 'ok' ? 'fill' : 'missing'; }
    const at = picksOf(state, id)[spot()]; return at ? !boat().on ? 'boat' : at === pick() ? 'out' : 'swap' : canFill(state, soul(), spot()) === 'ok' ? 'fill' : 'missing'; }
  async function put() {
    const what = would(), s = soul(), i = spot(), end = isLast(row), start = words.counter(), r = root.getBoundingClientRect(), at = { x: start.x - r.left, y: start.y - r.top }; let show;
    if (what === 'fill') { const res = end ? grow(state, s, i, from(), pick()) : fill(state, s, i, pick()); words.count(state.memories); onChange(state, 'memory'); show = moments.memory(id, row, res.cost, res.count, at); }
    else if (what === 'out') { const res = end ? cutBack(state, s, i) : takeOut(state, s, i); onChange(state, 'out'); draw(); words.count(state.memories - res.back); show = moments.out(id, res.back, res.count, at, () => words.count(state.memories)); }
    else if (what === 'swap') { (end ? swapLast : swap)(state, s, i); onChange(state, 'swap'); draw(); show = moments.swap(id, row); } else return sound.play('no');
    await show; if (gone) return; view.show(state); draw();
  }
  async function joinNow(k) {
    if (busy() || asking || state.joined.includes(k)) return false; mode = 'web'; const mates = partnersOf(souls, k).filter(q => state.joined.includes(q)); join(state, k); onChange(state, 'join'); words.draw({ ...state, joined: state.joined.filter(q => q !== k) }, { id, mode, row, single: false, boat: boat() }); id = k; view.centre(k); toRing(); const after = () => { view.show(state); tell(); }; after.state = () => state;
    await moments.join(k, mates, after); if (gone) return true; view.show(state); if (single()) mode = 'close'; tell(); draw(); toRing(); return true;
  }
  // from one soul to the next: the nearest one in that direction, as it looks on the screen
  function step(dir) {
    if (busy() || asking || !id) return; if (mode === 'close') return act.row(walk(row, dir, state, soul()));
    const o = view.list.get(id), up = [0, 0]; up[dir === 'left' || dir === 'right' ? 0 : 1] = dir === 'left' || dir === 'up' ? -1 : 1; let best = null, bd = 1e9;
    for (const q of view.live()) { if (q === o) continue; const dx = q.x - o.x, dz = (q.z - o.z) * 1.0, f = dx * up[0] + dz * up[1], s = Math.abs(dx * up[1] - dz * up[0]); if (f < .25) continue; const d = f + s * 1.9; if (s < f * 2.4 && d < bd) { bd = d; best = q.s.id; } } if (best) choose(best);
  }
  const KEY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' }, seen = v => { if (words.pad !== v) { words.pad = v; closer(); tell(); draw(); toRing(); } };
  // X: with all the souls whatever the ring is on, on empty water still the one that is lit. Up close the circle he is on
  function press1() { const k = ring.on ? ring.key : null, kind = k?.[0]; if (busy()) return; if (!id) return void (kind === 'k' && act[k.slice(2)]?.()); if (mode === 'close') { used = isPower(row); return act.press(true); } if (kind === 'h') return takeIt(k.slice(2)); if (kind === 'k') return act[k.slice(2)](); used = true; open(); }
  const down = e => { if (e.altKey || e.ctrlKey || e.metaKey) return; const d = KEY[e.code]; let mine = true; if (asking && (e.code === 'Enter' || e.code === 'Space')) { if (!e.repeat) answer(true); } else if (d) step(d); else if (e.code === 'Enter' || e.code === 'Space') { if (!e.repeat && id) mode === 'web' ? (used = true, open()) : act.press(true); } else if (e.code === 'Escape' || e.code === 'Backspace') { if (!e.repeat) back(); } else if (e.code === 'KeyQ') { if (!e.repeat) takeIt('left'); } else if (e.code === 'KeyE') { if (!e.repeat) takeIt('right'); } else if (e.code === 'Tab') { if (mode === 'web') act.zoom(); } else mine = false; if (mine) { e.preventDefault(); e.stopPropagation(); seen(false); } };
  const up = e => { if (e.code === 'Enter' || e.code === 'Space') { holding = false; used = false; } }, spotAt = e => { const r = canvas.getBoundingClientRect(); return view.pick(e.clientX - r.left, e.clientY - r.top); };
  const move = e => { if (asking) return; if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) seen(false); const k = spotAt(e); canvas.style.cursor = k ? 'pointer' : ''; if (mode === 'web' && k) choose(k); }, click = e => { if (busy() || asking) return; const k = spotAt(e); if (mode === 'web') { if (k) { choose(k); open(); } } else if (k && k !== id) choose(k); else if (!k && !single()) back(); }, wheel = e => { e.preventDefault(); if (busy() || asking) return; if (e.deltaY < 0 && mode === 'web') open(); else if (e.deltaY > 0 && mode === 'close' && !single()) back(); };
  let awake = false; const listen = on => { if (awake === on) return; awake = on; const f = on ? addEventListener : removeEventListener; f('resize', size); f('keydown', down, true); f('keyup', up, true); }; listen(true);
  canvas.addEventListener('pointermove', move); canvas.addEventListener('click', click); root.addEventListener('wheel', wheel, { passive: false });
  let padHeld = false;
  return {
    ring, view, words, moments, root, get state() { return state; }, get asking() { return asking; }, get row() { return row; }, get id() { return id; }, get mode() { return mode; }, choose, open, back, take: takeIt, step, act, join: joinNow, draw() { view.show(state); draw(); }, redraw() { words.fresh(); draw(); }, note,
    refresh(st) { if (st !== state) state = st; if (!state.joined.includes(id)) id = state.left || state.joined[0] || null; row = FIRST; asking = holding = used = false; press = 0; mode = single() ? 'close' : 'web'; closer(); view.whole(); view.show(state); view.centre(id); tell(); draw(); toRing(); },
    sleep() { listen(false); asking = holding = used = padHeld = false; press = 0; }, wake(st) { listen(true); size(); this.refresh(st); view.snap(); },
    frame(dt) {
      if (root.clientWidth !== wide || root.clientHeight !== tall) { size(); words.fresh(); draw(); view.snap(); }          // the Bag gives it its room a moment after it opens
      clock += dt; const s = readPad(); ring.on = words.pad && !busy() && !!id && mode === 'web'; if (s) { if (s.busy) seen(true); if (asking) { if (s.hit.south) { answer(true); padHeld = true; } else if (s.hit.east) answer(false); s.hit = {}; } else { const c = cross(['up', 'down', 'left', 'right'].find(w => s.down[w]) || (mode === 'close' ? way(s.left) : null), clock); if (c) step(c); } if (s.hit.south) { padHeld = true; press1(); } if (!s.down.south && padHeld) { padHeld = holding = used = false; } if (s.hit.east) back(); if (s.hit.l2) takeIt('left'); if (s.hit.r2) takeIt('right'); if (s.hit.north && mode === 'web') act.zoom(); }
      if (mode === 'close' && id && holding && !isPower(row) && !used && !busy() && !asking) { const what = would(); if (what === 'missing' || what === 'boat') { used = true; sound.play('no'); words.no(what); } else if (what === 'fill' && !state.told) { used = true; asking = true; sound.play('open', at(id)); draw(); toRing(); } else { press += dt; if (press >= HOLD) { press = 0; used = true; put(); } } } else press = Math.max(0, press - dt * 3);
      words.hold(Math.round(press / HOLD * 100) / 100); moments.frame(dt); view.frame(dt); words.frame(view, { mode, id, hide: false }); ring.frame(dt, s?.left); ring.hold(Math.round(press / HOLD * 100) / 100); words.over(ring.on ? ring.key : null); root.classList.toggle('busy', busy());
    },
    close() { gone = true; listen(false); view.dispose(); words.dispose(); root.remove(); },
  };
}
