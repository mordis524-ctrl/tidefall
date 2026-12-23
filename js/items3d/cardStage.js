// 3D REWARD CARDS (Dec 22): one see-through canvas over the whole treasure screen draws every item that floats out of a card.
// Off switch and all numbers: js/data/itemShow.js. Used by js/treasureUi.js:
//   const show = createCardStage(dialog, { reduced });     null when 3D is off or can't be made: the flat pictures stay
//   show.add(button, it)      loads the item while its card is still face down
//   show.reveal(button)       the card just turned: the item comes out (as soon as it is loaded; until then the picture stays)
//   show.lean(button, x, y)   the pointer is on the card (-0.5..0.5)
//   show.dispose()            the screen closes
// Each card gets the class `has3d` once its item is out (css/reveal.css: hides the flat picture, darkens the card face).
import * as THREE from 'three';
import { ITEM_3D, CARD_SHOW as C, RARITY_GLOW } from '../data/itemShow.js';
import { RAR } from '../data/items.js';
import { itemModel, has3d, ADD } from './itemModels.js';
import { makeStage, swayAt, lightArt, lightSprite } from './itemStage.js';

const VIEW = 1.9;   // how many card heights each item's own little view is wide and tall
const smooth = x => x * x * (3 - 2 * x), clamp = x => Math.min(1, Math.max(0, x));
const settle = x => { const y = x - 1; return 1 + 2.4 * y * y * y + 1.4 * y * y; };   // rises a little too far and settles

