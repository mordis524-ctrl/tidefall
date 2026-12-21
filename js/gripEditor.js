// GRIP EDITOR (?grip): position gear in the hero's hands, curl the fingers, and tune the holding poses, live.
// Drag empty space to circle the camera around the hand, scroll to zoom. The arrows/rings on the item move and
// turn it; the sliders do the same with exact numbers. "Save" keeps the edits in this browser (they apply in the
// game right away); "Copy numbers" gives the text to paste into js/data so they become the default for everyone.
// All numbers live in js/data/grips.js (GRIPS), which js/weapons.js and js/heroModel.js read every frame.
import * as THREE from 'three';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { WEAPONS, setAdj } from './weapons.js';
import { ARMOR } from './data/armor.js';
import { CLASSES } from './data/classes.js';
import { formOf } from './data/classLines.js';
import { GRIPS, GRIP_DEFAULTS, gripEdits, saveGrips, resetGrips, typeOf, TYPE_NAMES } from './data/grips.js';

const FINGERS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
const clone = o => JSON.parse(JSON.stringify(o));

export function startGripEditor({ scene, camera, dom, player, heroModel, setClass, swing, toast, hero }) {
  const link = document.createElement('link'); link.rel = 'stylesheet';
  link.href = new URL('../css/gripEditor.css', import.meta.url).href; document.head.append(link);
  document.body.classList.add('gripMode');   // hides the game's top and bottom bars (css/gripEditor.css)

  // Start on the class that actually loaded (?grip&cls=necromancer -> Summoner line, Necromancer form), not always Warrior.
  const startCls = hero?.()?.cls, S = { cls: CLASSES[startCls] ? startCls : 'warrior', main: '', off: '', armor: '', slot: 'main', focus: 'hand', mode: 'translate', scope: 'type', shared: false };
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

  const itemId = () => S.slot === 'off' ? S.off : S.slot === 'armor' ? S.armor : (S.main || CLASSES[S.cls]?.heldWeapon || 'oathblade');
  // PER-MODEL GRIPS: by default edits go to the picked class's own model (GRIPS.models[key]), starting from a copy
  // of the shared settings; "All classes" edits the shared settings every model without its own falls back to.
  const layer = make => {
    if (S.shared) return GRIPS;
    const k = heroModel.modelKey; if (!k) return null;
    GRIPS.models ||= {};
    return GRIPS.models[k] || (make ? (GRIPS.models[k] = { types: {}, items: {} }) : null);
  };
  const pick = (bag, key, make) => {
    const L = layer(make); if (!L) return GRIPS[bag][key] || {};
    L[bag] ||= {};
    if (L[bag][key]) return L[bag][key];
    if (!make) return GRIPS[bag][key] || {};
    return (L[bag][key] = clone(GRIPS[bag][key] || {}));
  };
  const itemOf = (id, make) => pick('items', id, make);
  const typeSet = (id, make) => pick('types', typeOf(id), make);
  // What the sliders and handles change: the whole type (default) or just this item (a tweak on top of the type).
  const target = (id, make) => S.scope === 'type' ? typeSet(id, make) : itemOf(id, make);
  const other = id => S.scope === 'type' ? itemOf(id) : typeSet(id);
  const findAdj = id => { let found = null; heroModel.body?.traverse(o => { if (!found && o.name === 'gripAdj' && o.userData.item === id) found = o; }); return found; };
  // A handle drag gives the combined placement; keep the other layer as it is and store the difference.
  function writeAdj(a) {
    const id = a.userData.item, tg = target(id, true), o = other(id), L = a.userData.length || 1;
    tg.pos = a.position.toArray().map((v, i) => +(v * L - (o.pos?.[i] || 0)).toFixed(4));
    tg.rot = [a.rotation.x, a.rotation.y, a.rotation.z].map((v, i) => +(THREE.MathUtils.radToDeg(v) - (o.rot?.[i] || 0)).toFixed(1));
    tg.size = +(a.scale.x / (o.size ?? 1)).toFixed(3);
  }
  // every held item can share the edited type, so refresh them all
  function refreshAdj() { heroModel.body?.traverse(o => { if (o.name === 'gripAdj') setAdj(o); }); }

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
  const clsSel = sel('Class', Object.entries(CLASSES).map(([k, c]) => [k, c.name || k]), S.cls, v => { S.cls = v; setClass(v); setTimeout(() => { applyGear(); rebuild(); }, 60); rebuild(); });
  const mainSel = sel('Main hand', [['', '(class weapon)'], ...mains.map(([k, d]) => [k, d.name || k])], '', v => { S.main = v; applyGear(); rebuild(); });
  const offSel = sel('Off hand', [['', '(empty)'], ...offs.map(([k, d]) => [k, d.name || k])], '', v => { S.off = v; if (!v) S.slot = 'main'; applyGear(); rebuild(); });
  const armSel = sel('Armor', [['', '(none)'], ...Object.entries(ARMOR).map(([k, d]) => [k, d.name || k])], '', v => { S.armor = v; S.slot = v ? 'armor' : 'main'; applyGear(); rebuild(); });
  panel.append(clsSel.w, mainSel.w, offSel.w, armSel.w);

  const bar1 = el('div', 'ge-bar');
  const slotBtn = (slot, text) => { const b = el('button', null, text); b.onclick = () => { if (slot === 'off' && !S.off) return toast('Pick an off-hand item first'); if (slot === 'armor' && !S.armor) return toast('Pick an armor piece first'); S.slot = slot; rebuild(); }; return b; };
  const bMain = slotBtn('main', 'Edit main hand'), bOff = slotBtn('off', 'Edit off hand');
  const bArm = slotBtn('armor', 'Edit armor');
  bar1.append(bMain, bOff, bArm); panel.append(bar1);

  const bar2 = el('div', 'ge-bar');
  const bMove = el('button', null, 'Move'), bTurn = el('button', null, 'Turn'), bHide = el('button', null, 'Hide handles');
  bMove.onclick = () => { S.mode = 'translate'; gizmo.setMode('translate'); gizmo.enabled = true; helper.visible = true; marks(); };
  bTurn.onclick = () => { S.mode = 'rotate'; gizmo.setMode('rotate'); gizmo.enabled = true; helper.visible = true; marks(); };
  bHide.onclick = () => { S.mode = 'none'; gizmo.enabled = false; helper.visible = false; marks(); };
  const bFocus = el('button', null, 'View: hand');
  bFocus.onclick = () => { S.focus = S.focus === 'hand' ? 'body' : 'hand'; cam.dist = S.focus === 'hand' ? .9 : 3.2; bFocus.textContent = 'View: ' + (S.focus === 'hand' ? 'hand' : 'whole hero'); };
  bar2.append(bMove, bTurn, bHide, bFocus); panel.append(bar2);

  const barM = el('div', 'ge-bar');
  const bOwn = el('button', null, 'This class only'), bShared = el('button', null, 'All classes');
  bOwn.onclick = () => { S.shared = false; rebuild(); }; bShared.onclick = () => { S.shared = true; rebuild(); };
  barM.append(bOwn, bShared); panel.append(barM);

  const barS = el('div', 'ge-bar');
  const bType = el('button', null, 'Edit the whole type'), bItem = el('button', null, 'Just this item');
  bType.onclick = () => { S.scope = 'type'; rebuild(); }; bItem.onclick = () => { S.scope = 'item'; rebuild(); };
  barS.append(bType, bItem); panel.append(barS);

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
    const id = itemId(), itemName = WEAPONS[id]?.name || ARMOR[id]?.name || id, typeName = TYPE_NAMES[typeOf(id)] || 'Other';
    const name = S.scope === 'type' ? typeName + ' (all of them)' : itemName + ' only';
    bMain.classList.toggle('ge-on', S.slot === 'main'); bOff.classList.toggle('ge-on', S.slot === 'off'); bArm.classList.toggle('ge-on', S.slot === 'armor');
    bType.classList.toggle('ge-on', S.scope === 'type'); bItem.classList.toggle('ge-on', S.scope === 'item');
    bOwn.classList.toggle('ge-on', !S.shared); bShared.classList.toggle('ge-on', S.shared);
    const own = GRIPS.models?.[heroModel.modelKey], cname = (() => { const base = CLASSES[S.cls]?.name || S.cls, f = hero?.() && hero().cls === S.cls ? formOf(hero()) : null;
      return f && f.title && f.title !== base ? f.title + ' (' + base + ' line)' : base; })();
    bType.textContent = 'Edit all ' + typeName; bItem.textContent = 'Just ' + itemName;

    // item placement
    const sItem = section('Placing: ' + name, true);
    sItem.append(el('div', 'ge-hint', S.shared ? 'Editing the shared grips: every class model without its own grips uses these.'
      : 'Editing the ' + cname + ' model only (' + (heroModel.modelKey || 'loading') + ')' + (own ? '.' : '. It starts from the shared grips until you change something.')));
    sItem.append(el('div', 'ge-hint', S.scope === 'type' ? 'Changes here move every item of this type. Use "Just ' + itemName + '" for a small extra nudge on one item.' : 'A nudge on top of the ' + typeName.toLowerCase() + ' settings, for this item only.'));
    const it = () => target(id, true), cur = () => target(id);
    const xyz = ['X (side)', 'Y (along)', 'Z (front)'];
    for (let i = 0; i < 3; i++) row(sItem, 'Slide ' + xyz[i], () => (cur().pos || [0, 0, 0])[i], v => { const p = it().pos || (it().pos = [0, 0, 0]); p[i] = v; refreshAdj(); }, -.4, .4, .005);
    for (let i = 0; i < 3; i++) row(sItem, 'Turn ' + 'XYZ'[i], () => (cur().rot || [0, 0, 0])[i], v => { const p = it().rot || (it().rot = [0, 0, 0]); p[i] = v; refreshAdj(); }, -180, 180, 1);
    row(sItem, 'Size', () => cur().size ?? 1, v => { it().size = v; refreshAdj(); }, .3, 2.5, .01);
    const bReset = el('button', null, S.scope === 'type' ? 'Reset all ' + typeName : 'Reset this item');
    bReset.onclick = () => {
      const [bag, key] = S.scope === 'type' ? ['types', typeOf(id)] : ['items', id];
      if (!S.shared) { const L = layer(false); if (L?.[bag]) delete L[bag][key]; const D = GRIP_DEFAULTS.models?.[heroModel.modelKey]?.[bag]?.[key]; if (D && L) L[bag][key] = clone(D); refreshAdj(); rebuild(); return; }   // back to the shared grips (or this model's defaults)
      delete GRIPS[bag][key]; if (GRIP_DEFAULTS[bag][key]) GRIPS[bag][key] = clone(GRIP_DEFAULTS[bag][key]);
      refreshAdj(); rebuild();
    };
    sItem.append(bReset);

    // fingers
    const hand = S.slot === 'off' ? 'left' : 'right';
    const sF = S.slot === 'armor' ? el('div') : section('Fingers (' + hand + ' hand)', true);
    const ownFist = !!cur().fist;
    const chk = el('label', 'ge-check'); const box = el('input'); box.type = 'checkbox'; box.checked = ownFist;
    chk.append(box, document.createTextNode((S.slot === 'off' ? 'Curl the left hand for ' : 'Own fingers for ') + (S.scope === 'type' ? 'all ' + typeName.toLowerCase() : itemName)));
    box.onchange = () => { if (box.checked) it().fist = clone(GRIPS.fist); else delete it().fist; rebuild(); };
    sF.append(chk);
    if (ownFist || S.slot === 'main') {
      const curl = () => ownFist ? cur().fist : GRIPS.fist;
      sF.append(el('div', 'ge-hint', ownFist ? 'These fingers are only for ' + name + '.' : 'These are the default fingers for every item and type without its own.'));
      for (const f of FINGERS) {
        sF.append(el('div', 'ge-sub', f));
        for (let j = 0; j < 3; j++) row(sF, ['Base', 'Middle', 'Tip'][j], () => curl()[f][j], v => { curl()[f][j] = v; }, -40, 130, 1);
        if (f === 'Thumb') row(sF, 'Across palm', () => curl().thumbSpread ?? 0, v => { curl().thumbSpread = v; }, -60, 60, 1);
      }
    }

    // poses
    const sP = section('Poses');
    const vec = (parent, label, obj, key, min, max) => { for (let i = 0; i < 3; i++) row(parent, label + ' ' + 'XYZ'[i], () => obj()[key][i], v => { obj()[key][i] = v; }, min, max, 1); };
    sP.append(el('div', 'ge-sub', 'Caster hold (Mage, Summoner, Ranger)'));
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
    const bSave = el('button', 'ge-go', 'Save'), bCopy = el('button', null, 'Copy numbers'), bAll = el('button', null, 'Reset everything'), bBack = el('button', null, 'Back to game');
    const out = el('textarea'); out.readOnly = true; out.hidden = true;
    bSave.onclick = () => toast(saveGrips() ? 'Grips saved in this browser' : 'Could not save (browser storage is blocked)');
    bCopy.onclick = () => {
      saveGrips();
      const text = 'Tidefall grip edits for js/data/grips.js:\n' + JSON.stringify(gripEdits(), null, 1);
      out.value = text; out.hidden = false; out.select();
      navigator.clipboard?.writeText(text).then(() => toast('Numbers copied'), () => toast('Select the text below and copy it'));
    };
    bAll.onclick = () => { if (!confirm('Reset every grip, finger and pose back to the defaults?')) return; resetGrips(); heroModel.regear(); rebuild(); toast('Back to the defaults'); };
    bBack.onclick = () => { location.href = location.pathname + '?play&zone=applebellGreen&cls=' + S.cls; };
    bar.append(bSave, bCopy, bAll, bBack); sS.append(bar, out);
    marks();
  }
  function marks() { bMove.classList.toggle('ge-on', S.mode === 'translate'); bTurn.classList.toggle('ge-on', S.mode === 'rotate'); bHide.classList.toggle('ge-on', S.mode === 'none'); }
  function applyGear() { heroModel.setGear({ weapon: S.main || null, off: S.off || null, armor: S.armor ? [S.armor] : [] }); }

  applyGear(); rebuild();
  gizmo.setMode('translate');

  const tmp = new THREE.Vector3(), want = new THREE.Vector3();
  return function tick(dt) {
    // keep the handles on the item being edited (the model loads a moment after it is picked)
    if (heroModel.modelKey !== S.key) { S.key = heroModel.modelKey; rebuild(); }   // the class model finished loading or changed
    const a = findAdj(itemId());
    if (a !== gizmo.object) { if (a) gizmo.attach(a); else gizmo.detach(); syncSliders(); }
    // camera
    const b = heroModel.body;
    if (S.focus === 'hand' && b) {
      const bone = b.getObjectByName(S.slot === 'off' ? 'mixamorigLeftHand' : S.slot === 'armor' ? ARMOR[S.armor]?.bone : 'mixamorigRightHand');
      if (bone) bone.getWorldPosition(want); else want.copy(player.position).setY(player.position.y + 1);
    } else want.copy(player.position).setY(player.position.y + 1);
    cam.focus.lerp(want, 1 - Math.exp(-dt * 10));
    tmp.set(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch)).multiplyScalar(cam.dist).add(cam.focus);
    camera.position.copy(tmp); camera.lookAt(cam.focus);
    if (camera.near > .02) { camera.near = .02; camera.updateProjectionMatrix(); }
  };
}
