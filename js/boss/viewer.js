// THE SCENE VIEWER (boss test links only, ?bossTest=...; off with &viewer=0): a boss's entrance or death like a video. Play, stop, slide to
// any moment, one step, slow motion, save the picture. At the end it waits on the last picture instead of starting the fight.
// How: while a scene runs, the viewer owns the game's clock (G.film in js/game/start.js). Time goes in steps of 1/RATE second, always the same,
// and every step throws the same dice. So a moment looks the same however you came to it. Forward = more steps. Back = the scene starts
// again from its first moment (`again` in js/boss/entrance.js), silent and undrawn, and runs to that moment.
// Everything it puts back first is in remember(). A new boss needs nothing here, as long as his act keeps its state in the act itself,
// on his body, or in things the scene adds.
import { hush } from '../audio.js';
import { swapDice } from '../core.js';
import { held } from '../fx/enemyGlow.js';
import { ACTS, endOf, paceAt } from '../data/bossEntrances.js';

const RATE = 120, STEP = 1 / RATE, JUMP = RATE / 10, BUDGET = 24;   // JUMP = steps in 0.1 s, BUDGET = ms per picture for running up to a moment
const SPEEDS = [1, .5, .25];
const ACTION = ['time', 'timeScale', 'weight', '_effectiveTimeScale', '_effectiveWeight', 'enabled', 'paused', 'loop', 'repetitions', '_loopCount', '_startTime', 'clampWhenFinished'];

// how many steps the scene has before the one that would end it: the same sum as update() in js/boss/entrance.js
function lengthOf(kind, type, first) {
  const A = ACTS[type], end = kind === 'die' ? A.die : endOf(type, first); let t = kind === 'enter' && !first ? A.from : 0, n = 0;
  for (;;) { t += kind === 'enter' ? STEP * paceAt(type, t) : STEP; if (t >= end) return n; n++; }
}
// a body as it stands now: every part of it and every clip. Gives back a function that puts it there again
function keepBody(root, mixer) {
  const parts = [], clips = (mixer?._actions || []).map(a => ({ a, on: mixer._isActiveAction(a), v: ACTION.map(k => a[k]) })), time = mixer?.time;
  root?.traverse(o => parts.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone(), o.visible]));
  return () => {
    if (mixer) { mixer.stopAllAction(); for (const { a, on, v } of clips) { if (on) a.play(); ACTION.forEach((k, i) => { a[k] = v[i]; }); } mixer.time = time; }
    for (const [o, p, q, s, v] of parts) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); o.visible = v; }
  };
}
const plain = v => v === null || typeof v !== 'object' && typeof v !== 'function';
function keepFoe(e) {
  const was = Object.fromEntries(Object.entries(e).filter(([, v]) => plain(v))), sm = e.sm && { ...e.sm, cur: e.sm.cur && { ...e.sm.cur }, old: e.sm.old && { ...e.sm.old } }, cue = e.cue;
  return () => {
    for (const k of Object.keys(e)) if (plain(e[k]) && !(k in was)) delete e[k];
    Object.assign(e, was); e.cue = cue; e.sm = sm && { ...sm, cur: sm.cur && { ...sm.cur }, old: sm.old && { ...sm.old } };
  };
}

