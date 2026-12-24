// DANGER MARKS, the healing moment: a boss who was too strong for this hero isn't anymore. Under the boss bar the broken seal slides in, its
// halves close, gold runs down the crack, a soft flash, a few gold flakes, "You are ready for Brasscap the Burrower", and it is gone.
// The fight goes on meanwhile. Times: MOMENT, words: WORDS in js/data/bossMarks.js. The pictures are painted once; after that only
// transform and opacity change, driven by the game's own clock (a pause stops it).
//   const M = createMoment({ sfx, host });   M.add([{ name }]);   M.update(dt, free) every frame, free = nothing is in the way
import { MOMENT as T, SEAL, WORDS } from '../data/bossMarks.js';
import { moreWord } from './markRules.js';
import { graphics } from '../graphics/preferences.js';
import { sealCanvas } from './markArt.js';

const CSS = `
#tmReady{--v:var(--u,calc(min(100vw/1920,100vh/1080)*.94));position:fixed;left:50%;top:calc(186*var(--v));transform:translateX(-50%);display:flex;align-items:center;gap:calc(18*var(--v));z-index:7;pointer-events:none;white-space:nowrap;opacity:0;visibility:hidden}
#tmReady.on{visibility:visible}
#tmReady .tmSeal{position:relative;width:calc(150*var(--v));height:calc(150*var(--v));flex:none}
#tmReady .tmSeal>*{position:absolute;inset:0;width:100%;height:100%;will-change:transform,opacity}
#tmReady .tmFlash{inset:-45%;width:190%;height:190%;background:radial-gradient(circle,#fffbe6 0,#ffe48acc 24%,#ffc83244 46%,#ffc83200 66%)}
#tmReady .tmGlow{inset:-30%;width:160%;height:160%;background:radial-gradient(circle,#ffd75a99 0,#ffc83255 38%,#ffc83200 68%)}
#tmReady .tmSeal>i{inset:auto;left:50%;top:52%;width:calc(11*var(--v));height:calc(11*var(--v));margin:calc(-5.5*var(--v));background:linear-gradient(135deg,#fff8d0,#ffc832 60%,#c27a10);clip-path:polygon(50% 0,100% 42%,60% 100%,0 60%);opacity:0}
#tmReady p{margin:0;font:700 max(14px,calc(29*var(--v)))/1.15 Nunito,sans-serif;color:#fff;-webkit-text-stroke:calc(7*var(--v)) #07122e;paint-order:stroke fill;stroke-linejoin:round}
#tmReady b{display:block;margin-top:calc(5*var(--v));font:700 max(19px,calc(47*var(--v)))/1.12 Fraunces,Georgia,serif;color:${SEAL.ready.body};-webkit-text-stroke:calc(9*var(--v)) #07122e}
#tmReady em{display:block;margin-top:calc(9*var(--v));font-style:normal;color:#ffe9b0}
`;
const sat = x => Math.max(0, Math.min(1, x)), part = ([a, b], t) => sat((t - a) / (b - a)), soft = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3, back = k => 1 + 2.6 * (k - 1) ** 3 + 1.6 * (k - 1) ** 2;

