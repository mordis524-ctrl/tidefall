// HERO STAGE: a close-up "showroom" view of the hero, like the character screens in WoW or Diablo.
// The hero stands full body in idle, facing the camera, lit by a soft front light and a cool rim light.
// Drag with the mouse (on the stage's own element) to turn the hero; let go and they ease back to the front.
// Reusable: hero creation uses it now, and the inventory can call show() with its own element and panel later.
//
//   const stage = createHeroStage({ scene, camera, target: player });
//   stage.show({ dom: elementToDragOn, avoid: panelElementOnTheLeft, facing: 0 });
//     avoid = UI the hero should stand beside; facing = starting turn in radians (0 = straight at the camera);
//     exposure = how much to dim the whole picture while shown (1 = not at all), for bright zones like the town
//     frame = an element to stand the hero inside (centered, filling its height), like the character sheet's window
//     isolate = a clean stage (the Bag, Dec 20 owner pick "A"): only the hero is drawn, on a soft lit floor in front of
//       a dusk backdrop; minions, pets, enemies, health bars and props are hidden while it shows (they come back on hide).
//       The framing also keeps the hero's weapon inside the frame at any turn.
//       zoom: the hero window starts head to toe (owner, Dec 20: up close he looked distorted); mouse wheel / pinch zooms from head-to-toe (0) to the face (1), double-click jumps.
//   stage.update(dt);   // every frame while shown (moves the camera and turns the hero)
//   stage.hide();
import {createMeshyPet} from './pets/meshyPets.js';
import * as THREE from 'three';
import { olCache } from './core.js';

const HEIGHT = 1.9;        // hero height the framing is built for (meters)
const FILL = .74;          // how much of the screen height the hero takes up
const FRAME_FILL = .93;    // in a frame (the Bag window): head to toe fills this much of its height
const ISO_FILL = .965;     // ...a little more on the clean stage, so the hero stands big and up front

