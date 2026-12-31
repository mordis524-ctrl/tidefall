// OPEN CAMERA, what the hands do: the caught mouse, the keys, the controller. It hears the mouse and the keys before the old game does (window, capture),
// so the old rules for clicking on the ground never run while this is on. The controller's buttons come from js/game/pad.js (`pad`).
import { CAMERA as C, KEYS, PAD, TRIGGER, WORDS } from '../data/openCamera.js';
import { AIM, MOVE } from '../data/openCombat.js';
import * as THREE from 'three';
import { BUTTONS } from '../data/controller.js';
import { padKeys } from '../controls/scheme.js';
import { LIMITS } from '../controls/pad.js';
import { peace } from '../places/calm.js';
import { pressMove, isMoveKey, setStick } from '../controls/moveKeys.js';

const NAMES = Object.keys(BUTTONS);
export function createHands(O) {
  const { G, st, game, rig } = O, { renderer, drink, cast, stage } = game, cv = renderer.domElement, typing = e => !!e.target?.closest?.('input,textarea,select,[contenteditable]'), off = new AbortController(), on = (t, f) => addEventListener(t, f, { capture: true, passive: false, signal: off.signal });
  let caught = false, mine = false, asked = 0, mx = 0, my = 0, flickX = 0, flickT = 0, rest = 9, side = 0, want = null, wantT = 0, push = 1, stickRested = true, again = 0, tapped = '', tapT = 9, flicked = null, flickAge = 9, out = false, row = 9, holding = false; const down = new Set();
  Object.assign(LIMITS, TRIGGER);
  const hint = document.createElement('div'); hint.id = 'ocCatch'; hint.textContent = WORDS.click; hint.hidden = true; document.body.append(hint);
  const world = e => e.target === cv || e.target === document.body || e.target === hint, eat = e => { e.preventDefault(); e.stopImmediatePropagation(); };

  // ---------- the mouse: caught while playing, free in every window ----------
  function grab() { if (caught || !cv.requestPointerLock || performance.now() - asked < 250) return; asked = performance.now(); try { cv.requestPointerLock()?.catch?.(() => {}); } catch { /* the browser says no: the line on the screen stays */ } }
  function letGo() { if (document.pointerLockElement === cv) { mine = true; document.exitPointerLock(); } }
  document.addEventListener('pointerlockchange', () => {
    const now = document.pointerLockElement === cv; if (now) { caught = true; mine = false; hint.hidden = true; return; }
    const was = caught; caught = false; O.fight.letGo(); if (was && !mine && O.playing) game.openPause();      // Esc: the browser keeps the key for itself, so the pause comes from here
    mine = false;
  }, { signal: off.signal });
  on('pointerdown', e => {
    if (e.pointerType && e.pointerType !== 'mouse' || !world(e) || !O.playing || O.screen.mapped.asking()) return; eat(e); if (padKeys()) return;
    if (!caught) { grab(); if (document.pointerLockElement === undefined || cv.requestPointerLock) return; }      // the first click only catches the mouse
    press(KEYS['Mouse' + e.button]);
  });
  on('pointerup', e => { if (e.pointerType && e.pointerType !== 'mouse') return; const k = KEYS['Mouse' + e.button]; if (k) release(k); if (caught) e.stopImmediatePropagation(); });
  on('mousedown', e => { if (caught && e.button === 1) e.preventDefault(); }); on('contextmenu', e => { if (caught || world(e) && O.playing) eat(e); });
  on('pointermove', e => { if (!caught) { if (world(e) && O.playing) e.stopImmediatePropagation(); return; } e.stopImmediatePropagation();
    // a second mouse button while the first is held: the browser tells it as a move, not as a press
    if (e.button >= 0 && O.playing && !padKeys() && !O.screen.mapped.asking()) { const what = KEYS['Mouse' + e.button]; if (e.buttons & [1, 4, 2, 8, 16][e.button]) press(what); else if (what) release(what); } const x = e.movementX || 0, y = e.movementY || 0; if (Math.abs(x) > C.spike || Math.abs(y) > C.spike) return; mx += x; my += y; });
  on('wheel', e => { if (!world(e) || !O.playing) return; eat(e); O.screen.zoom(Math.sign(e.deltaY) * .6); });

  // ---------- the keys ----------
  on('keydown', e => {
    if (!O.playing || O.screen.mapped.asking() || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return; const what = KEYS[e.code];
    if (isMoveKey(e.code)) { pressMove(e.code); push = 1; if (!e.repeat && O.screen.settings.tap) { const now = performance.now() / 1000; if (tapped === e.code && now - tapT < MOVE.tap) { remember('dodge'); tapped = ''; } else { tapped = e.code; tapT = now; } } eat(e); return; } if (!what) return; eat(e); if (e.repeat) return; down.add(what); press(what);
  });
  on('keyup', e => { const what = KEYS[e.code]; if (what && down.delete(what)) release(what); });
  addEventListener('blur', () => { down.clear(); O.fight.letGo(); O.jump.release(); }, { signal: off.signal });

  // the stick pushed twice the same way, out, back and out again: he dashes there
  function flick(l, f, dt) {
    flickAge += dt; if (!out && f > .8) { out = true; const a = Math.atan2(l.x, l.y); if (flicked !== null && flickAge < MOVE.tap && Math.abs(Math.atan2(Math.sin(a - flicked), Math.cos(a - flicked))) < .7) { remember('dodge'); flicked = null; } else flicked = a; flickAge = 0; }
    else if (out && f < .3) out = false; else if (out && flickAge > MOVE.tap) flicked = null;
  }
  // ---------- one press, wherever it came from ----------
  function press(what) {
    if (!what || !O.playing) return;
    if (peace.on && (what === 'light' || 'QWER'.includes(what))) return true;          // TOWNCALM: no weapons here (js/places/calm.js)
    if (G.fists && 'QWER'.includes(what)) { cast(what, null); return true; }          // TESSSWORD: nothing without a sword, cast() says so
    if (!peace.on && O.souls?.press(what)) return true;          // SOULDEMO: js/soulDemo/index.js
    if (what === 'light') O.fight.press(); else if (what === 'jump') { if (O.screen.settings.jump) O.jump.press(); } else if (what === 'dodge') remember('dodge'); else if (what === 'lock') O.fight.lock();
    else if (what === 'use') use(); else if (what === 'potion') drink(); else if (what === 'show') G.screens?.look(); else if ('QWER'.includes(what)) remember(what); else return false; return true;
  }
  function release(what) { if (what === 'light') O.fight.release(); else if (what === 'jump') O.jump.release(); }
  // a dodge or a skill pressed a moment too early is played as soon as it can be
  function remember(what) { want = what; wantT = .22; keys(); }
  function keys() {
    if (!want) return; if ((wantT -= O.dt) < 0 || !O.playing) { want = null; return; } const slot = want === 'dodge' ? 'S' : want; if (st.cd[slot] > 0 || st.jump || st.dodge || st.frozen > 0 || O.jump.air) return;
    want = null; O.fight.breakOff(); const to = slot === 'S' ? null : O.fight.spot(G.kit[slot]); cast(slot, to || O.fight.front()); if (slot === 'S') { O.fight.dodged(); if (st.dodge) { st.cd.S = row < MOVE.dodgeRow ? MOVE.dodgeTwo : MOVE.dodgeRest; row = 0; } }
  }
  // the nearest thing one can use: talk, pick up, open. The giant seeds and the windmill's brake wait for a click in the old game, so they get one
  function use(seedOnly) {
    if (!seedOnly && G.pad?.useIt?.()) return true; const seed = (O.vale.parts.find(p => Array.isArray(p.seeds) && p.clickAt)?.seeds || []).find(s => s.k > .6 && Math.hypot(s.r.from[0] - O.P.x, s.r.from[1] - O.P.z) < 5); if (!seed) return false;
    const cam = O.eye, p = new THREE.Vector3(seed.r.from[0], seed.g.position.y - O.base + 2, seed.r.from[1]).project(cam); if (p.z < 1) O.vale.clickAt({ x: seed.r.from[0], y: 0, z: seed.r.from[1] }, { clientX: (p.x + 1) / 2 * innerWidth, clientY: (1 - p.y) / 2 * innerHeight }); return true;
  }

  // The Bag and the map stop the game's own pictures, so this looks by itself whether the mouse belongs to him or to the game
  let going = true; (function watch() {
    if (!going) return; requestAnimationFrame(watch); const play = O.playing, now = performance.now(); if (caught && (!play || padKeys())) letGo(); else if (!caught && play && !padKeys() && !document.hidden && document.hasFocus() && now > again) { again = now + 600; if (navigator.userActivation?.hasBeenActive !== false) grab(); }
    const h = !play || caught || !!padKeys(); if (hint.hidden !== h) hint.hidden = h;
  })();
  const api = {
    get caught() { return caught; }, get rest() { return rest; }, get side() { return side; }, get pad() { return !!padKeys(); }, get push() { return padKeys() ? push : 1; }, get holding() { return holding && !!padKeys(); }, press, release, keys, use,
    // once a frame: the picture turns by what the hand did since the last one
    look(dt) {
      if (stage?.on) return; const S = O.screen.settings, play = O.playing; rest += dt; row += dt;
      if (mx || my) { if (play) { const k = C.mouse * S.speed; rig.turn(mx * k, my * k * (S.flip ? -1 : 1)); rest = 0; if (O.fight.locked) { flickX += mx; if (Math.abs(flickX) > AIM.flickMouse) { O.fight.next(Math.sign(flickX)); flickX = 0; } } } mx = my = 0; }
      if ((flickT -= dt) < 0) { flickT = .125; flickX *= .3; }
      if (!padKeys()) side = 0;
    },
    // the controller, every picture while no window is up. s = js/controls/pad.js
    padStep(s, dt) {
      const f = s.left.far; setStick(f > 0 ? { x: s.left.x / f, z: s.left.y / f } : null); side = f > .3 ? s.left.x / f * Math.min(1, f) * (s.left.y > .5 ? .4 : 1) : 0;
      const S = O.screen.settings, r = s.right;
      if (r.far > 0) {
        if (O.fight.locked && stickRested && r.far > AIM.flick) { stickRested = false; O.fight.next(Math.abs(r.x) > Math.abs(r.y) ? Math.sign(r.x) : 0); }
        else if (!O.fight.locked) { const k = r.far ** C.curve / r.far; rig.turn(r.x * k * C.stick[0] * S.speed * dt, r.y * k * C.stick[1] * S.speed * dt * (S.flip ? -1 : 1)); rest = 0; }
      } if (r.far < AIM.flickRest) stickRested = true;
      push = f; if (S.tap) flick(s.left, f, dt);
      // with `more` held a button that has a second job does that one. What went down with it is let go with it too
      const more = Object.keys(PAD).find(b => PAD[b] === 'more'); holding = !!(more && s.down[more]);
      for (const b of NAMES) {
        const what = holding && PAD['more+' + b] || PAD[b]; if (s.hit[b] && what && what !== 'more') { if (what === 'zoom') O.screen.nextZoom(); else if (what === 'use') { if (!use() && S.jump && !Object.values(PAD).includes('jump')) press('jump'); } else if (!press(what)) G.pad.do[what]?.(s); }
        if (s.up[b]) for (const w of new Set([PAD[b], PAD['more+' + b]])) if (w) release(w === 'use' ? 'jump' : w);
      }
    },
    stop() { going = false; for (const k in TRIGGER) delete LIMITS[k]; off.abort(); letGo(); hint.remove(); },
  };
  return api;
}