export function createMoment({ sfx, host = document.body }) {
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  const el = document.createElement('div'); el.id = 'tmReady'; el.setAttribute('role', 'status'); if (host !== document.body) el.style.cssText = 'position:absolute;top:60px;--v:.72px';
  const seal = Object.assign(document.createElement('div'), { className: 'tmSeal' }), px = 320, layer = (state, p) => { const c = sealCanvas('boss', state, px, { part: p }); seal.append(c); return c; }, div = cls => { const d = Object.assign(document.createElement('div'), { className: cls }); seal.append(d); return d; };
  const glow = div('tmGlow'), rays = layer('ready', 'rays'), left = layer('crushing', 'left'), right = layer('crushing', 'right'), seam = layer('ready', 'seam'), gold = layer('ready', 'whole'), flash = div('tmFlash');
  const flakes = Array.from({ length: T.flakes }, (_, i) => { const f = document.createElement('i'), a = i * 2.4 + .4, far = 52 + i * 37 % 42; seal.append(f); return { f, x: Math.cos(a) * far, y: Math.sin(a) * far * .75, turn: (i % 2 ? 1 : -1) * (140 + i * 31 % 160), late: i * 17 % 10 / 70 }; });
  const words = document.createElement('p'), line = document.createTextNode(WORDS.healed), name = document.createElement('b'), more = document.createElement('em'); words.append(line, name, more); el.append(seal, words); host.append(el);

  let queue = [], now = null, t = 0, wait = 0, on = false, left0 = 0, shown = 0;
  const set = (n, transform, opacity) => { n.style.transform = transform; n.style.opacity = opacity; };
  // One picture of it, `s` seconds after it began
  function show(s) {
    const come = out(part([0, T.in], s)), go = part(T.out, s), shut = soft(part(T.shut, s)), gone = 1 - shut, run = soft(part(T.gold, s)), turn = soft(part(T.turn, s)), after = Math.max(0, s - T.turn[0]), calm = graphics.reduceFlash;
    el.style.opacity = come * (1 - go); el.style.transform = `translate(-50%,${((1 - come) * -46 - go * 24).toFixed(1)}px)`;
    const still = 1 - sat(turn * 2 - 1), shake = s > T.in && s < T.shut[1] && !graphics.reduceShake ? Math.sin(s * 70) * .7 * (s < T.shut[0] ? s / T.shut[0] : gone) : 0;
    set(left, `translate(${(-12 * gone + shake).toFixed(2)}%,${(-3 * gone).toFixed(2)}%) rotate(${(-9 * gone).toFixed(2)}deg)`, still); set(right, `translate(${(12 * gone - shake).toFixed(2)}%,${(4 * gone).toFixed(2)}%) rotate(${(9 * gone).toFixed(2)}deg)`, still);
    seam.style.opacity = run > 0 ? 1 : 0; seam.style.clipPath = `inset(0 0 ${((1 - run) * 88 + (run < 1 ? 6 : -10)).toFixed(1)}% 0)`;
    const pop = turn <= 0 ? .001 : back(part([T.turn[0], T.turn[1] + .22], s));
    set(gold, `scale(${(1 + .1 * Math.sin(Math.PI * part([T.turn[0], T.turn[1] + .3], s))).toFixed(3)})`, turn); set(rays, `scale(${Math.max(.3, pop).toFixed(3)}) rotate(${(after * 5).toFixed(1)}deg)`, turn); set(glow, `scale(${(.8 + .12 * Math.sin(after * 3)).toFixed(3)})`, turn * .9);
    const f = part([T.turn[0] - .1, T.turn[0] + .06], s) * (1 - part([T.turn[0] + .06, T.turn[1] + .35], s)); set(flash, `scale(${(.55 + .5 * turn).toFixed(3)})`, f * (calm ? .22 : .85));
    for (const q of flakes) { const k = part([T.turn[0] + q.late, T.turn[0] + 1.15 + q.late], s), far = out(k); set(q.f, `translate(${(q.x * far).toFixed(1)}px,${(q.y * far + 46 * k * k).toFixed(1)}px) rotate(${(q.turn * k).toFixed(0)}deg) scale(${(1.15 - .6 * k).toFixed(2)})`, k > 0 && k < 1 ? Math.min(1, (1 - k) * 2.2) : 0); }
    words.style.opacity = part([.18, .5], s);
  }
  function begin() {
    now = queue.shift(); shown++; t = 0; now.rung = false; name.textContent = now.name;
    const last = shown >= T.most && queue.length; if (last) left0 = queue.length; more.textContent = last ? moreWord(left0) : ''; more.style.display = last ? '' : 'none'; if (last) queue = [];
    show(0);
  }
  const light = yes => { if (yes !== on) { on = yes; el.classList.toggle('on', yes); } };
  return {
    el, show(s) { if (!now && queue.length) begin(); light(true); show(s); },
    add(list) { if (!now && !queue.length) { wait = T.wait; shown = 0; } queue.push(...list); },
    clear() { queue = []; now = null; light(false); },
    get busy() { return !!now || queue.length > 0; }, get now() { return now?.name || null; }, get left() { return queue.length; },
    // free = no scene, no window, no big title in the way. A window that opens in the middle of it hides it and stops its clock.
    update(dt, free) {
      if (!now && !queue.length) return; if (!free) { light(false); return; }
      if (!now) { if ((wait -= dt) > 0) return; begin(); }
      light(true); t += dt; if (!now.rung && t >= T.sound) { now.rung = true; sfx('markHeals'); }
      if (t >= T.out[1]) { now = null; light(false); wait = T.next; if (!queue.length) shown = 0; return; }
      show(t);
    },
  };
}
