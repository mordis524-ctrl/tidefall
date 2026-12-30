// THE BAG'S TURNING WEAPON (Dec 22): one small see-through canvas inside the hover card. Never more than one item at a time.
// Off switch and numbers: js/data/itemShow.js. Used by js/stones/bagUi.js:
//   const view = createBagStage();        nothing is made until the first weapon is pointed at
//   view.show(item, box)   box = the element in the hover card that holds it; gets the class `on3d` when the weapon is in
//   view.hide()            the hover card closed: stops drawing (kept a while for the next weapon)
//   view.rest()            the Bag closed: nothing is drawn any more, but the stage and its last weapon stay. SPEED (Dec 30): it used to be thrown away, and every opening built its four effects anew
//   view.prepare(item)     behind the loading screen (js/game/warmFight.js): the stage and the weapon in his hand, ready before the first opening. view.preparing = still at it
//   view.dispose()         everything is freed
// STILL WATER: the flat picture never stands in for a weapon that has a model. `real3d` on the box hides it from the start (css/stillWater.css), the weapon fades in
// over the pool of light. If 3D fails the class goes and the picture is back.   view.warm(item)   loads its file ahead of time, js/screens/stillBag.js asks
import * as THREE from 'three';
import { ITEM_3D, BAG_SHOW as B, RARITY_GLOW } from '../data/itemShow.js';
import { RAR } from '../data/items.js';
import { modelFor } from '../data/gear.js';
import { itemModel, has3d, extent } from './itemModels.js';
import { loadWeaponModel } from '../weapons.js';
import { makeStage, swayAt } from './itemStage.js';
import { STILL } from '../ui/stillSigns.js';
import { keepPrograms } from '../graphics/warmUp.js';

