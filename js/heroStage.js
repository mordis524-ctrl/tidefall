// HERO STAGE: a close-up "showroom" view of the hero, like the character screens in WoW or Diablo.
// The hero stands full body in idle, facing the camera, lit by a soft front light and a cool rim light.
// Drag with the mouse (on the stage's own element) to turn the hero; let go and they ease back to the front.
// Reusable: hero creation uses it now, and the inventory can call show() with its own element and panel later.
//
//   const stage = createHeroStage({ scene, camera, target: player });
//   stage.show({ dom: elementToDragOn, avoid: panelElementOnTheLeft, facing: .3 });
//     avoid = UI the hero should stand beside; facing = resting turn in radians (a slight three-quarter view);
//     exposure = how much to dim the whole picture while shown (1 = not at all), for bright zones like the town
//     frame = an element to stand the hero inside (centered, filling its height), like the character sheet's window
//   stage.update(dt);   // every frame while shown (moves the camera and turns the hero)
//   stage.hide();
import {createMeshyPet} from './pets/meshyPets.js';
import * as THREE from 'three';

const HEIGHT = 1.9;        // hero height the framing is built for (meters)
const FILL = .74;          // how much of the screen height the hero takes up
const EASE_BACK = 1.2;     // seconds after letting go before the hero turns back to the front

export function createHeroStage({ scene, camera, target, renderer = null }) {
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
      model=next;model.form(pet.form);if(happy)model.happy();scene.add(model.root);
    } catch(error){console.warn('Pet preview',error);}
  }
  let on = false, dom = null, avoid = null, frame = null, facing = 0, dim = 1, baseExposure = renderer ? renderer.toneMappingExposure : 1, yaw = 0, drag = null, sinceDrag = 99, glow = 0;
  const look = new THREE.Vector3(), camPos = new THREE.Vector3(), baseNear = camera.near;
  // While shown, anything much closer to the camera than the hero (grass shards, small props) is clipped away.
  const setNear = n => { if (camera.near !== n) { camera.near = n; camera.updateProjectionMatrix(); } };

  const down = e => {
    if (!on || e.button !== 0 || (avoid && avoid.contains(e.target)) || e.target.closest('button,input,select,label')) return;
    drag = { x: e.clientX, id: e.pointerId }; dom.setPointerCapture(e.pointerId); dom.classList.add('dragging');
  };
  const move = e => { if (!drag || e.pointerId !== drag.id) return; yaw += (e.clientX - drag.x) * .012; drag.x = e.clientX; sinceDrag = 0; };
  const up = e => { if (!drag || e.pointerId !== drag.id) return; drag = null; sinceDrag = 0; dom.classList.remove('dragging'); };

  function attach(el) {
    if (dom === el) return;
    if (dom) { dom.removeEventListener('pointerdown', down); dom.removeEventListener('pointermove', move); dom.removeEventListener('pointerup', up); dom.removeEventListener('pointercancel', up); dom.classList.remove('heroStage'); }
    dom = el;
    if (dom) { dom.addEventListener('pointerdown', down); dom.addEventListener('pointermove', move); dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', up); dom.classList.add('heroStage'); }
  }

  return {
    preview,
    get on() { return on; },
    show(opts = {}) { facing = opts.facing ?? .3; dim = opts.exposure ?? .9; if (!on) { rotation.copy(target.rotation); yaw = facing; drag = null; } on = true; attach(opts.dom || null); avoid = opts.avoid || null; frame = opts.frame || null; },
    hide() { if(on)target.rotation.copy(rotation); preview(null); attach(null); on = false; drag = null; if (dom) dom.classList.remove('dragging'); },
    // Brings the camera and hero into place; returns false when hidden (lights fade out).
    update(dt) {
      glow += ((on ? 1 : 0) - glow) * (1 - Math.exp(-dt * 6));
      key.intensity = .9 * glow; rim.intensity = 1.1 * glow;
      if (renderer) renderer.toneMappingExposure = baseExposure * (1 - (1 - dim) * glow);   // bright zones get dimmed a little while shown
      if (!on) { setNear(baseNear); return false; }
      // turn: free while dragging, then ease back to face the camera
      sinceDrag += dt;
      if (!drag && sinceDrag > EASE_BACK) { let d = yaw - facing; d = Math.atan2(Math.sin(d), Math.cos(d)); yaw = facing + d * Math.exp(-dt * 3); }
      target.rotation.set(0, yaw, 0);
      // frame the whole hero, standing in the open space to the right of the panel
      const p = target.position, tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const fr = frame && frame.getBoundingClientRect();
      if (fr && fr.width && fr.height) {
        // stand the hero in the middle of the frame, head to toe filling about 88% of its height
        const dist = HEIGHT / (fr.height / innerHeight * .88) / (2 * tan);
        const cx = (fr.left + fr.width / 2) / innerWidth, cy = (fr.top + fr.height / 2) / innerHeight;
        look.set(p.x - (2 * cx - 1) * tan * camera.aspect * dist, p.y + HEIGHT * .5 + (cy - .5) * 2 * tan * dist, p.z);
        camPos.set(look.x, look.y + HEIGHT * .06, p.z + dist);
        setNear(dist * .5);
        const k = 1 - Math.exp(-dt * 5);
        camera.position.lerp(camPos, k); camera.lookAt(camera.position.x, look.y, look.z);
        key.position.set(p.x - 1.6, p.y + 2.6, p.z + 3.2); key.target.position.set(p.x, p.y + 1.4, p.z);
        rim.position.set(p.x + 2.2, p.y + 2.8, p.z - 3); rim.target.position.set(p.x, p.y + 1.2, p.z);
        return true;
      }
      const dist = Math.max(HEIGHT/FILL, selected ? 3.65/camera.aspect/Math.max(.3,1-avoid.getBoundingClientRect().right/innerWidth) : 0) / (2*tan);
      if(model){
        model.root.position.copy(p); model.root.position.x+=1.35;
        model.root.rotation.y=yaw; model.update(dt,false);
      }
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
