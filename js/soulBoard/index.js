// THE SOUL BOARD. js/soulBoard/: rules.js (what is allowed, no page), scene.js (what is drawn), shaders.js, moments.js (joining, a memory), sounds.js, words.js (names, buttons), this file (what the player does).
//   const board = await openSoulBoard({ host, souls, state, base, sound, readPad, onChange, onClose });   board.frame(dt)   board.join(id)   board.close()
//   state = js/soulBoard/rules.js `freshBoard()`. It changes only through the rules, and onChange(state, what) tells the game to save.
import { countOf, fill, canFill, fusionOf, join, nextCost, partnersOf, take } from './rules.js';
import { createScene, FLOAT } from './scene.js'; import { createMoments } from './moments.js'; import { createWords } from './words.js'; import { noteOf } from './sounds.js';
const HOLD = .62;          // seconds a memory is held before it goes in

export async function openSoulBoard({ host, souls, state, base = '', sound, readPad = () => null, rumble = () => {}, onChange = () => {}, onClose = () => {} }) {
  const root = document.createElement('div'); root.className = 'sb'; const canvas = document.createElement('canvas'); root.append(canvas); host.append(root);
  let id = state.left || state.joined[0] || null, mode = 'web', spot = 0, press = 0, holding = false, used = false, zoom = 0, gone = false;
  const single = () => state.joined.length < 2, note = k => noteOf(souls.findIndex(s => s.id === k)), nr = k => note(k), at = k => { const p = view.place(k); return { n: nr(k), pan: Math.max(-.7, Math.min(.7, (p.x / root.clientWidth - .5) * 1.3)) }; };
  const view = await createScene({ canvas, souls, base }); const act = { spot: i => { if (busy()) return; if (i !== spot) { spot = i; holding = false; sound.play('spot', { n: nr(id) + i * 2 }); draw(); } }, press: v => { holding = v; if (!v) used = false; }, take: takeIt, back, open, zoom: () => { zoom = zoom ? 0 : 1; tell(); } };
  const words = createWords({ host: root, souls, base, act }), moments = createMoments({ view, sound, words, rumble: (a, b, ms) => rumble({ strong: a, weak: b, ms }), note }); await words.ready;
  const busy = () => moments.busy, tell = () => view.look({ id, close: mode === 'close', zoom }), draw = () => words.draw(state, { id, mode, spot, single: single() });
  const size = () => { const w = root.clientWidth, h = root.clientHeight; view.size(w, h, devicePixelRatio || 1); root.style.setProperty('--u', Math.min(w / 1920, h / 1080) + 'px'); }; addEventListener('resize', size); size();
  if (single()) mode = 'close'; view.show(state); tell(); view.snap(); draw();

  function choose(k) { if (!k || k === id || busy()) return; id = k; holding = false; sound.play('move', at(k)); const o = view.list.get(k); o.hot = Math.max(o.hot, .35); view.ring(o.x, o.z, .5); spot = 0; tell(); draw(); }
  function open() { if (busy() || !id || mode === 'close') return; mode = 'close'; spot = 0; sound.play('open', at(id)); view.ring(view.list.get(id).x, view.list.get(id).z, .9); tell(); draw(); }
  function back() { if (busy()) return; if (mode === 'close' && !single()) { mode = 'web'; sound.play('back', at(id)); tell(); draw(); } else onClose(); }
  function takeIt(side) { if (busy() || !id) return; const what = take(state, id, side); if (!what) return; const o = view.list.get(id), other = side === 'left' ? state.right : state.left, fused = other && fusionOf(souls, id, other); if (what === 'up') { o.hot = fused ? 1.6 : 1.1; view.ring(o.x, o.z, 1.3); if (fused) { const p = view.list.get(other); p.hot = 1.4; view.ring(p.x, p.z, 1.3); } rumble({ strong: .3, weak: .4, ms: 120 }); } sound.play(what === 'up' ? 'take' : 'down', { n: nr(id), m: other ? nr(other) : null, fused: !!fused }); view.show(state); draw(); onChange(state, 'take'); }
  async function put() {
    const why = canFill(state, id, spot); if (why !== 'ok') { sound.play('no'); return; } const from = words.counter(), r = root.getBoundingClientRect(), res = fill(state, id, spot), who = id, where = spot; words.count(state.memories); onChange(state, 'memory');
    const showing = moments.memory(who, where, res.cost, res.count, { x: from.x - r.left, y: from.y - r.top }); await showing; view.show(state); draw();
  }
  async function joinNow(k) {
    if (busy() || state.joined.includes(k)) return false; mode = 'web'; const mates = partnersOf(souls, k).filter(q => state.joined.includes(q)); join(state, k); onChange(state, 'join'); words.draw({ ...state, joined: state.joined.filter(q => q !== k) }, { id, mode, spot, single: false }); id = k; const after = () => { view.show(state); tell(); }; after.state = () => state;
    await moments.join(k, mates, after); if (gone) return true; view.show(state); if (single()) mode = 'close'; tell(); draw(); return true;
  }
  // from one soul to the next: the nearest one in that direction, as it looks on the screen
  function step(dir) {
    if (busy() || !id) return; if (mode === 'close') { if (dir === 'up' || dir === 'down') { const n = Math.max(0, Math.min(2, spot + (dir === 'down' ? 1 : -1))); act.spot(n); return; } if (single()) return; }
    const o = view.list.get(id), up = [0, 0]; up[dir === 'left' || dir === 'right' ? 0 : 1] = dir === 'left' || dir === 'up' ? -1 : 1; let best = null, bd = 1e9;
    for (const q of view.live()) { if (q === o) continue; const dx = q.x - o.x, dz = (q.z - o.z) * 1.0, f = dx * up[0] + dz * up[1], s = Math.abs(dx * up[1] - dz * up[0]); if (f < .25) continue; const d = f + s * 1.9; if (s < f * 2.4 && d < bd) { bd = d; best = q.s.id; } } if (best) choose(best);
  }
  const KEY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' }, seen = v => { if (words.pad !== v) { words.pad = v; draw(); } };
  const down = e => { if (e.altKey || e.ctrlKey || e.metaKey) return; const d = KEY[e.code]; let mine = true; if (d) step(d); else if (e.code === 'Enter' || e.code === 'Space') { if (!e.repeat) mode === 'web' ? (used = true, open()) : holding = true; } else if (e.code === 'Escape' || e.code === 'Backspace') { if (!e.repeat) back(); } else if (e.code === 'KeyQ') { if (!e.repeat) takeIt('left'); } else if (e.code === 'KeyE') { if (!e.repeat) takeIt('right'); } else if (e.code === 'Tab') { if (mode === 'web') act.zoom(); } else mine = false; if (mine) { e.preventDefault(); e.stopPropagation(); seen(false); } };
  const up = e => { if (e.code === 'Enter' || e.code === 'Space') { holding = false; used = false; } }, spotAt = e => { const r = canvas.getBoundingClientRect(); return view.pick(e.clientX - r.left, e.clientY - r.top); };
  const move = e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) seen(false); const k = spotAt(e); canvas.style.cursor = k ? 'pointer' : ''; if (mode === 'web' && k) choose(k); }, click = e => { if (busy()) return; const k = spotAt(e); if (mode === 'web') { if (k) { choose(k); open(); } } else if (k && k !== id) choose(k); else if (!k && !single()) back(); }, wheel = e => { e.preventDefault(); if (busy()) return; if (e.deltaY < 0 && mode === 'web') open(); else if (e.deltaY > 0 && mode === 'close' && !single()) back(); };
  addEventListener('keydown', down, true); addEventListener('keyup', up, true); canvas.addEventListener('pointermove', move); canvas.addEventListener('click', click); root.addEventListener('wheel', wheel, { passive: false });
  let padHeld = false;
  return {
    view, words, moments, state, root, get id() { return id; }, get mode() { return mode; }, choose, open, back, take: takeIt, step, act, join: joinNow, draw() { view.show(state); draw(); }, note,
    refresh(st) { Object.assign(state, st); if (!state.joined.includes(id)) id = state.joined[0]; mode = single() ? 'close' : 'web'; view.whole(); view.show(state); tell(); draw(); },
    frame(dt) {
      const s = readPad(); if (s) { if (s.busy) seen(true); if (s.step) step(s.step); if (s.hit.south) { if (mode === 'web') { used = true; open(); } else { holding = true; padHeld = true; } } if (!s.down.south && padHeld) { padHeld = holding = used = false; } if (s.hit.east) back(); if (s.hit.l2) takeIt('left'); if (s.hit.r2) takeIt('right'); if (s.hit.north && mode === 'web') act.zoom(); }
      if (mode === 'close' && holding && !used && !busy()) { const ok = canFill(state, id, spot) === 'ok'; if (!ok) { used = true; if (canFill(state, id, spot) === 'missing') sound.play('no'); } else { press += dt; if (press >= HOLD) { press = 0; used = true; put(); } } } else press = Math.max(0, press - dt * 3);
      words.hold(Math.round(press / HOLD * 100) / 100); moments.frame(dt); view.frame(dt); words.frame(view, { mode, id, hide: false }); root.classList.toggle('busy', busy());
    },
    close() { gone = true; removeEventListener('resize', size); removeEventListener('keydown', down, true); removeEventListener('keyup', up, true); view.dispose(); words.dispose(); root.remove(); },
  };
}
