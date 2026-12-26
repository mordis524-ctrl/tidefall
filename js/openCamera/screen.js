// OPEN CAMERA, what stands on the screen: the buttons, the rows in Settings, smaller health bars up close.
import { CAMERA as C, PAD_HELP, PAD_SKILLS, SAVED, SETTINGS, WORDS } from '../data/openCamera.js';
import { SWAPS } from '../data/controller.js';
import { onPad, padKeys } from '../controls/scheme.js';
import { PAD_KEEP } from '../controls/pad.js';
import { glyph, padIcon, withGlyphs } from '../ui/padIcons.js';

const $ = id => document.getElementById(id), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const CSS = `#ocKeys{position:fixed;right:max(14px,2vw);bottom:max(48px,7.5vh);z-index:12;display:grid;grid-template-columns:auto auto;gap:5px 14px;pointer-events:none;color:#f4fffd;font:700 max(14px,min(1.05vw,20px))/1.2 Nunito,system-ui,sans-serif;text-shadow:0 0 4px #07122e,0 1px 3px #07122e,0 0 2px #07122e}
#ocKeys div{display:flex;align-items:center;gap:7px}#ocKeys .pad-ic{width:1.9em;height:1.9em}#ocKeys b{min-width:2.2em;padding:.1em .45em;border-radius:7px;background:#07122ed9;color:#ffe08a;text-align:center;font-weight:800}#ocKeys .on span{color:#ffe08a}
.inMenu #ocKeys,.led #ocKeys,.landFilmOn #ocKeys,.qTalking #ocKeys{display:none}
#ocCatch{position:fixed;left:50%;top:62%;transform:translate(-50%,-50%);z-index:30;padding:.5em 1.3em;border-radius:99px;background:#07122ed9;color:#ffe08a;font:800 max(17px,1.5vw)/1.3 Nunito,system-ui,sans-serif;pointer-events:none}
html.openCam .num{font-size:20px;-webkit-text-stroke:4px #1c1030;paint-order:stroke fill}html.openCam .num.big{font-size:28px}
#ocDark{position:fixed;inset:0;background:#05070f;opacity:0;pointer-events:none;z-index:11}
#ocSet{display:grid;gap:6px;margin-top:8px}#ocSet .ocRow{display:grid;grid-template-columns:1fr 1fr;gap:6px 22px}#padUse kbd{display:inline-block;margin-right:.4em;padding:.02em .5em;border-radius:7px;background:#07122e;color:#ffe08a;font:inherit}`;
const KEYS_FOR = 75;          // seconds of playing the list of buttons stays
export function createScreen(O) {
  const { G, enemies, game, P } = O, style = el('style'); style.textContent = CSS; document.head.append(style);
  const settings = { speed: 1, far: C.far, fov: C.fov, flip: 0, follow: 1, pad: 0, tap: 1, jump: 1 }; try { const w = JSON.parse(localStorage.getItem(SAVED) || '{}'); for (const k in settings) if (typeof w[k] === 'number' && Number.isFinite(w[k])) settings[k] = w[k]; } catch { /* storage blocked */ }
  const save = () => { try { localStorage.setItem(SAVED, JSON.stringify(settings)); } catch { /* this visit only */ } };

  // ---------- Settings ----------
  const box = el('div'); box.id = 'ocSet'; const paint = [];
  {
    box.append(el('div', 'lbl', WORDS.title)); const grid = el('div', 'ocRow'); box.append(grid);
    for (const [k, s] of Object.entries(SETTINGS)) {
      const cell = el('div'), name = el('label', 'lbl', s.name + ' '), v = el('span'); name.append(v); cell.append(name); grid.append(cell);
      if (s.range) { const r = el('input'); r.type = 'range'; r.id = 'oc_' + k; name.htmlFor = r.id; [r.min, r.max, r.step] = s.range; r.addEventListener('input', () => { settings[k] = +r.value; v.textContent = s.show(+r.value); save(); }); cell.append(r); paint.push(() => { r.value = settings[k]; v.textContent = s.show(settings[k]); }); }
      else { const row = el('div', 'row'); s.words.forEach((w, i) => { const b = el('button', '', w); b.type = 'button'; b.addEventListener('click', () => { settings[k] = i; save(); paint.forEach(f => f()); }); row.append(b); paint.push(() => b.setAttribute('aria-pressed', settings[k] === i)); }); cell.append(row); }
    }
    $('moveMode')?.closest('.setPair')?.after(box); const mode = $('moveMode')?.parentNode; if (mode) mode.hidden = true; paint.forEach(f => f());
  }
  // does the game see a controller? A sleeping one can't be seen, and nothing told him so
  const seenPad = el('div', 'lbl'); box.append(seenPad); const pads = () => { try { return [...(navigator.getGamepads?.() || [])].filter(Boolean); } catch { return []; } }; let had = pads().length > 0;
  function lookForPad() { const p = pads(), now = p.length > 0; seenPad.textContent = now ? `Controller found: ${p[0].id.replace(/\s*\(.*$/, '')}. Press any of its buttons to play with it.` : 'No controller found. Press its PS or Xbox button until the light stays on, then any other button.'; if (now !== had) { had = now; game.toast(now ? 'Controller found' : 'The controller went to sleep. Press its PS or Xbox button.'); } PAD_KEEP.on = !!settings.pad && now; }
  // ---------- the buttons ----------
  let seen = 0; const keys = el('div'); keys.id = 'ocKeys'; keys.style.transition = 'opacity .8s'; document.body.append(keys); let shown = '';
  const row = (pic, word, on) => { const d = el('div', on ? 'on' : ''); d.innerHTML = pic; d.append(el('span', '', word)); return d; };
  function buttons() {
    const pad = !!padKeys(), key = pad + '|' + settings.jump + (pad ? ['Q', 'W', 'E', 'R'].map(k => G.kit[k]?.name).join() : ''); if (key === shown) return; shown = key; seen = Math.min(seen, KEYS_FOR - 15);
    if (pad) keys.replaceChildren(row(padIcon('r2'), WORDS.light), row(padIcon('south'), settings.jump ? WORDS.jumpToo : WORDS.talk), row(padIcon('west'), G.kit.Q?.name || ''), row(padIcon('north'), G.kit.W?.name || ''), row(padIcon('east'), G.kit.E?.name || ''), row(padIcon('r1'), G.kit.R?.name || WORDS.ultimate), row(padIcon('l1'), WORDS.dash), row(padIcon('right'), 'Potion'));
    else keys.replaceChildren(...[['Left click', WORDS.light], ['Right click', WORDS.heavy], ['Space', WORDS.jump], ['Shift', WORDS.dodge], ['Middle', WORDS.lock], ['X', 'Talk']].map(([k, w]) => row(`<b>${k}</b>`, w)));
  }
  // the ability bar says right shoulder button + the one of the four
  const old = SWAPS.splice(0, 5), NOW = ['Q', 'W', 'E', 'R', 'S'].map(k => ({ on: `#a${k} small`, icon: PAD_SKILLS[k] })); SWAPS.unshift(...NOW);
  { const L = SWAPS.findIndex(s => s.on === '#doorAsk i'); if (L >= 0) SWAPS[L] = { ...SWAPS[L], to: '{south}' }; }
  onPad(on => { if (!on || !G.open) return; const p = padKeys(); for (const [k, b] of Object.entries(PAD_SKILLS)) p.labels[k] = glyph(b); p.help = () => PAD_HELP.map(([a, b]) => [a, withGlyphs(b)]); });

  let t = 0, padT = 0, still = 0; const was = { x: 0, z: 0 };
  return {
    settings, zoom(by) { settings.far = Math.max(C.near, Math.min(C.most, settings.far + by)); save(); paint.forEach(f => f()); }, 
    nextZoom() { const i = C.steps.findIndex(s => Math.abs(s - settings.far) < .6); settings.far = C.steps[(i + 1) % C.steps.length]; save(); paint.forEach(f => f()); },
    useKey: () => padKeys() ? padIcon('south') : '<kbd>X</kbd>',
    step(dt) { if ((t -= dt) < 0) { t = .1; buttons(); } if ((padT -= dt) < 0) { padT = 1; lookForPad(); } if (!padKeys()) G.pad?.around?.(dt); keys.style.visibility = O.playing ? 'visible' : 'hidden';
      // after a while he knows them: the list goes, and comes back when he stands still for a moment or holds the skills button
      const p = O.P, go = Math.hypot(p.x - was.x, p.z - was.z) > .01; was.x = p.x; was.z = p.z; still = go ? 0 : still + dt; if (O.playing) seen += dt; keys.style.opacity = seen < KEYS_FOR || still > 6 ? 1 : 0; },
    // health bars keep about the same size on the screen: near the camera they shrink
    bars(cam) { for (const e of enemies) { if (!e.fg || e.dead) continue; const bg = e.g.children.find(c => c.isSprite && c !== e.fg && c.renderOrder === 10); if (!bg) continue; e.ocBar ??= { w: e.bw, h: bg.scale.y }; const mine = e.hp < e.max - 1 || e === O.fight.locked || e === O.fight.target || e.elite || e.rare; if (e.lab) { bg.visible = e.fg.visible = false; continue; } bg.visible = e.fg.visible = mine;          // a full bar says nothing: only whoever was hit, is meant or is special shows his
      const p = e.g.position, d = Math.hypot(p.x - cam.position.x, p.z - cam.position.z), k = Math.max(.34, Math.min(1.1, d / 15)); e.bw = e.ocBar.w * k; bg.scale.set(e.bw, e.ocBar.h * k, 1); e.fg.scale.y = .1 * k; e.fg.scale.x = Math.max(0, e.hp / e.max) * e.bw; } },
    stop() { PAD_KEEP.on = false; keys.remove(); box.remove(); style.remove(); SWAPS.splice(0, 5, ...old); const mode = $('moveMode')?.parentNode; if (mode) mode.hidden = false; },
  };
}