export function createCardStage(host, { reduced = false } = {}) {
  if (!ITEM_3D.cards) return null;
  const canvas = document.createElement('canvas'); canvas.className = 'cards3d'; canvas.setAttribute('aria-hidden', 'true');
  const S = makeStage(canvas); if (!S) return null;
  host.append(canvas);
  const { renderer, scene, cam } = S, art = lightArt(), slots = new Map();
  let live = true, raf = 0, last = 0, W = 0, H = 0, queue = Promise.resolve();
  cam.position.z = VIEW / 2 / Math.tan(cam.fov * Math.PI / 360);   // one unit = one card height at the card's own depth

  function lights(R, color) {
    const back = new THREE.Group(), front = new THREE.Group(), s = {};
    const add = (name, map, order) => { s[name] = lightSprite(map, color, order); (order > 0 ? front : back).add(s[name]); };
    add('halo', art.halo, -3); if (R.rays) add('rays', art.rays, -2); if (R.burst) add('flash', art.halo, 5);
    s.shade = new THREE.Sprite(new THREE.SpriteMaterial({ map: art.halo, color: '#0a0414', transparent: true, opacity: 0, depthTest: false, depthWrite: false })); s.shade.renderOrder = -1; back.add(s.shade);
    if (R.motes) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(R.motes * 3), 3));
      s.motes = new THREE.Points(g, new THREE.PointsMaterial({ ...ADD, map: art.halo, color, size: .055, opacity: 0, depthTest: false })); s.motes.frustumCulled = false; s.motes.renderOrder = 4; front.add(s.motes);
    }
    return { back, front, s, dispose() { for (const o of [...back.children, ...front.children]) { o.material.dispose(); if (o.isPoints) o.geometry.dispose(); } } };
  }

  async function load(slot) {
    const { it } = slot, R = slot.R, color = RAR[it.rar]?.c || '#ffffff';
    const m = await itemModel(it, { rim: color, rimPower: R.rim }); if (!m) return;
    if (!live) { m.dispose(); return; }
    const L = lights(R, new THREE.Color(color)), all = new THREE.Group(), spin = new THREE.Group(), tilt = new THREE.Group();
    // fit: a leaning weapon keeps to the card's height and about its width
    const lean = m.kind === 'weapon' ? C.tilt : 0, { h, r } = m.half, c = Math.cos(lean), n = Math.abs(Math.sin(lean));
    const size = m.kind === 'stone' ? C.gem : m.kind === 'egg' ? C.egg : m.kind === 'gold' ? C.gold : Math.min(C.size / (2 * h * c + 1.2 * r * n), .8 / (2 * h * n + 1.6 * r * c));
    m.root.scale.setScalar(size); spin.add(m.root); tilt.add(spin); tilt.rotation.z = lean; all.add(L.back, L.front, tilt); all.visible = false; scene.add(all);
    Object.assign(slot, { m, L, all, spin, tilt, size, long: 2 * h * size, wide: 2 * r * size });
    // get the drawing ready now, so nothing stutters when the card turns
    all.visible = true; const wait = renderer.compileAsync(scene, cam); all.visible = false;
    all.traverse(o => { if (o.material?.map) renderer.initTexture(o.material.map); });
    await wait; slot.ready = live; start();
  }
  const fail = err => console.warn('3D card item failed, the picture stays:', err);

  function place(slot, now) {   // where the card is right now, straight from the page (hover, deal and fly-away moves included)
    const b = slot.b, box = b.getBoundingClientRect(), t = new DOMMatrixReadOnly(getComputedStyle(b).transform), k = Math.hypot(t.a, t.b) || 1;
    slot.h ||= b.offsetHeight;
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, h: slot.h * k, turn: -Math.atan2(t.b, t.a), fly: b.classList.contains('flying') ? clamp((k - .18) / .5) : 1 };
  }
  function pose(slot, now, P) {
    const { m, L, R } = slot, s = L.s, t = (now - slot.t0) / 1000, up = reduced ? 1 : clamp(t / C.rise), k = reduced ? 1 : settle(up), seen = reduced ? 1 : smooth(clamp(t / .3)), still = reduced ? 0 : 1;
    slot.lx += ((slot.px || 0) - slot.lx) * .15; slot.ly += ((slot.py || 0) - slot.ly) * .15;
    const y = C.lift * k + still * C.bob * Math.sin(t * 6.283 / C.bobTime) * up;
    slot.tilt.position.set(slot.lx * .05, y, .12 * k); slot.tilt.scale.setScalar(.25 + .75 * k);
    slot.tilt.rotation.set(slot.ly * C.lean + (m.kind === 'gold' ? C.goldView : 0), 0, (m.kind === 'weapon' ? C.tilt : 0) + P.turn);
    // one flourish spin while it rises; then a slow swing around its best face (eggs and gold just keep turning)
    const round = m.kind === 'egg' || m.kind === 'gold', n = slot.n, flourish = -C.spinIn * Math.pow(1 - up, 3);
    const a = reduced ? .2 : round ? .3 + t * C.turn + flourish : flourish + swayAt(t - C.rise * .7, C.sway, C.swayTime * (1 + C.drift * (n % 4)), n * C.step);
    slot.spin.rotation.y = m.face + a + slot.lx * C.lean * (round ? 2 : .8);
    m.pulse(reduced ? 0 : t);
    // light behind it, its shadow on the card, turning rays, the flash as it comes out, small rising lights
    const breathe = 1 + still * .06 * Math.sin(t * 1.9), f = P.fly * seen;
    s.halo.material.opacity = R.halo * f * breathe; s.halo.scale.set(1.02, 1.3, 1).multiplyScalar(breathe);
    s.shade.material.opacity = .5 * f; s.shade.material.rotation = slot.tilt.rotation.z; s.shade.position.set(.035, y - .06 * k, 0); s.shade.scale.set(slot.wide * .9 + .06, slot.long * 1.04, 1);
    if (s.rays) { s.rays.material.opacity = R.rays * f * (.85 + .15 * Math.sin(t * 1.3)); s.rays.material.rotation = still * t * .16; s.rays.scale.setScalar(1.5 + R.rays * .5); }
    if (s.flash) { const p = clamp(t / .7); s.flash.material.opacity = still * R.burst * P.fly * (1 - p) * (1 - p); s.flash.scale.setScalar(.4 + 1.9 * Math.sqrt(p)); }
    if (s.motes) {
      const q = s.motes.geometry.attributes.position; s.motes.material.opacity = still * .85 * f; s.motes.material.size = .07 * P.h * cam.position.z * 2 / H;
      for (let i = 0; i < q.count; i++) { const p = (t * (.16 + .05 * (i % 3)) + i * .618) % 1, w = i * 2.4 + t * .5; q.setXYZ(i, Math.sin(w) * (.2 + .16 * ((i * .37) % 1)), -.5 + p * 1.15, .2 * Math.cos(w)); }
      q.needsUpdate = true;
    }
  }
  function size() {
    const w = innerWidth, h = innerHeight; if (w === W && h === H) return; W = w; H = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(C.maxPixels / (w * h)))); renderer.setSize(w, h, false); for (const s of slots.values()) s.h = 0;
  }
  function draw(now) {
    size(); renderer.setViewport(0, 0, W, H); renderer.clear();
    let busy = false;
    for (const s of slots.values()) {
      if (!s.ready || !s.up || now < s.t0) { busy ||= !!s.up; continue; }
      if (!s.out) { s.out = true; s.t0 = Math.max(s.t0, now - 50); s.b.classList.add('has3d'); }   // loaded late: it still rises from the start
      const P = place(s, now); if (!P.h) continue;
      pose(s, now, P); busy = true;
      const v = P.h * VIEW; renderer.setViewport(P.x - v / 2, H - P.y - v / 2, v, v); renderer.clearDepth();
      // two goes: the light behind first, then the item in front of it (see-through things would otherwise be drawn over it)
      const turn = back => { s.L.back.visible = back; s.L.front.visible = s.tilt.visible = !back; renderer.render(scene, cam); };
      s.all.visible = true; turn(true); turn(false); s.all.visible = false;
    }
    return busy;
  }
  function tick(now) {
    if (!live) return;
    raf = 0; let busy = false;
    try { busy = draw(now); } catch (err) { fail(err); end(); return; }
    last = now; if (busy) raf = requestAnimationFrame(tick);
  }
  function start() { if (live && !raf) raf = requestAnimationFrame(tick); }
  function end() {   // anything went wrong, or the screen closed: back to the pictures, nothing left behind
    if (!live) return; live = false; cancelAnimationFrame(raf); removeEventListener('resize', start);
    for (const s of slots.values()) { s.b.classList.remove('has3d'); s.m?.dispose(); s.L?.dispose(); }
    slots.clear(); art.dispose(); S.dispose(); canvas.remove();
  }
  canvas.addEventListener('webglcontextlost', () => { if (live) { fail('drawing context lost'); end(); } });
  addEventListener('resize', start);
  return {
    add(b, it) {
      if (!live || !has3d(it)) return;
      const slot = { b, it, R: RARITY_GLOW[it.rar] || RARITY_GLOW.common, lx: 0, ly: 0, n: slots.size }; slots.set(b, slot);
      queue = queue.then(() => live && load(slot)).catch(err => { fail(err); slots.delete(b); });   // one after another: the deal stays smooth
    },
    reveal(b, instant = false) { const s = slots.get(b); if (!s || s.up) return; s.up = true; s.t0 = performance.now() + (instant || reduced ? 0 : C.wake * 1000); start(); },
    lean(b, x, y) { const s = slots.get(b); if (s && !reduced) { s.px = x; s.py = y; } },
    dispose: end,
    get info() { return { live, items: slots.size, out: [...slots.values()].filter(s => s.out).length, last, ...renderer.info.memory }; },   // for automated checks
  };
}