export function openViewer(G, bossName) {
  const { scenes, step, clearFx, lens, hero, player, brains, door, canvas, keepMotes } = G.filmKit, name = scenes.name, ui = panel();
  let kind = '', last = 1, n = 0, goal = null, ask = null, playing = false, speed = 1, fresh = false, dirty = false, snap = false, rest = 0, then = 0, t0 = 0, newest = 0, putBack = null, random = null, dice = null;
  let seed = 1; const roll = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  function remember(e) {
    const body = keepBody(e.g, e.mdl?.mixer), foe = keepFoe(e), me = keepBody(player, hero.mixer), lamps = door?.keep?.(), prints = door?.tracks?.keep?.(), shake = G.shake, air = keepMotes(), tiles = brains.emberTyrant?.floor?.keep();
    return () => { clearFx(); tiles?.(); foe(); body(); me(); lamps?.(); prints?.(); air(); G.shake = shake; G.t = t0; };
  }
  function rewind() { hush(true); n = 0; scenes.again(putBack); }

  // ---------- what js/boss/entrance.js and the game's frame ask of it ----------
  const film = {
    wait: false, dt: STEP, RATE, seek, play, stop, go, picture, set speed(v) { speed = v; },
    get n() { return n; }, get last() { return last; }, get playing() { return playing; }, get busy() { return goal !== null || ask !== null || fresh; },   // for checks
    before(k, e, first) {   // a scene is about to start
      if (G.film) film.after();
      kind = k; last = lengthOf(k, e.type, first); t0 = newest = G.t; putBack = remember(e); random = Math.random; Math.random = roll; dice = swapDice(roll);
      name.keep = true; n = 0; goal = ask = null; playing = fresh = film.wait = true; rest = 0; then = performance.now(); G.film = film; ui.open(k, last);
    },
    roll() { seed = (n * 7919 + 12345) | 0; },
    aside(f) { const was = seed; f(); seed = was; },   // sounds throw dice too, and not when it is silent
    after() {   // it is over: the clock goes back to the game
      if (G.film !== film) return;
      G.film = null; film.wait = false; held.at = null; hush(false); name.keep = name.quiet = false; lens.show = false; Math.random = random; swapDice(dice); G.t = Math.max(G.t, newest); ui.shut();
    },
    // once per picture. 'step' = the game runs one whole step and draws it, 'draw' = the same moment is drawn again, null = nothing changes
    turn() {
      const now = performance.now(), real = Math.min(.1, (now - then) / 1000); then = now;
      if (fresh) { fresh = film.wait = false; rewind(); goal = 1; }
      const silent = !playing || goal !== null;
      if (!silent) { rest += real * speed; const k = Math.round(rest * RATE); rest -= k * STEP; if (k < 1) return null; goal = Math.min(last, n + k); }
      else if (ask !== null && (goal === null || ask >= n)) { goal = ask; ask = null; }
      if (goal === null || goal === n) { goal = null; if (!dirty) return null; lens.show = true; return 'draw'; }
      if (goal < n) rewind();
      hush(silent); name.quiet = true;
      while (n < goal - 1) { clock(); step(STEP); if (silent && performance.now() - now > BUDGET) { hush(false); return null; } }
      clock(); name.quiet = false; lens.show = silent; goal = null; return 'step';
    },
    drawn() {   // the picture is on the screen
      hush(false); dirty = false; if (snap) { snap = false; save(); }
      if (playing && n >= last) stop(); ui.show(n, last, playing);
    },
  };
  function clock() { n++; G.t = t0 + (n - 1) * STEP; held.at = G.t; newest = Math.max(newest, G.t + STEP); film.roll(); }   // the step itself adds the rest
  scenes.film = film;

  // ---------- the buttons ----------
  function stop() { playing = false; dirty = true; ui.show(n, last, false); }
  function play() { goal = near() >= last ? 1 : ask ?? goal; ask = null; playing = true; rest = 0; then = performance.now(); ui.show(goal ?? n, last, true); }
  function seek(to) { playing = false; ask = Math.max(1, Math.min(last, Math.round(to))); ui.show(ask, last, false); }
  const near = () => ask ?? goal ?? n;
  const by = d => seek(d < 0 ? Math.ceil(near() / JUMP - 1.001) * JUMP : Math.floor(near() / JUMP + 1.001) * JUMP);   // from one tenth to the next, so that the number on the bar is exact
  function go() { const over = n >= last; film.after(); if (!over) scenes.skip(true); }   // at the end the scene simply goes on into the fight

  // the picture as you see it: the game, the dark bars, the name. Without this panel
  function picture(w = canvas.width) {
    const c = document.createElement('canvas'), k = w / innerWidth, q = c.getContext('2d'); c.width = w; c.height = Math.round(innerHeight * k); q.drawImage(canvas, 0, 0, c.width, c.height); q.scale(k, k);
    q.globalAlpha = +scenes.black.style.opacity || 0; q.fillStyle = '#020409'; q.fillRect(0, 0, innerWidth, innerHeight); q.globalAlpha = 1; q.fillStyle = '#03060f'; for (const b of document.querySelectorAll('#bossScene>i')) { const r = b.getBoundingClientRect(); q.fillRect(r.x, r.y, r.width, r.height); }
    const a = name.canvas, r = a.getBoundingClientRect(); if (name.on && r.width) { q.globalAlpha = +a.style.opacity; q.drawImage(a, r.x, r.y, r.width, r.height); }
    return c;
  }
  function save() {
    const file = `${bossName.replace(/[^\p{L}\d ]/gu, '')} ${kind === 'die' ? 'death' : 'entrance'} ${(n / RATE).toFixed(1)}s.png`;
    picture().toBlob(b => { const a = document.createElement('a'), url = URL.createObjectURL(b); a.href = url; a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000); film.saved = { file, size: b.size }; ui.saved(); }, 'image/png');
  }

  function panel() {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'css/bossViewer.css'; document.head.append(css);
    const box = document.createElement('div'); box.id = 'bossViewer'; box.hidden = true;
    const sign = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, PLAY = sign('<path d="M7 4.5v15l12.5-7.5z"/>'), STOP = sign('<path d="M6 5h4.2v14H6zM13.8 5H18v14h-4.2z"/>');
    box.innerHTML = `<div class="bvBar"><button data-b="play" class="bvPlay"></button><button data-b="back" aria-label="Back 0.1 seconds" title="Back 0.1 seconds (left arrow)">${sign('<path d="M17 5v14L7 12z"/>')}</button>
      <input type="range" min="1" step="1" aria-label="Moment of the scene"><button data-b="on" aria-label="On 0.1 seconds" title="On 0.1 seconds (right arrow)">${sign('<path d="M7 5v14l10-7z"/>')}</button>
      <output><b>0.0</b> <span></span></output><span class="bvSpeeds" role="group" aria-label="Speed">${SPEEDS.map(s => `<button data-s="${s}" aria-pressed="${s === 1}">${s}x</button>`).join('')}</span>
      <button data-b="snap" aria-label="Save this picture" title="Save this picture">${sign('<path d="M8.6 5 7.4 7H4.5A1.5 1.5 0 0 0 3 8.5v9A1.5 1.5 0 0 0 4.5 19h15a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 19.5 7h-2.9l-1.2-2zM12 9a4 4 0 1 1 0 8 4 4 0 0 1 0-8z" fill-rule="evenodd"/>')}</button><button data-b="go" class="bvGo"></button></div>`;
    document.body.append(box); const $ = s => box.querySelector(s), slider = $('input'), time = $('output b'), all = $('output span'), pp = $('[data-b=play]'), end = $('[data-b=go]'); let shown = null;
    const press = { play: () => playing ? stop() : play(), back: () => by(-1), on: () => by(1), snap: () => { snap = dirty = true; if (playing) stop(); }, go };
    box.addEventListener('click', ev => {
      if (ev.target === box) { press.play(); return; }   // a click on the picture, like a video
      const b = ev.target.closest('button'); if (!b) return; b.blur();
      if (b.dataset.s) { speed = +b.dataset.s; rest = 0; for (const o of box.querySelectorAll('[data-s]')) o.setAttribute('aria-pressed', o === b); } else press[b.dataset.b]();
    });
    slider.addEventListener('input', () => seek(+slider.value)); slider.addEventListener('pointerdown', () => { if (playing) stop(); }); slider.addEventListener('change', () => slider.blur());
    // the keys belong to the viewer while it is open: nothing skips the scene, nothing opens over it
    addEventListener('keydown', ev => {
      if (G.film !== film || ev.ctrlKey || ev.metaKey || ev.altKey || /^(Shift|Control|Alt|Meta|Tab|F\d+)$/.test(ev.key)) return; ev.stopImmediatePropagation();
      if (ev.key === 'Enter' && ev.target.closest?.('#bossViewer button')) return; ev.preventDefault(); if (ev.key === ' ') { if (!ev.repeat) press.play(); } else if (ev.key === 'ArrowLeft') by(-1); else if (ev.key === 'ArrowRight') by(1);
    }, true);
    addEventListener('resize', () => { dirty = true; });
    return {
      open(k, max) { box.hidden = false; document.body.classList.add('bossViewer'); slider.max = max; all.textContent = '/ ' + (max / RATE).toFixed(1) + ' s'; end.textContent = k === 'die' ? 'Go on' : 'Start the fight'; this.show(1, max, true); },
      shut() { box.hidden = true; document.body.classList.remove('bossViewer'); },
      show(at, max, on) { slider.value = at; slider.style.setProperty('--k', at / max); time.textContent = (at / RATE).toFixed(1); if (shown !== on) { shown = on; pp.innerHTML = on ? STOP : PLAY; pp.title = (on ? 'Stop' : 'Play') + ' (space bar)'; pp.setAttribute('aria-label', on ? 'Stop' : 'Play'); } end.classList.toggle('now', at >= max && !on); },
      saved() { const b = $('[data-b=snap]'); b.classList.add('bvDone'); setTimeout(() => b.classList.remove('bvDone'), 900); },
    };
  }
  return film;
}
