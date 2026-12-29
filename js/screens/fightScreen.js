// NEW SCREENS (switch `newScreens`): the fight screen for the camera behind the hero. js/game/start.js makes it as G.screens right after G.open and calls step(dt) once a picture.
//   what shows when     classes on <html>: fsHealth, fsSkills, fsLook (he asked for everything). Styles: css/newScreens.css
//   the buttons         js/screens/skillPad.js          the choices in Settings   js/screens/textSize.js
//   the hero's health   the same living water, straight and in the corner (js/hud/heroBar.js shape)
//   what is on him      the row of pearls by his health, and with everything shown a list that says what each one does
import { BAR, SHOW, TOLD, WORDS } from '../data/newScreens.js';
import { status, HERO } from '../status/store.js';
import { keyLabel, onPad, onScheme, padKeys } from '../controls/scheme.js';
import { icon } from '../ui/icons.js';
import { KEYS, PAD } from '../data/openCamera.js';
import { keyWord, of, real } from '../openCamera/buttons.js';
import { NAMES, padIcon } from '../ui/padIcons.js';
import { createSkillPad, mouseIcon } from './skillPad.js';
import { chosen, onChoice, screenRows } from './textSize.js';

const $ = id => document.getElementById(id), root = document.documentElement;
const clock = s => s >= 60 ? Math.ceil(s / 60) + ' min' : Math.ceil(s) + ' s';
export function createFightScreen({ G, st, O, heroBar, toast, menuOpen }) {
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/newScreens.css', import.meta.url).href; document.head.append(css);
  screenRows(); root.classList.add('fs');
  const size = () => { const u0 = Math.min(innerWidth / 1920, innerHeight / 1080), fs = +getComputedStyle(root).getPropertyValue('--fs') || 1; return u0 * fs * (1 + (chosen.text - 1) * .4); };
  let pixels = size(); heroBar?.shape(BAR, () => pixels); addEventListener('resize', () => { pixels = size(); });
  const pad = createSkillPad(O), list = document.createElement('section'); list.id = 'fsBuffs'; list.setAttribute('aria-label', WORDS.buffs); document.body.append(list);
  // the colors of the little button pictures belong to whichever picture comes first on the page. If that one is hidden the others turn black, so one of each stands here, never hidden
  const paints = document.createElement('div'), paint = () => { paints.innerHTML = NAMES.map(n => padIcon(n)).join(''); }; paints.setAttribute('aria-hidden', 'true'); paints.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; paint(); document.body.prepend(paints);
  const again = () => { paint(); pad.refresh(); }; addEventListener('tf-signs', again); onPad(again); onScheme(again); onChoice(again);

  let fight = 0, cast = 0, look = 0, hp = st.hp, shown = { h: null, s: null, l: null }, told = false, wait = 0, was = '', begun = false, buffT = 0; const cds = {};
  try { told = localStorage.getItem(TOLD) === '1'; } catch { /* storage blocked */ }
  const flag = (k, cls, on) => { if (shown[k] !== on) { shown[k] = on; root.classList.toggle(cls, on); } };

  // what is on him right now, in words. Only worked out while it can be read
  function buffs(dt) {
    if (!shown.l) return; if ((buffT -= dt) > 0) return; buffT = .25;
    const all = status.list(HERO), key = all.map(s => s.id + (s.stacks || '')).join() + !!padKeys(); if (key !== was) { was = key; list.hidden = !all.length;
      list.replaceChildren(Object.assign(document.createElement('h4'), { textContent: WORDS.buffs }), ...(all.length ? all.slice(0, 7).map(s => { const d = document.createElement('div'); d.className = s.def.good ? 'good' : 'bad'; d.innerHTML = `<i>${icon(s.def.icon, { color: s.def.color })}</i><b></b><em></em><p></p>`; d.children[1].textContent = (s.def.title ? s.def.title(keyLabel) : s.def.name) + (s.stacks ? ' ' + s.stacks : ''); d.children[3].textContent = s.def.text(s.n, keyLabel); return d; }) : [])); }
    [...list.querySelectorAll('em')].forEach((e, i) => { const s = all[i], t = s && Number.isFinite(s.left) ? clock(s.left) + (s.def.rest ? '' : ' ' + WORDS.left) : ''; if (e.textContent !== t) e.textContent = t; });
  }
  const api = {
    look() { look = look > 0 ? 0 : SHOW.look; was = ''; buffT = 0; }, pad, get shown() { return { health: shown.h, skills: shown.s, look: shown.l }; }, get fighting() { return fight > 0; },
    // the picture of the button that does `what`, for the list of buttons (js/openCamera/screen.js)
    pic(what) { const p = padKeys(), at = of(p ? PAD : KEYS, what); return !at ? '' : p ? padIcon(real(at)) : mouseIcon(at) || `<b>${keyWord(at)}</b>`; },
    step(dt) {
      if (O !== G.open) { api.stop(); return; } if (!G.hero) return; pad.step();
      const play = G.running && !G.paused; if (!play) return;
      const boss = G.boss && !G.boss.dead && !G.boss.dying && G.boss.awake !== false, foe = O.fight.locked;
      if (O.near > 0 || boss || foe || st.hp < hp - .5) fight = SHOW.after; else fight = Math.max(0, fight - dt); hp = st.hp;
      for (const k in st.cd) { if (st.cd[k] > (cds[k] || 0) + .05) cast = SHOW.cast; cds[k] = st.cd[k]; } cast = Math.max(0, cast - dt); look = Math.max(0, look - dt);
      const always = !!chosen.fade, all = always || look > 0, S = all || fight > 0 || cast > 0 || O.hands.holding, H = all || fight > 0 || st.hp < st.maxHp * SHOW.full;
      if (shown.s && !S && !told && !menuOpen() && begun) { told = true; try { localStorage.setItem(TOLD, '1'); } catch { /* this visit only */ } toast(WORDS.told); G.toastT = SHOW.told; }
      if (S) begun = true; flag('h', 'fsHealth', H); flag('s', 'fsSkills', S); flag('l', 'fsLook', look > 0); root.classList.contains('fsNone') === (H || S) && root.classList.toggle('fsNone', !(H || S)); buffs(dt);
    },
    stop() { heroBar?.shape(null); pad.stop(); list.remove(); removeEventListener('tf-signs', again); paints.remove(); css.remove(); root.classList.remove('fs', 'fsHealth', 'fsSkills', 'fsLook', 'fsNone'); G.screens = null; },
  };
  fight = SHOW.after;          // he comes in: everything shows for a moment, then the first fade tells him about Settings
  globalThis.tfScreens = api;          // for automated checks
  return api;
}