// ---- clean stage pieces (isolate) ----
// The backdrop: a screen-sized gradient with a soft teal glow behind the frame's center (drawn small, stretched by WebGL).
function backdropTexture(cx, cy) {
  const W = 256, H = Math.max(64, Math.round(256 * innerHeight / innerWidth));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const lin = g.createLinearGradient(0, 0, 0, H); lin.addColorStop(0, '#1a1540'); lin.addColorStop(.45, '#0c2440'); lin.addColorStop(1, '#050c1c');
  g.fillStyle = lin; g.fillRect(0, 0, W, H);
  const r = g.createRadialGradient(cx * W, cy * H * .85, 0, cx * W, cy * H, H * .55);
  r.addColorStop(0, 'rgba(70,190,200,.55)'); r.addColorStop(.35, 'rgba(40,110,150,.32)'); r.addColorStop(1, 'rgba(10,20,40,0)');
  g.fillStyle = r; g.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// The floor: a pool of light under the hero with a thin gold ring, fading out at its edge.
function floorTexture() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const r = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  r.addColorStop(0, 'rgba(150,235,235,.75)'); r.addColorStop(.38, 'rgba(60,150,180,.45)'); r.addColorStop(.7, 'rgba(25,60,100,.25)'); r.addColorStop(1, 'rgba(10,20,40,0)');
  g.fillStyle = r; g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(255,227,160,.8)'; g.lineWidth = 2.2; g.beginPath(); g.arc(S / 2, S / 2, S * .3, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(198,255,246,.35)'; g.lineWidth = 1.2; g.beginPath(); g.arc(S / 2, S / 2, S * .36, 0, Math.PI * 2); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// scenery (optional, js/hud/pondStage.js): its own background, and pieces under and behind the hero, in place of the backdrop and the floor.
export function createHeroStage({ scene, camera, target, renderer = null, scenery = null }) {
  if (scenery) scene.add(scenery.root);
  // soft warm front light (for the face) and a cool rim light from behind; both off until the stage is shown
  const key = new THREE.DirectionalLight('#ffe2cc', 0), rim = new THREE.DirectionalLight('#a9c8ff', 0);
  scene.add(key, key.target, rim, rim.target);
  let model, selected, generation=0;
  const rotation=new THREE.Euler();
  async function preview(pet,happy){
    if(model && pet && selected===pet){model.form(pet.form);if(happy)model.happy();return;}
    selected=pet;
    const ticket=++generation;
    model?.dispose(); model=null;
    if(!pet)return;
    try {
      const next=await createMeshyPet(pet.id);
      if(ticket!==generation){next.dispose();return;}
      model=next;reachT=0;model.form(pet.form);if(happy)model.happy();scene.add(model.root);
    } catch(error){console.warn('Pet preview',error);}
  }
  // clean stage (isolate): the floor disc, what was hidden, the scene's own background/fog to put back
  const floor = new THREE.Mesh(new THREE.CircleGeometry(.95, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: floorTexture(), transparent: true, depthWrite: false, toneMapped: false }));
  floor.visible = false; floor.renderOrder = -1; scene.add(floor);
  let petOnly = false, petH = 1;   // PETS TAB: the hero is hidden and the pet stands alone in the middle, framed close
  let shadowLights = [], iso = false, hidden = [], saved = null, backdrop = null, backFor = '', reach = .9, reachT = 0;
  const keep = o => o === target || o === floor || o === scenery?.root || o.isLight || (o.userData.stageKeep && !petOnly) || (model && o === model.root);   // stageKeep: the worn aura (js/looks/auras.js)   // HUB: a previewed pet stands with the hero   // lights stay on; everything else waits behind the backdrop
  // SPEED: the lamps of the world go out and come back with this stage. three.js draws the shadows of the next picture still with the old number of lamps, and
  // built every shadow paint a second time for that one picture, in the middle of play. So the shadows keep their last picture for one frame.
  let still = 0; const holdShadows = () => { if (renderer) { still = 2; renderer.shadowMap.autoUpdate = false; } };
  const ringAtFeet = on => { const r = scenery && target.getObjectByName('footRing'); if (r) r.visible = on; };   // the pad's own rings take its place
  function isolateOn(fr) {
    if (!iso) {
      iso = true; holdShadows(); saved = { bg: scene.background, fog: scene.fog };
      for (const o of scene.children) if (o.visible && !keep(o)) { o.visible = false; hidden.push(o); }
      scene.fog = null; ringAtFeet(false); if (scenery) scenery.root.visible = true; else floor.visible = true; reachT = 0;
      // no sun shadows on the clean stage: up close, the hero's own hair and armor shadows sat on his face as dark smudges
      for (const o of scene.children) if (o.isLight && o.castShadow) { o.castShadow = false; shadowLights.push(o); }
    }
    // keep anything new (an effect spawned on the frame the Bag opened) hidden too
    for (const o of scene.children) if (o.visible && !keep(o)) { o.visible = false; hidden.push(o); }
    if (scenery) { scene.background = scenery.back(); return; }
    const cx = fr ? (fr.left + fr.width / 2) / innerWidth : .5, cy = fr ? (fr.top + fr.height / 2) / innerHeight : .5;
    const k = cx.toFixed(2) + cy.toFixed(2) + innerWidth + 'x' + innerHeight;
    if (k !== backFor) { backdrop?.dispose(); backdrop = backdropTexture(cx, cy); backFor = k; }
    scene.background = backdrop;
    floor.position.set(target.position.x, target.position.y + .02, target.position.z);
  }
  function isolateOff() {
    if (!iso) return; iso = false; holdShadows();
    for (const o of hidden) o.visible = true; hidden = [];
    scene.background = saved.bg; scene.fog = saved.fog; saved = null; floor.visible = false; if (scenery) scenery.root.visible = false; ringAtFeet(true);
    for (const l of shadowLights) l.castShadow = true; shadowLights = [];
  }
  // How far the hero (weapon included) reaches out from his middle: used so a turn never swings the weapon out of frame.
  const box = new THREE.Box3(), corner = new THREE.Vector3();
  // TWO HANDS: a weapon held in both hands stands far out to one side: the picture is framed around the hero AND the weapon
  // (left, right and top in metres from his feet), and the weapon's ink line is drawn thinner, as it is seen from close by.
  let whole = null;          // SCREENS: how long the weapon in his hand is, in meters: every weapon belongs in the picture, not only the ones held in both hands
  let wide = null; const INK = .012, ink = k => { const m = olCache.get(INK); if (m) m.uniforms.th.value = INK * k; };
  function measureWide() {
    let held = null; target.traverse(o => { if (o.name === 'gripAdj' && o.userData.hold) held = o; });
    if (!held && whole && !petOnly && !model && iso) { wide = { l: -Math.min(1.3, .42 + .62 * whole()), r: .55, top: HEIGHT + .06 }; return; }          // SCREENS: his new body puts the weapon in his hand only while he is drawn, so its length tells how much room it needs
    if (!held || petOnly || model || !iso) { wide = null; return; }
    const p = target.position, w = { l: -.55, r: .55, top: HEIGHT + .06 };
    held.traverse(o => { if (!o.isMesh || o.userData.wfx || !o.geometry.attributes.position) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox;
      for (let i = 0; i < 8; i++) { corner.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(o.matrixWorld); w.l = Math.min(w.l, corner.x - p.x - .05); w.r = Math.max(w.r, corner.x - p.x + .05); w.top = Math.max(w.top, corner.y - p.y + .05); } });
    wide = w;
  }
  function measureReach() {
    let r = .5; const p = target.position;
    target.updateMatrixWorld(true); measureWide();
    target.traverse(o => {
      // skinned body meshes are measured in their bind pose (arms out), so only rigid parts count: the weapon in the hand
      if (!o.isMesh || o.isSkinnedMesh || !o.visible || !o.geometry) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
      if (box.max.y - box.min.y < .08) return;   // flat ground pieces (the hero's selection ring, shadow) don't count
      for (let i = 0; i < 4; i++) { corner.set(i & 1 ? box.max.x : box.min.x, 0, i & 2 ? box.max.z : box.min.z); r = Math.max(r, Math.hypot(corner.x - p.x, corner.z - p.z)); }
    });
    reach = Math.min(1.4, r);
    if (iso && model && petOnly) {   // PETS TAB: measure the pet as it stands (forms and hatchlings change its size)
      model.root.updateMatrixWorld(true); box.setFromObject(model.root); petH = Math.max(.3, box.max.y - box.min.y);
      reach = Math.min(1.4, Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * .5);
    } else if (iso && model) reach = Math.max(reach, 1.45);   // HUB: room for the pet beside him
  }
  // the previewed pet: beside the hero (Pets screen), or at his front right inside the hero window (HUB)
  function placePet(dt, p) {
    if (!model) return;
    model.root.position.copy(p);
    if (petOnly) { /* centre of the floor disc, where the hero stood */ }
    else if (iso) { model.root.position.x += .85; model.root.position.z += .55; } else model.root.position.x += 1.35;
    model.root.rotation.y = yaw; model.update(dt, false, { still: petOnly });   // close up: the model as built, head held still
  }
  let on = false, dom = null, avoid = null, frame = null, facing = 0, dim = 1, baseExposure = renderer ? renderer.toneMappingExposure : 1, yaw = 0, drag = null, sinceDrag = 99, glow = 0;
  const look = new THREE.Vector3(), camPos = new THREE.Vector3(), baseNear = camera.near;
  // ZOOM (Dec 20, owner: "start a lot more zoomed in ... look around at how cool he looks"): only in a frame (the hub's
  // hero window). 0 = head to toe, 1 = face. Mouse wheel or a two-finger pinch zooms; a double-click jumps between close and full.
  const ZOOM_START = 0, zoomRange = { far: HEIGHT / ISO_FILL, near: .8, lookFar: HEIGHT * .5, lookNear: HEIGHT * .875 };
  let zoom = ZOOM_START, zoomNow = ZOOM_START;
  const pinch = new Map();
  const wheel = e => { if (!on || !frame) return; e.preventDefault(); zoom = THREE.MathUtils.clamp(zoom - e.deltaY * .0016, 0, 1); };
  const dbl = e => { if (!on || !frame || e.target.closest('button,input,select,label')) return; zoom = zoom > .2 ? 0 : ZOOM_START; };
  // While shown, anything much closer to the camera than the hero (grass shards, small props) is clipped away.
  const setNear = n => { if (camera.near !== n) { camera.near = n; camera.updateProjectionMatrix(); } };

  const down = e => {
    if (on && frame && e.pointerType === 'touch') { pinch.set(e.pointerId, e.clientX + ',' + e.clientY); if (pinch.size === 2) { drag = null; return; } }
    if (!on || e.button !== 0 || (avoid && avoid.contains(e.target)) || e.target.closest('button,input,select,label')) return;
    drag = { x: e.clientX, id: e.pointerId }; dom.setPointerCapture(e.pointerId); dom.classList.add('dragging');
  };
  const pinchGap = () => { const [a, b] = [...pinch.values()].map(v => v.split(',').map(Number)); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const move = e => {
    if (pinch.has(e.pointerId) && pinch.size === 2) { const before = pinchGap(); pinch.set(e.pointerId, e.clientX + ',' + e.clientY); zoom = THREE.MathUtils.clamp(zoom + (pinchGap() - before) * .004, 0, 1); return; }
    if (!drag || e.pointerId !== drag.id) return; yaw += (e.clientX - drag.x) * .012; drag.x = e.clientX; sinceDrag = 0; };
  const up = e => { pinch.delete(e.pointerId); if (!drag || e.pointerId !== drag.id) return; drag = null; sinceDrag = 0; dom.classList.remove('dragging'); };

  function attach(el) {
    if (dom === el) return;
    if (dom) { dom.removeEventListener('pointerdown', down); dom.removeEventListener('pointermove', move); dom.removeEventListener('pointerup', up); dom.removeEventListener('pointercancel', up); dom.removeEventListener('wheel', wheel); dom.removeEventListener('dblclick', dbl); dom.classList.remove('heroStage'); }
    dom = el;
    if (dom) { dom.addEventListener('pointerdown', down); dom.addEventListener('pointermove', move); dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', up); dom.addEventListener('wheel', wheel, { passive: false }); dom.addEventListener('dblclick', dbl); dom.classList.add('heroStage'); }
  }

  return {
    preview,
    get on() { return on; },
    show(opts = {}) { if (on && scenery && facing !== (opts.facing ?? 0) && !drag) yaw = opts.facing ?? 0; facing = opts.facing ?? 0; if (opts.zoom != null && !on) zoom = zoomNow = opts.zoom; dim = opts.exposure ?? .9; whole = opts.whole || null; if (!on) { rotation.copy(target.rotation); yaw = facing; drag = null; } on = true; petOnly = !!opts.petOnly;
      if (!petOnly) hidden = hidden.filter(o => { if (!o.userData.stageKeep) return true; o.visible = true; return false; });   // the worn aura comes back with the hero
      attach(opts.dom || null); avoid = opts.avoid || null; frame = opts.frame || null;
      if (opts.isolate) isolateOn(frame && frame.getBoundingClientRect()); else isolateOff(); },
    hide() { ink(1); if(on)target.rotation.copy(rotation); petOnly = false; target.visible = true; isolateOff(); preview(null); attach(null); on = false; drag = null; if (dom) dom.classList.remove('dragging'); },
    // Brings the camera and hero into place; returns false when hidden (lights fade out).
    update(dt) {
      if (still && !--still) renderer.shadowMap.autoUpdate = true;
      glow += ((on ? 1 : 0) - glow) * (1 - Math.exp(-dt * 6));
      key.intensity = .9 * glow; rim.intensity = 1.1 * glow;
      if (renderer) renderer.toneMappingExposure = baseExposure * (1 - (1 - dim) * glow);   // bright zones get dimmed a little while shown
      if (!on) { setNear(baseNear); return false; }
      // turn: starts facing the camera; a drag turns the hero and he stays where he is left (owner's wish, Dec 19)
      sinceDrag += dt;
      target.visible = !(petOnly && model);   // PETS TAB: the hero steps away once the pet is there
      target.rotation.set(0, yaw, 0);
      // frame the whole hero, standing in the open space to the right of the panel
      const p = target.position, tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const fr = frame && frame.getBoundingClientRect();
      if (fr && fr.width && fr.height) {
        if (iso) isolateOn(fr);
        placePet(dt, p);
        if ((reachT -= dt) <= 0) { measureReach(); reachT = .5; }
        // stand the hero in the middle of the frame, head to toe filling most of its height, but far enough back that
        // his reach (weapon included) fits the frame's width at any turn
        const tanW = tan * camera.aspect * (fr.width / innerWidth);
        // ZOOM: z eases toward the wanted zoom; 0 frames head to toe (weapon reach kept in), 1 frames the face
        zoomNow += ((model && !petOnly ? 0 : zoom) - zoomNow) * (1 - Math.exp(-dt * 8));   // a pet beside the hero pulls back to full body so it fits; a pet alone can zoom
        const z = iso ? zoomNow : 0, ez = z * z * (3 - 2 * z);
        const solo = petOnly && model, PH = solo ? petH : HEIGHT;   // PETS TAB: frame the pet's own height
        const tall = solo ? THREE.MathUtils.lerp(PH * 1.2, PH * .7, ez) : THREE.MathUtils.lerp(iso ? zoomRange.far : HEIGHT / FRAME_FILL, zoomRange.near, ez);   // meters of hero the frame's height shows
        const dist = Math.max(tall / (fr.height / innerHeight) / (2 * tan), (Math.min(reach, iso && !model ? (scenery ? .6 : .95) : 9) + .06) / tanW * (1 - ez));   // a long weapon may poke past the edge when he turns; he stays big
        const low2 = .24, W = wide && !solo ? wide : null, back = W ? Math.max((W.top + low2) / (fr.height / innerHeight) / (2 * tan), (W.r - W.l) / 2 / tanW) * 1.04 + .3 : 0, far = W ? THREE.MathUtils.lerp(back, dist, ez) : dist;
        ink(W ? .42 : 1);
        const cx = (fr.left + fr.width / 2) / innerWidth, cy = (fr.top + fr.height / 2) / innerHeight;
        // when the width sets the distance there is room to spare above and below: stand him a bit lower (feet nearer the floor of the frame)
        const half = tan * dist * fr.height / innerHeight, low = W ? 0 : iso ? Math.max(0, half - tall * .5) * .45 * (1 - ez) : 0;
        const aimX = W ? (W.l + W.r) / 2 * (1 - ez) : 0;
        const aimY = W ? THREE.MathUtils.lerp((W.top - low2) / 2, zoomRange.lookNear, ez) : solo ? THREE.MathUtils.lerp(PH * .52, PH * .66, ez) : THREE.MathUtils.lerp(zoomRange.lookFar, zoomRange.lookNear, ez);
        look.set(p.x + aimX - (2 * cx - 1) * tan * camera.aspect * far, p.y + aimY + low + (cy - .5) * 2 * tan * far, p.z);
        camPos.set(look.x, look.y + (solo ? PH * .12 : HEIGHT * .06) * (1 - ez), p.z + far);
        setNear(far * .5);
        const k = 1 - Math.exp(-dt * 5);
        camera.position.lerp(camPos, k); camera.lookAt(camera.position.x, look.y, look.z);
        if (iso) scenery?.place(p, camera, solo ? reach * 2 : null);
        key.position.set(p.x - 1.6, p.y + 2.6, p.z + 3.2); key.target.position.set(p.x, p.y + 1.4, p.z);
        rim.position.set(p.x + 2.2, p.y + 2.8, p.z - 3); rim.target.position.set(p.x, p.y + 1.2, p.z);
        return true;
      }
      const dist = Math.max(HEIGHT/FILL, selected ? 3.65/camera.aspect/Math.max(.3,1-avoid.getBoundingClientRect().right/innerWidth) : 0) / (2*tan);
      placePet(dt, p);
      let cx = .5;
      if (avoid) { const r = avoid.getBoundingClientRect(); if (r.width && r.right < innerWidth * .65) cx = (r.right + innerWidth) / 2 / innerWidth; else if(r.left>0)cx=r.left/2/innerWidth; }
      const side = (2 * cx - 1) * tan * camera.aspect * dist;
      look.set(p.x + (selected?.id ? .66 : 0) - side, p.y + HEIGHT * .47, p.z);
      camPos.set(look.x, p.y + HEIGHT * .55, p.z + dist);
      setNear(dist * .5);
      const k = 1 - Math.exp(-dt * 5);
      camera.position.lerp(camPos, k); camera.lookAt(camera.position.x, look.y, look.z);
      key.position.set(p.x - 1.6, p.y + 2.6, p.z + 3.2); key.target.position.set(p.x, p.y + 1.4, p.z);
      rim.position.set(p.x + 2.2, p.y + 2.8, p.z - 3); rim.target.position.set(p.x, p.y + 1.2, p.z);
      return true;
    },
  };
}