const TILT = STILL ? B.stillTilt : B.tilt;          // STILL WATER: the weapon hangs upright, as tall as the page
export function createBagStage() {
  let S = null, canvas = null, raf = 0, idle = 0, box = null, wanted = null, shown = null, t0 = 0, broken = false, still = false, preparing = false;
  const ready = new Map();   // the last few weapons, ready to show again: key -> { m, all, spin }
  const drop = k => { const e = ready.get(k); if (e) { S?.scene.remove(e.all); e.m.dispose(); ready.delete(k); } };
  const flat = () => { for (const el of document.querySelectorAll('.real3d')) el.classList.remove('real3d'); };   // the picture is all there is
  function dispose() {
    cancelAnimationFrame(raf); raf = 0; clearTimeout(idle); wanted = null; box?.classList.remove('on3d'); box = null;
    for (const k of [...ready.keys()]) drop(k);
    S?.dispose(); S = null; canvas?.remove(); canvas = null;
  }
  // SPEED: calm, but ready for the next time. Only the weapon shown last is kept
  function rest() {
    if (!S) return; cancelAnimationFrame(raf); raf = 0; clearTimeout(idle); const last = wanted || shown; wanted = null; box?.classList.remove('on3d'); box = null; canvas.remove();
    for (const k of [...ready.keys()]) if (k !== last) drop(k);
  }
  async function prepare(it) {
    if (S || preparing || !can(it)) return; preparing = true;
    try {
      if (!open()) return; const mine = S, key = keyOf(it); await load(it, key); shown = key; const e = ready.get(key); if (S !== mine || !e) return;
      for (let i = 0; i < 80 && !mine.renderer.info.programs.every(p => p.isReady()); i++) await new Promise(r => setTimeout(r, 25));
      if (S !== mine || raf || ready.get(key) !== e) return; e.all.visible = true; mine.cam.position.z = 3; mine.renderer.clear(); mine.renderer.render(mine.scene, mine.cam); keepPrograms(mine.renderer);
    } catch (err) { fail(err); } finally { preparing = false; }
  }
  function open() {
    canvas = document.createElement('canvas'); canvas.className = 'item3d'; canvas.setAttribute('aria-hidden', 'true');
    S = makeStage(canvas); if (!S) { broken = true; canvas = null; flat(); return false; }
    const mine = canvas; canvas.addEventListener('webglcontextlost', () => { if (canvas === mine) { dispose(); flat(); } });
    return true;
  }
  async function load(it, key) {
    const color = RAR[it.rar]?.c || '#ffffff', stage = S, m = await itemModel(it, { rim: color, rimPower: (RARITY_GLOW[it.rar] || RARITY_GLOW.common).rim });
    if (S !== stage || !m) { m?.dispose(); return; }
    if (ready.has(key)) { m.dispose(); return; }
    const all = new THREE.Group(), spin = new THREE.Group(); spin.add(m.root); all.add(spin); all.rotation.z = TILT; const fit = extent(m, TILT); all.position.set(-fit.x, -fit.y, 0); all.visible = false; S.scene.add(all); if (STILL) S.renderer.compile(all, S.cam, S.scene);   // its effects are built beside the page, tick() waits for them
    ready.set(key, { m, all, spin, fit }); for (const k of ready.keys()) if (ready.size > B.keep && k !== key && k !== wanted) drop(k);
  }
  function tick(now) {
    raf = 0; if (!S || !wanted || !box?.isConnected) return;
    const e = ready.get(wanted), w = box.clientWidth, h = box.clientHeight;
    if (STILL && e && !e.built) { if (!S.renderer.info.programs.every(p => p.isReady())) { raf = requestAnimationFrame(safe); return; } e.built = true; keepPrograms(S.renderer); }
    if (e && w && h) {
      const { renderer, scene, cam } = S, pr = Math.min(devicePixelRatio, 2);
      if (canvas.width !== Math.round(w * pr) || canvas.height !== Math.round(h * pr)) { renderer.setPixelRatio(pr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      if (!box.classList.contains('on3d')) { box.classList.add('on3d'); t0 = now; }
      const t = (now - t0) / 1000, tall = Math.max(e.fit.h, e.fit.w / cam.aspect) * B.room; cam.position.z = tall / 2 / Math.tan(cam.fov * Math.PI / 360) + e.m.half.r * .5;
      e.spin.rotation.y = e.m.face + (still ? .2 : swayAt(t, B.sway, B.swayTime)); e.m.pulse(still ? 0 : t);
      for (const x of ready.values()) x.all.visible = x === e;
      renderer.clear(); renderer.render(scene, cam);
      if (still) return;
    }
    raf = requestAnimationFrame(tick);
  }
  const fail = err => { console.warn('3D weapon in the Bag failed, the picture stays:', err); broken = true; dispose(); flat(); };
  const safe = now => { try { tick(now); } catch (err) { fail(err); } };
  const can = it => !!it && ITEM_3D.bag && !broken && !it.stone && has3d(it), keyOf = it => modelFor(it.name) + '|' + it.rar;
  return {
    can,
    show(it, el) {
      if (!this.can(it) || (!S && !open())) return;
      if (STILL) el.classList.add('real3d');
      clearTimeout(idle); still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const key = keyOf(it); wanted = shown = key; box = el; el.append(canvas); cancelAnimationFrame(raf);
      const go = () => { if (wanted === key && box === el && !raf) raf = requestAnimationFrame(safe); };
      raf = 0; if (ready.has(key)) go(); else load(it, key).then(go).catch(fail);
    },
    hide() { if (!S) return; cancelAnimationFrame(raf); raf = 0; wanted = null; box = null; clearTimeout(idle); idle = setTimeout(rest, B.idleOff * 1000); },
    dispose, rest, prepare, get preparing() { return preparing; },
    warm: it => loadWeaponModel(modelFor(it.name)),
    get info() { return { on: !!S, drawing: !!raf, held: ready.size, ...(S ? S.renderer.info.memory : {}) }; },   // for automated checks
  };
}
