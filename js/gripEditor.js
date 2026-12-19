// GRIP EDITOR (?grip): position gear in the hero's hands, curl the fingers, and tune the holding poses, live.
// Drag empty space to circle the camera around the hand, scroll to zoom. The arrows/rings on the item move and
// turn it; the sliders do the same with exact numbers. "Save" keeps the edits in this browser (they apply in the
// game right away); "Copy for Claude" gives the text to paste to Claude so they become the default for everyone.
// All numbers live in js/data/grips.js (GRIPS), which js/weapons.js and js/heroModel.js read every frame.
import * as THREE from 'three';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { WEAPONS, setAdj } from './weapons.js';
import { CLASSES } from './data/classes.js';
import { GRIPS, GRIP_DEFAULTS, gripEdits, saveGrips, resetGrips } from './data/grips.js';

const FINGERS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
const clone = o => JSON.parse(JSON.stringify(o));

export function startGripEditor({ scene, camera, dom, player, heroModel, setClass, swing, toast }) {
  const link = document.createElement('link'); link.rel = 'stylesheet';
  link.href = new URL('../css/gripEditor.css', import.meta.url).href; document.head.append(link);
  document.body.classList.add('gripMode');   // hides the game's top and bottom bars (css/gripEditor.css)

  const S = { cls: 'warrior', main: '', off: '', slot: 'main', focus: 'hand', mode: 'translate' };
  heroModel.paused = true;

  // ---- camera: circles the focus point (the hand being edited, or the whole hero) ----
  const cam = { yaw: player.rotation.y + .6, pitch: .2, dist: .9, focus: new THREE.Vector3() };
  let drag = null;
  dom.addEventListener('pointerdown', e => { if (e.button !== 0 || gizmo.dragging || gizmo.axis) return; drag = { x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', e => {
    if (!drag) return;
    cam.yaw -= (e.clientX - drag.x) * .008; cam.pitch = THREE.MathUtils.clamp(cam.pitch + (e.clientY - drag.y) * .006, -1.2, 1.3);
    drag.x = e.clientX; drag.y = e.clientY;
  });
  addEventListener('pointerup', () => { drag = null; });
  dom.addEventListener('wheel', e => { e.preventDefault(); e.stopImmediatePropagation(); cam.dist = THREE.MathUtils.clamp(cam.dist * (1 + e.deltaY * .0012), .25, 6); }, { passive: false, capture: true });

  // ---- the move/turn handles on the item ----
  const gizmo = new TransformControls(camera, dom);
  gizmo.setSpace('local'); gizmo.setSize(.8);
  const helper = gizmo.getHelper ? gizmo.getHelper() : gizmo; scene.add(helper);
  gizmo.addEventListener('objectChange', () => { const a = gizmo.object; if (!a) return; writeAdj(a); syncSliders(); });

  const itemId = () => S.slot === 'off' ? S.off : (S.main || CLASSES[S.cls]?.heldWeapon || 'oathblade');
  const itemOf = (id, make) => GRIPS.items[id] || (make ? (GRIPS.items[id] = {}) : {});
  const findAdj = id => { let found = null; heroModel.body?.traverse(o => { if (!found && o.name === 'gripAdj' && o.userData.item === id) found = o; }); return found; };
  function writeAdj(a) {
    const it = itemOf(a.userData.item, true), L = a.userData.length || 1;
    it.pos = a.position.toArray().map(v => +(v * L).toFixed(4));
    it.rot = [a.rotation.x, a.rotation.y, a.rotation.z].map(v => +THREE.MathUtils.radToDeg(v).toFixed(1));
    it.size = +a.scale.x.toFixed(3);
  }
  function refreshAdj() { const a = findAdj(itemId()); if (a) setAdj(a); }

  // ---- panel ----
  const panel = document.createElement('div'); panel.id = 'gripEd'; document.body.append(panel);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  panel.append(el('h2', null, 'Grip Editor'));
  panel.append(el('p', 'ge-hint', 'Drag empty space to circle the camera, scroll to zoom. Drag the arrows to move the item and the rings to turn it, or use the sliders. Save keeps your changes in this browser.'));

  const sel = (label, options, value, onChange) => {
    const w = el('div', 'ge-pick'); w.append(el('label', null, label));
    const s = el('select'); for (const [v, t] of options) { const o = el('option', null, t); o.value = v; s.append(o); }
    s.value = value; s.onchange = () => onChange(s.value); w.append(s); return { w, s };
  };
  const mains = Object.entries(WEAPONS).filter(([, d]) => d.hold !== 'off');
  const offs = Object.entries(WEAPONS).filter(([, d]) => d.hold === 'off');
  const clsSel = sel('Class', Object.entries(CLASSES).map(([k, c]) => [k, c.name || k]), S.cls, v => { S.cls = v; setClass(v); setTimeout(applyGear, 50); rebuild(); });
  const mainSel = sel('Main hand', [['', '(class weapon)'], ...mains.map(([k, d]) => [k, d.name || k])], '', v => { S.main = v; applyGear(); rebuild(); });
  const offSel = sel('Off hand', [['', '(empty)'], ...offs.map(([k, d]) => [k, d.name || k])], '', v => { S.off = v; if (!v) S.slot = 'main'; applyGear(); rebuild(); });
  panel.append(clsSel.w, mainSel.w, offSel.w);

  const bar1 = el('div', 'ge-bar');
  const slotBtn = (slot, text) => { const b = el('button', null, text); b.onclick = () => { if (slot === 'off' && !S.off) return toast('Pick an off-hand item first'); S.slot = slot; rebuild(); }; return b; };
  const bMain = slotBtn('main', 'Edit main hand'), bOff = slotBtn('off', 'Edit off hand');
  bar1.append(bMain, bOff); panel.append(bar1);

  const bar2 = el('div', 'ge-bar');
  const bMove = el('button', null, 'Move'), bTurn = el('button', null, 'Turn'), bHide = el('button', null, 'Hide handles');
  bMove.onclick = () => { S.mode = 'translate'; gizmo.setMode('translate'); gizmo.enabled = true; helper.visible = true; marks(); };
  bTurn.onclick = () => { S.mode = 'rotate'; gizmo.setMode('rotate'); gizmo.enabled = true; helper.visible = true; marks(); };
  bHide.onclick = () => { S.mode = 'none'; gizmo.enabled = false; helper.visible = false; marks(); };
  const bFocus = el('button', null, 'View: hand');
  bFocus.onclick = () => { S.focus = S.focus === 'hand' ? 'body' : 'hand'; cam.dist = S.focus === 'hand' ? .9 : 3.2; bFocus.textContent = 'View: ' + (S.focus === 'hand' ? 'hand' : 'whole hero'); };
  bar2.append(bMove, bTurn, bHide, bFocus); panel.append(bar2);

  const bar3 = el('div', 'ge-bar');
  const bFreeze = el('button', 'ge-on', 'Freeze pose'), bSwing = el('button', null, 'Play attack');
  bFreeze.onclick = () => { heroModel.paused = !heroModel.paused; bFreeze.classList.toggle('ge-on', heroModel.paused); };
  bSwing.onclick = () => { const was = heroModel.paused; heroModel.paused = false; swing(); setTimeout(() => { heroModel.paused = was; }, 1100); };
  bar3.append(bFreeze, bSwing); panel.append(bar3);

  const body = el('div'); panel.append(body);
  const sliders = [];   // { get, input, num } to refresh after a drag

  // A slider row bound to an array slot or object key: obj()[key][i] (i optional).
  function row(parent, label, get, set, min, max, step) {
    const r = el('div', 'ge-row'); r.append(el('label', null, label));
    const range = el('input'); range.type = 'range'; range.min = min; range.max = max; range.step = step;
    const num = el('input'); num.type = 'number'; num.step = step;
    const put = v => { v = +v; if (!Number.isFinite(v)) return; set(v); range.value = v; num.value = v; };
    range.oninput = () => put(range.value); num.onchange = () => put(num.value);
    range.value = num.value = get(); r.append(range, num); parent.append(r);
    sliders.push({ get, range, num });
  }
  function syncSliders() { for (const s of sliders) { const v = s.get(); s.range.value = v; if (document.activeElement !== s.num) s.num.value = v; } }

  function section(title, open) { const d = el('details'); d.open = !!open; d.append(el('summary', null, title)); body.append(d); return d; }

  function rebuild() {
    body.textContent = ''; sliders.length = 0;
    const id = itemId(), name = WEAPONS[id]?.name || id;
    bMain.classList.toggle('ge-on', S.slot === 'main'); bOff.classList.toggle('ge-on', S.slot === 'off');

    // item placement
    const sItem = section('Item: ' + name, true);
    const it = () => itemOf(id, true);
    const xyz = ['X (side)', 'Y (along)', 'Z (front)'];
    for (let i = 0; i < 3; i++) row(sItem, 'Slide ' + xyz[i], () => (itemOf(id).pos || [0, 0, 0])[i], v => { const p = it().pos || (it().pos = [0, 0, 0]); p[i] = v; refreshAdj(); }, -.4, .4, .005);
    for (let i = 0; i < 3; i++) row(sItem, 'Turn ' + 'XYZ'[i], () => (itemOf(id).rot || [0, 0, 0])[i], v => { const p = it().rot || (it().rot = [0, 0, 0]); p[i] = v; refreshAdj(); }, -180, 180, 1);
    row(sItem, 'Size', () => itemOf(id).size ?? 1, v => { it().size = v; refreshAdj(); }, .3, 2.5, .01);
    const bReset = el('button', null, 'Reset this item');
    bReset.onclick = () => { delete GRIPS.items[id]; if (GRIP_DEFAULTS.items[id]) GRIPS.items[id] = clone(GRIP_DEFAULTS.items[id]); refreshAdj(); rebuild(); };
    sItem.append(bReset);

    // fingers
    const hand = S.slot === 'off' ? 'left' : 'right';
    const sF = section('Fingers (' + hand + ' hand)', true);
    const own = !!itemOf(id).fist;
    const chk = el('label', 'ge-check'); const box = el('input'); box.type = 'checkbox'; box.checked = own;
    chk.append(box, document.createTextNode(S.slot === 'off' ? 'Curl the left hand for this item' : 'This item has its own fingers'));
    box.onchange = () => { if (box.checked) it().fist = clone(GRIPS.fist); else delete it().fist; rebuild(); };
    sF.append(chk);
    if (own || S.slot === 'main') {
      const curl = () => own ? GRIPS.items[id].fist : GRIPS.fist;
      sF.append(el('div', 'ge-hint', own ? 'These fingers are only for ' + name + '.' : 'These are the default fingers for every item without its own.'));
      for (const f of FINGERS) {
        sF.append(el('div', 'ge-sub', f));
        for (let j = 0; j < 3; j++) row(sF, ['Base', 'Middle', 'Tip'][j], () => curl()[f][j], v => { curl()[f][j] = v; }, -40, 130, 1);
        if (f === 'Thumb') row(sF, 'Across palm', () => curl().thumbSpread ?? 0, v => { curl().thumbSpread = v; }, -60, 60, 1);
      }
    }

    // poses
    const sP = section('Poses');
    const vec = (parent, label, obj, key, min, max) => { for (let i = 0; i < 3; i++) row(parent, label + ' ' + 'XYZ'[i], () => obj()[key][i], v => { obj()[key][i] = v; }, min, max, 1); };
    sP.append(el('div', 'ge-sub', 'Caster hold (Mage, Keeper, Ranger)'));
    vec(sP, 'Upper arm', () => GRIPS.cast, 'holdArm', -120, 120); vec(sP, 'Forearm', () => GRIPS.cast, 'holdFore', -120, 120);
    sP.append(el('div', 'ge-sub', 'Cast thrust (added at the peak)'));
    vec(sP, 'Upper arm', () => GRIPS.cast, 'castArm', -120, 120); vec(sP, 'Forearm', () => GRIPS.cast, 'castFore', -120, 120);
    sP.append(el('div', 'ge-sub', 'Shield guard (left arm)'));
    vec(sP, 'Upper arm', () => GRIPS.guard, 'arm', -120, 120); vec(sP, 'Forearm', () => GRIPS.guard, 'fore', -120, 120);
    sP.append(el('div', 'ge-sub', 'Shield strap on the forearm'));
    row(sP, 'Elbow to wrist', () => GRIPS.shield.along, v => { GRIPS.shield.along = v; heroModel.regear(); }, 0, 1.2, .01);
    for (let i = 0; i < 3; i++) row(sP, 'Push ' + 'XYZ'[i], () => GRIPS.shield.out[i], v => { GRIPS.shield.out[i] = v; heroModel.regear(); }, -1, 1, .01);
    for (let i = 0; i < 3; i++) row(sP, 'Turn ' + 'XYZ'[i], () => GRIPS.shield.rot[i], v => { GRIPS.shield.rot[i] = v; heroModel.regear(); }, -180, 180, 1);

    // save
    const sS = section('Save and share', true);
    const bar = el('div', 'ge-bar');
    const bSave = el('button', 'ge-go', 'Save'), bCopy = el('button', null, 'Copy for Claude'), bAll = el('button', null, 'Reset everything'), bBack = el('button', null, 'Back to game');
    const out = el('textarea'); out.readOnly = true; out.hidden = true;
    bSave.onclick = () => toast(saveGrips() ? 'Grips saved in this browser' : 'Could not save (browser storage is blocked)');
    bCopy.onclick = () => {
      saveGrips();
      const text = 'Tidefall grip edits for js/data/grips.js:\n' + JSON.stringify(gripEdits(), null, 1);
      out.value = text; out.hidden = false; out.select();
      navigator.clipboard?.writeText(text).then(() => toast('Copied. Paste it to Claude.'), () => toast('Select the text below and copy it'));
    };
    bAll.onclick = () => { if (!confirm('Reset every grip, finger and pose back to the defaults?')) return; resetGrips(); heroModel.regear(); rebuild(); toast('Back to the defaults'); };
    bBack.onclick = () => { location.href = location.pathname + '?play&zone=applebellGreen&cls=' + S.cls; };
    bar.append(bSave, bCopy, bAll, bBack); sS.append(bar, out);
    marks();
  }
  function marks() { bMove.classList.toggle('ge-on', S.mode === 'translate'); bTurn.classList.toggle('ge-on', S.mode === 'rotate'); bHide.classList.toggle('ge-on', S.mode === 'none'); }
  function applyGear() { heroModel.setGear({ weapon: S.main || null, off: S.off || null }); }

  applyGear(); rebuild();
  gizmo.setMode('translate');

  const tmp = new THREE.Vector3(), want = new THREE.Vector3();
  return function tick(dt) {
    // keep the handles on the item being edited (the model loads a moment after it is picked)
    const a = findAdj(itemId());
    if (a !== gizmo.object) { if (a) gizmo.attach(a); else gizmo.detach(); syncSliders(); }
    // camera
    const b = heroModel.body;
    if (S.focus === 'hand' && b) {
      const bone = b.getObjectByName(S.slot === 'off' ? 'mixamorigLeftHand' : 'mixamorigRightHand');
      if (bone) bone.getWorldPosition(want); else want.copy(player.position).setY(player.position.y + 1);
    } else want.copy(player.position).setY(player.position.y + 1);
    cam.focus.lerp(want, 1 - Math.exp(-dt * 10));
    tmp.set(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch)).multiplyScalar(cam.dist).add(cam.focus);
    camera.position.copy(tmp); camera.lookAt(cam.focus);
    if (camera.near > .02) { camera.near = .02; camera.updateProjectionMatrix(); }
  };
}
